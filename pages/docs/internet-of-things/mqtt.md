# MQTT

> RouterOS as an MQTT client: connect to a broker with a password or TLS, publish messages and router statistics, subscribe to topics, run a script when a message arrives, and set a last will. Links to the AWS, Azure,...

# MQTT

MQTT is an open OASIS and ISO standard, a lightweight publish-subscribe protocol that transports messages between devices. A typical MQTT setup has three roles:

- A publisher sends messages to a topic on the broker.
- A broker (an MQTT server) receives the messages and forwards each one to the clients that subscribed to its topic.
- A subscriber receives the messages of the topics it subscribed to.

RouterOS is an MQTT client: it publishes messages and subscribes to topics on a broker. To run a broker on the router itself, use a [container](./docs/containers/), as shown in [Container - mosquitto MQTT server](./docs/containers/user-guides/container-mosquitto-mqtt-server/).

The MQTT client is part of the `iot` package, an extra package for the router's architecture (see [Packages](./docs/getting-started/installation-and-upgrade/packages/)). The `/iot/mqtt` menu appears after you install it.

Examples with cloud platforms and IoT services:

- [MQTT/HTTPS example with the AWS cloud platform](./docs/internet-of-things/bluetooth/user-guides/mqtt-https-and-aws-configuration/)
- [MQTT example with the Azure cloud platform](./docs/internet-of-things/bluetooth/user-guides/mqtt-and-azure-configuration/)
- [MQTT and ThingsBoard configuration](./docs/internet-of-things/mqtt/mqtt-and-thingsboard-configuration/)
- [Kaa IoT setup](./docs/internet-of-things/mqtt/kaa-iot-setup/)

