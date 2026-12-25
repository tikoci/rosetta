# DeepSeek V4.1 Flash for a small team

> Run DeepSeek V4.1 Flash on four NVIDIA DGX Spark units connected to a MikroTik switch, as a coding assistant for a small team: model server settings, setup steps and measured speed.

# DeepSeek V4.1 Flash for a small team

A team of four developers wants a coding assistant that runs in the office and keeps the source code there. Four DGX Spark units on one of the networks of [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/) serve DeepSeek V4.1 Flash, and each developer connects a coding agent to it. Each developer gets 40 to 75 tok/s, depending on how many are active at once. The server runs on all four units, and each unit keeps a 510 GB copy of the model on its disk.

## What you need

- Four DGX Spark units, each with one cable to a CRS504 at 100 Gbit/s or a CRS804 at 200 Gbit/s, connected, configured and checked as in [Connect four units to a CRS504 at 100 Gbit/s](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#connect-four-units-to-a-crs504-at-100-gbits) or [Connect four units to a CRS804 at 200 Gbit/s with PFC](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#connect-four-units-to-a-crs804-at-200-gbits-with-pfc).
- Each unit has 540 GB of free disk space.
- The commands use Docker with the NVIDIA Container Toolkit. DGX OS includes them. Your user is a member of the `docker` group.
- Your user on unit 1 reaches the other units with an SSH key.

The steps use the vLLM image `eugr/spark-vllm-b12x:nightly-20261015`, the model checkpoint `DeepSeek-V4.1-Flash-1017` and Pi 0.87.

The model server exchanges data between the units with NVIDIA's RDMA all-reduce, which requires each unit to communicate directly with every other unit over the cluster network. The switch provides that connectivity through one cable per unit. The server runs at similar speeds on both switches. The CRS504 suits a network that carries only the model server; the CRS804 suits a network that also carries model copies and other bulk transfers (see [Bulk transfers and text generation](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#bulk-transfers-and-text-generation)).

## What performance to expect

These figures are examples for the model and settings shown; performance varies with prompt length, concurrent requests and reuse of cached context.

This example runs one model server across four units. It generates text at 75 to 80 tokens per second (tok/s) for one user, about 40 tok/s per user for four users, and about 26 tok/s per user for eight users. These rates include the model's thinking tokens, so they do not tell you how soon a complete answer arrives.

The model can generate internal reasoning ("thinking") before it answers. Turning thinking off shortens the wait for a complete answer:

| Coding session | Complete answer with thinking on, median | Complete answer with thinking off, median |
| :-- | --: | --: |
| One user | 18–19 s | 4–7 s |
| Three users at the same time | 30–31 s | 9 s |

The first turn takes longer because the server must read the new prompt. For one user with 30,000 tokens of source code, the first token arrives after about 9 to 10 s. Later turns reuse the cached context and start after about 1 s. Very long prompts take longer and can slow the replies to other users.

Both switch configurations give similar results for this example. See [Example results](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/#example-results) for more detail.

## Recommended settings

These settings apply to the model and vLLM build of this page. The steps below apply them to the model server and client requests.

| Choice | Recommended setting | Reason |
| :-- | :-- | :-- |
| Model servers | One server across all four units | Two units cannot hold the model. |
| Data exchange between the units | NVIDIA's RDMA all-reduce (`VLLM_ENABLE_ROCE_ALLREDUCE=1`) on the first interface | With DeepSeek V4 Flash and a 27-billion-parameter model, text generation was about one sixth faster than with NCCL. |
| Speculative decoding | The model's own draft model with 5 draft tokens | It roughly doubles the speed for one user. 5 draft tokens also serve 8 to 16 users best. |
| Requests served at the same time | `--max-num-seqs 16` | Allows up to 16 active requests; further requests wait in a queue. With up to eight users, this setting gives similar speed to a limit of eight. |
| Context cache | `--kv-cache-memory-bytes 6G` | Leaves memory available while the server reads long prompts. Without the option, the cache takes all the GPU memory the model leaves. |
| Prompts that wait | `--max-parallel-prefills auto --prefill-policy decode-aware` | The server reads several waiting prompts at the same time, a part of each in every step. A short request does not wait until another user's long prompt is read. |
| Prompts that arrive while others receive text | `--prefill-schedule-interval 8` | The server reads prompts in every eighth step, reducing interruptions to replies already in progress. |
| Thinking | Set by each request: off for quick edits, with a thinking budget otherwise | With thinking on, most of the wait for an answer is thinking. |

## Get the image and the model

On every unit, download the model server image and create the model folder:

```bash
docker pull eugr/spark-vllm-b12x:nightly-20261015
sudo mkdir -p /opt/models
sudo chown $USER /opt/models
```

Check that you have the build this page uses. The command prints `eugr/spark-vllm-b12x@sha256:03a956544e9f9b4b7ba91690469fbe7848bdbef29a7d2e0f5788368467bb3595`.

```bash
docker image inspect --format '{{index .RepoDigests 0}}' \
    eugr/spark-vllm-b12x:nightly-20261015
```

On unit 1, download the model with the `hf` tool of the image. If the download stops, run the command again: it continues where it stopped.

```bash
docker run --rm --network host -v /opt/models:/opt/models \
    --entrypoint hf eugr/spark-vllm-b12x:nightly-20261015 \
    download deepseek-ai/DeepSeek-V4.1-Flash-1017 \
    --revision 08c8657f02291e11b6f6b63e0e16014f8e748518 \
    --local-dir /opt/models/DeepSeek-V4.1-Flash-1017
```

Copy the model from unit 1 to the other units through the cluster fabric:

```bash
for u in 192.168.100.22 192.168.100.23 192.168.100.24; do
  rsync -a --exclude .cache \
      /opt/models/DeepSeek-V4.1-Flash-1017 $u:/opt/models/ &
done
wait
```

The download takes about 70 minutes on a 1 Gbit/s internet connection. The copy to the three other units takes about 20 minutes: SSH encryption limits its speed, not the link.

## Start the model server

On unit 1, create an API key. Clients send it with every request.

```bash
openssl rand -hex 24 > ~/dgx-spark.key
chmod 600 ~/dgx-spark.key
```

On each unit, create the file `~/start-vllm.sh`. It begins with three values of that unit:

| Unit | `RANK` | `IP` | `HEADLESS` |
| :-- | :-- | :-- | :-- |
| 1 | `0` | `192.168.100.21` | Empty |
| 2 | `1` | `192.168.100.22` | `--headless` |
| 3 | `2` | `192.168.100.23` | `--headless` |
| 4 | `3` | `192.168.100.24` | `--headless` |

For example, the file begins like this on unit 1, where `HEADLESS` stays empty:

```bash
RANK=0
IP=192.168.100.21
HEADLESS=
```

The rest of the file is the same on every unit. It finds the RoCEv2 GID index of the unit's first interface, stops if the unit has none, and starts the server with the settings of the previous section.

```bash
[ -f ~/dgx-spark.key ] && export VLLM_API_KEY=$(cat ~/dgx-spark.key)
docker rm -f vllm > /dev/null 2>&1
GID=$(show_gids rocep1s0f0 | awk -v ip=$IP \
    '$5 == ip && $6 == "v2" {print $3}')
[ -n "$GID" ] || { echo "No RoCEv2 GID for $IP"; exit 1; }
DRAFT='{"method":"dspark","num_speculative_tokens":5,
  "draft_tensor_parallel_size":4,"attention_backend":"B12X",
  "draft_sample_method":"probabilistic",
  "rejection_sample_method":"standard",
  "enable_adaptive_verification":true}'
docker run -d --name vllm --network host --ipc host \
    --privileged --shm-size=16g --ulimit memlock=-1 \
    --ulimit nofile=1048576:1048576 \
    --device nvidia.com/gpu=all --device /dev/infiniband \
    -v /opt/models:/opt/models -v $HOME/.cache:/root/.cache \
    -e VLLM_API_KEY -e VLLM_HOST_IP=$IP \
    -e VLLM_ENABLE_ROCE_ALLREDUCE=1 \
    -e VLLM_ROCE_ALLREDUCE_MAX_SIZE=2MB \
    -e VLLM_USE_V2_MODEL_RUNNER=1 \
    -e VLLM_USE_BREAKABLE_CUDAGRAPH=0 \
    -e VLLM_MXFP8_LM_HEAD=1 \
    -e VLLM_ENGINE_READY_TIMEOUT_S=3600 \
    -e B12X_COMPILE_WORKERS=4 -e CUTE_DSL_ARCH=sm_121a \
    -e B12X_ROCE_SPIN_LIMIT=1200000000 \
    -e B12X_ROCE_HCA=rocep1s0f0 -e B12X_ROCE_GID_INDEX=$GID \
    -e NCCL_IB_HCA=rocep1s0f0 -e NCCL_IB_ROCE_VERSION_NUM=2 \
    -e NCCL_IB_ADDR_RANGE=192.168.100.0/24 \
    -e NCCL_SOCKET_IFNAME=enp1s0f0np0 \
    -e GLOO_SOCKET_IFNAME=enp1s0f0np0 \
    --entrypoint vllm eugr/spark-vllm-b12x:nightly-20261015 \
    serve /opt/models/DeepSeek-V4.1-Flash-1017 \
    --host 0.0.0.0 --port 8000 \
    --served-model-name deepseek-v4.1-flash \
    --tensor-parallel-size 4 --nnodes 4 --node-rank $RANK \
    --master-addr 192.168.100.21 --master-port 29501 $HEADLESS \
    --dtype bfloat16 --load-format b12x --linear-backend b12x \
    --moe-backend b12x --attention-backend b12x \
    --tokenizer-mode deepseek_v41 \
    --reasoning-parser deepseek_v41 \
    --tool-call-parser deepseek_v41 --enable-auto-tool-choice \
    --limit-mm-per-prompt '{"image":1}' \
    --engram-config '{"cpu_offload":false,"table_memory":"disk"}' \
    --speculative-config "$DRAFT" \
    --block-size 256 --enable-prefix-caching \
    --enable-prompt-tokens-details --max-model-len auto \
    --max-num-seqs 16 --max-num-batched-tokens 4096 \
    --max-cudagraph-capture-size 96 \
    --gpu-memory-utilization 0.87 --kv-cache-memory-bytes 6G \
    --max-parallel-prefills auto --prefill-policy decode-aware \
    --prefill-schedule-interval 8
```

- `-e VLLM_API_KEY` passes the key of unit 1 to the server. The other units have no key file.
- Unit 1 serves the API on port 8000 of all its addresses. The API is plain HTTP, so the API key, the prompts and the source code in them cross the network unencrypted. Let only networks you trust reach the port, or connect through an SSH tunnel as described under "Connect the Pi coding agent".

On the CRS804 configuration, replace the two lines that set `NCCL_IB_HCA` and `NCCL_IB_ADDR_RANGE` with the following lines. They add the settings of [Mark the traffic and use both interfaces](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#mark-the-traffic-and-use-both-interfaces), and the address range covers both networks.

```bash
    -e NCCL_IB_HCA=rocep1s0f0,roceP2p1s0f0 -e NCCL_IB_MERGE_NICS=1 \
    -e NCCL_IB_ROCE_VERSION_NUM=2 -e NCCL_IB_TC=106 \
    -e B12X_ROCE_TRAFFIC_CLASS=106 \
    -e NCCL_IB_ADDR_RANGE=192.168.100.0/23 \
```

Start the server on every unit, unit 1 first:

```bash
bash ~/start-vllm.sh
```

The first start takes 13 to 30 minutes: the server compiles and tunes its GPU code, and keeps the result in `~/.cache`. Later starts take about four minutes. On unit 1, wait until the server answers:

```bash
until curl -sf -o /dev/null localhost:8000/health; do
  sleep 10
done
```

To stop the server, run `docker rm -f vllm` on every unit.

## Check the server

On unit 1, ask a question with thinking off:

```bash
curl -s localhost:8000/v1/chat/completions \
    -H "Authorization: Bearer $(cat ~/dgx-spark.key)" \
    -H "Content-Type: application/json" \
    -d '{"model": "deepseek-v4.1-flash", "max_tokens": 300,
         "chat_template_kwargs": {"thinking": false},
         "messages": [{"role": "user", "content":
           "Reverse the words of a sentence in Python."}]}'
```

The reply is a JSON object with the answer in `choices[0].message.content` and the number of generated tokens in `usage.completion_tokens`. A request without the key gets HTTP 401.

## Connect the Pi coding agent

[Pi](https://pi.dev) is a coding agent for the terminal. Each developer installs it as its documentation describes, and then adds the cluster as a model provider.

Copy the API key from unit 1 with your SSH login there. In these commands, 192.168.88.21 is the address of unit 1 on the office network:

```bash
mkdir -p ~/.pi/agent
scp 192.168.88.21:dgx-spark.key ~/.pi/agent/dgx-spark.key
chmod 600 ~/.pi/agent/dgx-spark.key
```

Create the file `~/.pi/agent/models.json`. If the file exists, add the `dgx-spark` object to its `providers`.

```json
{
  "providers": {
    "dgx-spark": {
      "baseUrl": "http://192.168.88.21:8000/v1",
      "api": "openai-completions",
      "apiKey": "!cat ~/.pi/agent/dgx-spark.key",
      "compat": {
        "supportsStore": false,
        "supportsDeveloperRole": false,
        "supportsReasoningEffort": false,
        "supportsUsageInStreaming": true,
        "supportsStrictMode": false,
        "supportsLongCacheRetention": false,
        "maxTokensField": "max_tokens",
        "thinkingFormat": "chat-template",
        "chatTemplateKwargs": {
          "thinking": { "$var": "thinking.enabled" },
          "reasoning_effort": {
            "$var": "thinking.effort",
            "omitWhenOff": true
          }
        },
        "thinkingTokenBudgetField": "thinking_token_budget"
      },
      "models": [
        {
          "id": "deepseek-v4.1-flash",
          "name": "DeepSeek V4.1 Flash (DGX Spark cluster)",
          "reasoning": true,
          "thinkingLevelMap": {
            "minimal": "low",
            "low": "low",
            "medium": "high",
            "high": "high",
            "xhigh": "max",
            "max": "max"
          },
          "input": ["text", "image"],
          "contextWindow": 262144,
          "maxTokens": 32768,
          "cost": {
            "input": 0,
            "output": 0,
            "cacheRead": 0,
            "cacheWrite": 0
          }
        }
      ]
    }
  }
}
```

Start Pi with the model in the folder of a project:

```bash
pi --model dgx-spark/deepseek-v4.1-flash
```

- Pi reads the key from the file for each request, so the key is not in the configuration.
- The thinking levels of Pi map to the values the server accepts: `off` turns thinking off, `minimal` and `low` send `low`, `medium` and `high` send `high`, and `xhigh` sends `max`. With each level Pi also sends a thinking budget.
- The configuration limits a session to 262,144 tokens of context.
- To encrypt the traffic on the office network, keep `ssh -N -L 8000:localhost:8000 192.168.88.21` running, and set `baseUrl` to `http://localhost:8000/v1`. Pi then reaches the server through SSH.

Other clients connect to the same address with the OpenAI chat completions API. The server also answers requests in the Anthropic format at `/v1/messages`. For any client:

- **Thinking is set by each request.** `"chat_template_kwargs": {"thinking": false}` turns it off, and so does `"reasoning_effort": "none"` for clients that only have the OpenAI field. With thinking on, the effort is `low`, `high`, `max` or a number from 1 to 100.
- **The server rejects the effort values `medium` and `minimal`** with HTTP 400. Some clients send `medium` by default.
- **A thinking budget caps the thinking.** `"thinking_token_budget": 2000` in a request stops the thinking after 2,000 tokens. Without a budget, the model can spend the whole output limit on thinking and return no answer. Keep the budget lower than the output limit, so that the answer has room.
- **A client that sends no sampling settings gets DeepSeek's:** temperature 1.0 and top-p 1.0.

## Keep the server running

A unit keeps its network settings over a restart: the MTU, the addresses and, on the CRS804 configuration, the PFC settings of the `fabric-qos` service. The model server does not start by itself, and it needs all four units. When one unit restarts, the server on the other three stops answering requests, although `/health` still returns 200. To recover, run `bash ~/start-vllm.sh` on all four units again.

A script on unit 1 does that by itself. Every minute it asks the server a one-token question. When three questions in a row get no answer, it waits until the other units are up, and starts the server on all four. Create the file `~/watch-vllm.sh` on unit 1:

```bash
#!/bin/bash
OTHERS="192.168.100.22 192.168.100.23 192.168.100.24"
ask() {
  curl -sf -m 60 -o /dev/null localhost:8000/v1/chat/completions \
      -H "Authorization: Bearer $(cat ~/dgx-spark.key)" \
      -H "Content-Type: application/json" \
      -d '{"model": "deepseek-v4.1-flash", "max_tokens": 1,
           "chat_template_kwargs": {"thinking": false},
           "messages": [{"role": "user", "content": "hi"}]}'
}
while true; do
  if ! ask && ! ask && ! ask; then
    echo "No answer from the server: starting it on all units"
    for u in $OTHERS; do
      until ssh -o BatchMode=yes -o ConnectTimeout=5 $u true; do
        sleep 5
      done
    done
    bash ~/start-vllm.sh
    for u in $OTHERS; do
      ssh -o BatchMode=yes $u 'bash ~/start-vllm.sh'
    done
    for i in $(seq 360); do
      curl -sf -o /dev/null localhost:8000/health && break
      sleep 10
    done
  fi
  sleep 60
done
```

Run the script as a service that starts with unit 1:

```bash
sudo tee /etc/systemd/system/vllm-watch.service > /dev/null <<EOF
[Unit]
Description=Start the model server when it does not answer
After=network-online.target docker.service
Wants=network-online.target

[Service]
User=$USER
ExecStart=/bin/bash $HOME/watch-vllm.sh
Restart=always

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl enable --now vllm-watch
```

Allow several minutes for recovery after a unit restarts: the CRS504 example recovered in 4 to 8 minutes. `journalctl -u vllm-watch` shows each time the script started the server. On the CRS804 configuration, the `fabric-qos` service sets PFC before Docker starts, so a restarted unit rejoins the server with its PFC settings.

To stop or restart the server by hand, stop the script first, or it starts the server again within a minute: run `sudo systemctl stop vllm-watch` on unit 1, then `docker rm -f vllm` on every unit. `sudo systemctl start vllm-watch` starts the script again.

## Example results

The following examples use the server configuration of this page on the CRS504 and the CRS804.

### Speed for each user

For individual coding questions from NVIDIA's SPEED-Bench, with thinking on:

| Users at the same time | Speed per user | First token |
| --: | --: | --: |
| 1 | 75–80 tok/s | 0.3 s |
| 2 | 56–58 tok/s | 0.6 s |
| 4 | 40 tok/s | 0.7–0.8 s |
| 8 | 26 tok/s | 1.0–1.1 s |

**Speed per user** is the rate at which one request receives tokens after its first token, including thinking tokens. **First token** is the median time from the request to its first token.

### Time to an answer

These working sessions start with 36,000 tokens of instructions and source code and include follow-up questions. Each reply has an output limit of 4,000 tokens. Turning thinking off shortens the wait for an answer.

| Working session | Thinking | Complete answer, median | First token, first turn | First token, later turns |
| :-- | :-- | --: | --: | --: |
| 1 user | On | 18–19 s | 9–10 s | 1.0 s |
| 1 user | Off | 4–7 s | 9–10 s | 1.0 s |
| 3 users at the same time | On | 30–31 s | 23–24 s | 1.2–1.5 s |
| 3 users at the same time | Off | 9 s | 20–23 s | 1.2–1.3 s |

- **The first turn of a session is slow, later turns are not.** The server reads a new prompt at about 3,400 tok/s: 2 s for 8,000 tokens, 9 s for 31,000 and 38 s for 125,000. It keeps what it has read, so on later turns it reads only the new part.
- **With thinking on, most of the wait is thinking.** The model writes 1,400 to 2,500 thinking tokens before a short answer, and the amount varies a lot from turn to turn. With thinking off, the answer starts with the first token.
- **Thinking can use the whole output limit.** With a 4,000-token limit, some turns end in thinking with no answer. A thinking budget lower than the output limit leaves room for the answer.

### Long prompts on a shared server

| Situation | Recommended settings | Without them |
| :-- | --: | --: |
| First token of a short request, sent 3 s after another user's new 90,000-token prompt | 2.4–2.9 s | 26 s |
| Speed of the other users while the server reads two new 140,000-token prompts | 33–47% | 5–10% |
| Free memory on each unit after long prompts | 18–20 GB | 2–3 GB |

- A single new prompt of 90,000 tokens gets its first token after 26 to 28 s.
- Two long prompts that arrive together take longer: 2 to 3.5 minutes each for 130,000 to 240,000 tokens.
- A new session that starts while the server reads two long prompts waits 40 to 65 s for its first token. A turn of a session in progress waits 5 to 7 s.

## Troubleshoot

For problems with links, frame sizes or PFC, see [Troubleshoot in NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#troubleshoot).

- **The model server starts again after `docker rm -f vllm`:** the `vllm-watch` script starts it. Stop the script first with `sudo systemctl stop vllm-watch`.
- **The first start of the model server takes half an hour:** the server compiles and tunes its GPU code on the first start, and keeps the result in `~/.cache` for later starts.
- **A client gets HTTP 400 from the model server:** the client sends the thinking effort `medium` or `minimal`. Set the effort to `low`, `high` or `max`, or map the levels of the client as in the Pi configuration.
- **A reply has thinking and no answer:** the thinking used the whole output limit of the request. Set a thinking budget, raise the output limit, or turn thinking off for the request.
- **The first answer of a session takes many seconds:** the server reads a new prompt at about 3,400 tok/s, and keeps what it has read for the later turns.
- **Text arrives slower while another user sends a long prompt:** the server reads the prompt between the steps of text generation. With the recommended settings, the other users keep 33 to 47% of their speed.
- **A client shows about 25 tok/s for one user:** the client counts stream chunks as tokens. The server sends one chunk with 3 to 4 tokens for each step. The token counts in `usage` at the end of a reply are exact.

## Technical details

- **Precision:** the checkpoint is DeepSeek's own release, as published. The routed experts are in FP4 with a scale for every 32 values, the other weights in FP8, and a few small tensors in BF16. Neither this server nor [spark-ds41f](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/spark-ds41f/) quantizes it further.
- **Memory:** each unit keeps 74 GiB of the model's weights in GPU memory. The model's lookup tables, 203 GB, stay on disk, and each unit reads them from its own copy. That is why every unit stores the whole checkpoint.
- **Two units cannot hold the model:** without the lookup tables its weights are 307 GB, more than the 256 GB of two units.
- **Speculative decoding:** in each step, the draft model proposes 5 tokens and the model keeps the ones it agrees with, 3 to 4 on average. One user gets about 23 steps per second. Without the draft model, the same server generates 44 tok/s for one user.
- **Stream chunks:** the server sends one chunk for each step, with all the tokens of that step. A client that counts chunks as tokens shows a third to a quarter of the real speed.
- **Start-up:** the first start compiles and tunes the GPU code for the chosen settings. A change of `--max-num-seqs` or of the number of draft tokens tunes again, for several minutes.

## Read more

- [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/): switch and unit configuration
- [Faster DeepSeek V4.1 Flash with spark-ds41f](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/spark-ds41f/)