The AWS and Azure examples publish Bluetooth tag data, so they need a device with a built-in Bluetooth chip, such as the [KNOT](https://mikrotik.com/product/knot).

<DocCardList />

## Connect to a broker

Add the broker and connect to it. In this example the broker is at 192.168.99.10, on the default MQTT port 1883, and it accepts the user `mario`:

```ros
/iot/mqtt/brokers/add name=mq-broker address=192.168.99.10 \
    client-id=office-router username=mario password=mqtt-example-pass
/iot/mqtt/connect broker=mq-broker
```

Check that the router is connected:

```ros
[admin@MikroTik] > /iot/mqtt/brokers/print proplist=name,client-id,username,connected
0  name="mq-broker" client-id="office-router" username="mario" connected=yes
```

Give each router its own `client-id`. The broker identifies clients by this ID, and when a second client connects with an ID that is already connected, the broker closes the first connection. With an empty `client-id`, the router connects as `MT`.

`connect` opens the connection one time. To keep the router connected after the broker restarts or the network fails, set `auto-connect=yes`, as described in the last-will section of this page. To close the connection, run `/iot/mqtt/disconnect broker=mq-broker`. A connected broker cannot be removed: disconnect it first.

## Publish a message

Publish the router's status to the `office/router/status` topic:

```ros
/iot/mqtt/publish broker=mq-broker topic="office/router/status" \
    message="online" qos=1 retain=yes
```

With `retain=yes`, the broker keeps the last message of the topic and sends it to every client that subscribes later. Check it from another host with the Mosquitto command-line client:

```bash
$ mosquitto_sub -h 192.168.99.10 -u mario -P mqtt-example-pass \
    -t office/router/status -v -C 1
office/router/status online
```

The `qos` parameter selects the MQTT quality of service of the message:

- `0` (default) - The message is received at most once: the router sends it one time and does not wait for a confirmation.
- `1` - The message is received at least once: it is sent until the router receives a confirmation (`PUBACK`) from the broker.
- `2` - The message is received exactly once: the router and the broker exchange four packets (`PUBLISH`, `PUBREC`, `PUBREL`, `PUBCOMP`).

`publish` connects to the broker first when the router is not connected, and the connection stays open afterwards. To publish only over an open connection, set `force=no`: the command then fails with `Broker not connected`. To close the connection after the message is sent, set `disconnect-after=yes`.

You cannot publish to a topic with the wildcards `+` or `#`. The command fails with `Invalid topic`.

## Subscribe to topics

Subscribe to the topic where the router receives commands and to all topics under `office/sensors/`:

```ros
/iot/mqtt/subscribe broker=mq-broker topic="office/router/cmd"
/iot/mqtt/subscribe broker=mq-broker topic="office/sensors/#" qos=1
```

Topics can contain the MQTT wildcards:

- `#` matches any number of levels at the end of a topic. `office/sensors/#` receives `office/sensors/humidity` and `office/sensors/hall/temperature`.
- `+` matches exactly one level. `office/+/temperature` receives `office/kitchen/temperature`, but not `office/sensors/hall/temperature`.

The `subscribe` command subscribes at once over an open connection and connects first when the router is not connected (set `force=no` to fail instead). It also saves the subscription in `/iot/mqtt/subscriptions`, and the router subscribes to every topic of that list each time it connects.

:::info
A subscription you add in `/iot/mqtt/subscriptions` directly (with `add`) reaches the broker only at the next connection: when the router is already connected, re-establish the connection.
:::

When a sensor publishes a value, for example with the Mosquitto client:

```bash
$ mosquitto_pub -h 192.168.99.10 -u mario -P mqtt-example-pass \
    -t office/sensors/hall/temperature -m 21.5
```

The subscriptions and the received message show in RouterOS:

```ros
[admin@MikroTik] > /iot/mqtt/subscriptions/print
0  broker=mq-broker topic="office/router/cmd" qos=0 on-message=""
 
1  broker=mq-broker topic="office/sensors/#" qos=1 on-message=""

[admin@MikroTik] > /iot/mqtt/subscriptions/recv/print
0  broker=mq-broker topic="office/sensors/hall/temperature" data="21.5"
   time=2026-12-18 14:58:30
```

:::info
The received message list is limited to about 1024 entries: new messages overwrite the oldest ones.
:::

A retained message on the broker is received as soon as the router subscribes to its topic. To clear the list, run `/iot/mqtt/subscriptions/recv/clear`. To watch messages as they arrive, run `/iot/mqtt/subscriptions/monitor-data`. It shows the last received message and refreshes when a new one arrives.

To stop receiving a topic, unsubscribe from it. The command removes the entry from `/iot/mqtt/subscriptions` too:

```ros
/iot/mqtt/unsubscribe broker=mq-broker topic="office/sensors/#"
```

## Run a script when a message arrives

The `on-message` setting of a subscription holds a [script](./docs/developer-guides/scripting/) that runs for every message received on its topic. Inside the script, `$msgData` holds the message and `$msgTopic` holds the topic it was published to. Log each command the router receives:

```ros
/iot/mqtt/subscriptions/set [find topic="office/router/cmd"] \
    on-message={:log info "MQTT {$msgTopic}: {$msgData}"}
```

After a client publishes `ping` to `office/router/cmd`, the log shows:

```ros
[admin@MikroTik] > /log/print where message~"^MQTT"
 2026-12-18 14:58:32 script,info MQTT {office/router/cmd}: {ping}
```

Use a [conditional statement](./docs/developer-guides/scripting/#conditional-statement) to act only on some messages. This subscription answers the message `uptime` by publishing the router's uptime to `office/router/uptime`:

```ros
/iot/mqtt/subscriptions/set [find topic="office/router/cmd"] \
    on-message={
    :if ($msgData = "uptime") do={
        /iot/mqtt/publish broker=mq-broker \
            topic="office/router/uptime" \
            message=[/system/resource/get uptime]
    }
}
```

After a client publishes `uptime` to `office/router/cmd`, a subscriber of `office/router/uptime` receives the answer:

```bash
$ mosquitto_sub -h 192.168.99.10 -u mario -P mqtt-example-pass \
    -t office/router/uptime -v -C 1
office/router/uptime 00:16:41
```

To match part of the message, use the regular expression operator `~`. For example, `($msgData~"\\{\"test\":\"123\"\\}")` is true for a message that contains the JSON text `{"test":"123"}`, and `($msgData~"test")` for any message that contains `test`.

:::note

`$msgData` and `$msgTopic` exist only in the `on-message` script itself. A script from `/system/script` started with `on-message="/system/script/run <name>"` does not get them, also not with `:global msgData`. Global variables that other scripts created are empty inside `on-message` too.

:::

### Messages that match several subscriptions

When a received message matches the topics of several subscriptions, RouterOS runs the `on-message` script of one of them, in this order:

1. The subscription whose topic is the exact topic of the message.
2. A subscription with the single-level wildcard `+`.
3. A subscription with the multi-level wildcard `#`. Of several such subscriptions, the one with more topic levels before `#` wins.

For example, with subscriptions to these four topics:

| Subscription topic | Its script runs for messages published to |
| :-- | :-- |
| `some/sort/of/topic` | `some/sort/of/topic` |
| `some/sort/of/+` | `some/sort/of/thing` |
| `some/thing/#` | `some/thing/else` and `some/thing` (both also match `some/#`) |
| `some/#` | `some/name` and `some/sort/x/y` |

A broker can send one copy of the message for each subscription it matches (Mosquitto does). Each copy then shows in the received list, and each copy runs the selected script one time.

### Limit the number of scripts that run at once

The broker setting [`parallel-scripts-limit`](./docs/cli-reference/iot/mqtt/brokers/#parallel-scripts-limit) sets how many `on-message` scripts of the broker run at the same time (default 3). When the limit is reached, a new message does not start its script. The message still shows in the received list, and the log shows a line such as:

```text
 2026-12-18 14:53:01 mqtt,warning mq-broker: Ignoring script execution on topic 'office/test/slow'. Too many broker scripts already running (3/3)
```

## Publish router statistics on a schedule

This script collects the model, serial number, RouterOS version, CPU load, used and free memory and uptime, and publishes them as one JSON message. A [scheduler](./docs/system-information-and-utilities/scheduler/) entry runs it every five minutes. Change `broker` and `topic` to your own values:

```ros
/system/script/add name=mq-publish-stats source={
    :local broker "mq-broker"
    :local topic "office/router/stats"
    :local free [/system/resource/get free-memory]
    :local total [/system/resource/get total-memory]
    :local data {
        "model"=[/system/routerboard/get model];
        "sn"=[/system/routerboard/get serial-number];
        "ros"=[/system/package/get [find name=routeros] version];
        "cpu"=[/system/resource/get cpu-load];
        "umem"=($total - $free);
        "fmem"=$free;
        "uptime"=[/system/resource/get uptime]
    }
    :local message [:serialize to=json value=$data]
    :put "Sending $[:len $message] bytes to broker $broker"
    /iot/mqtt/publish broker=$broker topic=$topic message=$message
}
/system/scheduler/add name=mq-publish-stats interval=5m \
    on-event=mq-publish-stats
```

Run the script one time to check it:

```ros
[admin@MikroTik] > /system/script/run mq-publish-stats
Sending 123 bytes to broker mq-broker
```

A client subscribed to `office/router/stats` receives one JSON object with the keys `cpu`, `fmem`, `model`, `ros`, `sn`, `umem` and `uptime`.

## Connect over TLS

To encrypt the connection, the broker needs a TLS listener, usually on port 8883. The router checks the broker's certificate, so it needs the certificate of the authority (CA) that signed it. Upload the CA certificate to the router (for example with SFTP or by dragging it into the WinBox **Files** window), import it, and switch the broker to TLS:

```ros
/certificate/import file-name=mq-ca.crt name=mq-ca
/iot/mqtt/disconnect broker=mq-broker
/iot/mqtt/brokers/set [find name=mq-broker] ssl=yes port=8883
/iot/mqtt/connect broker=mq-broker
```

`ssl=yes` does not change the port: set `port` to the broker's TLS port. Without a trusted CA certificate that signed the broker's certificate, `connect` fails with `Connection failed`, and the log shows `mqtt,error ssl failure [ssl: no trusted CA certificate found]`. See [Certificates](./docs/authentication-authorization-accounting/certificates/) for importing and trusting certificates.

When the broker requires a client certificate, import the router's certificate with its private key and select it in the broker's `certificate` setting:

```ros
/certificate/import file-name=mq-client.crt name=mq-client
/certificate/import file-name=mq-client.key name=mq-client
/iot/mqtt/brokers/set [find name=mq-broker] certificate=mq-client
```

## Keep the connection up and set a last will

With `auto-connect=yes`, the router connects to the broker again after the connection is lost, for example when the broker restarts, and keeps trying until the broker answers. A broker you disconnect with `/iot/mqtt/disconnect` stays disconnected.

A last will is a message that the broker publishes for the router when the router's connection ends without a `DISCONNECT` packet from the router. Other clients learn from it that the router is gone. The router sends the will to the broker when it connects, so connect again after you change it:

```ros
/iot/mqtt/brokers/set [find name=mq-broker] auto-connect=yes \
    will-topic="office/router/status" will-message="offline" \
    will-qos=1 will-retain=yes
/iot/mqtt/disconnect broker=mq-broker
/iot/mqtt/connect broker=mq-broker
```

The `W` flag shows that the broker entry has a will:

```ros
[admin@MikroTik] > /iot/mqtt/brokers/print proplist=name,will-topic,will-message,auto-connect,connected
Flags: W - WILL MESSAGE ENABLED
0  W name="mq-broker" will-topic="office/router/status" will-message="offline"
     auto-connect=yes connected=yes
```

With `will-retain=yes`, the broker keeps `offline` as the retained message of `office/router/status`. A later `publish` of `online` with `retain=yes`, as in the publish example of this page, replaces it. The broker does not publish the will when the router disconnects with `/iot/mqtt/disconnect` or `disconnect-after=yes`.

The router sends a `PINGREQ` packet to the broker at the [`keep-alive`](./docs/cli-reference/iot/mqtt/brokers/#keep-alive) interval (default 60 seconds), so the broker knows the client is alive. Set it according to the broker's settings.

## Troubleshooting

- `connected=no` after `connect`: read the log with `/log/print where topics~"mqtt"`. A wrong user name or password shows as `mqtt,warning peer disconnected`.
- TLS errors show as `mqtt,error ssl failure [...]`, together with a `ssld,error` line that names the broker address. Check the CA certificate and the `port`.
- `mqtt,warning mq-broker: couldn't write packet (-1) [Connection refused]` repeats when `auto-connect=yes` tries to reach a broker that does not answer.
- A script does not see the message: use `$msgData` and `$msgTopic` in the `on-message` script itself, not in a script it starts.
- A subscription added in `/iot/mqtt/subscriptions` receives nothing: disconnect and connect again, or use the `subscribe` command.
- `failure: Broker is connected` when you remove a broker: disconnect it first.

## Technical details

- The router connects with MQTT version 3.1.1 and a clean session.
- `publish` accepts `qos` 0, 1 and 2. A higher value fails with `Max QoS is 2`.
- A topic can be up to 16384 characters long, and a message up to 32768 characters.
- The `mqtt` log topic carries the client's connection and TLS messages.
- When `auto-connect=yes` cannot reach the broker, the router tries again every 10 seconds.
- The password of a broker is a [sensitive parameter](./docs/getting-started/configuration-management/list-of-menus-with-sensitive-parameters/): `export` shows it only with `show-sensitive`.

All settings and commands are described in the CLI reference: [`/iot/mqtt`](./docs/cli-reference/iot/mqtt/), [brokers](./docs/cli-reference/iot/mqtt/brokers/), [publish](./docs/cli-reference/iot/mqtt/publish/), [subscribe](./docs/cli-reference/iot/mqtt/subscribe/), [unsubscribe](./docs/cli-reference/iot/mqtt/unsubscribe/) and [subscriptions](./docs/cli-reference/iot/mqtt/subscriptions/).
