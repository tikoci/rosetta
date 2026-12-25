# NVIDIA DGX Spark clusters

> Plan an NVIDIA DGX Spark cluster with a MikroTik switch: choose the hardware, configure the switch and the units, and find example model servers for a small team.

# NVIDIA DGX Spark clusters

NVIDIA DGX Spark is a desktop AI computer with 128 GB of memory. Connect several units into a cluster to run a model too large for one unit, or to share a local AI assistant with a team. A model that fits on one unit can also answer faster when several units share the work.

A MikroTik switch configured as on this page runs a model across several units as fast as direct cables between the units, and adds what direct cables cannot. Every unit reaches every other unit through one high-speed cable, so you can add units or split them into separate model servers without recabling. The same network can distribute model files, carry other transfers while the model runs, and connect the units to a storage server or router if you leave ports available.

This page helps you choose the number of units and a switch. It then walks through two four-unit networks: a CRS504 at 100 Gbit/s per unit and a CRS804 at 200 Gbit/s per unit. The [example setups](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#example-setups) run DeepSeek V4.1 Flash on either network as a coding assistant for a small team, with the source code kept in the office.

## Plan the cluster

Choose enough units to hold the model you want to run, then decide how to share them among users. The model server is the software that runs the model and answers requests; one server can use several units.

| Goal | Units | Switch example | Model server |
| :-- | :-- | :-- | :-- |
| Run a model too large for one unit | 2 to 4, depending on the model's memory needs | CRS504 or CRS804 | One server across all units |
| Faster replies for one or a few users | 4 | CRS504 or CRS804 | One server across all four units |
| Increase total throughput with many users | 4 | CRS504 or CRS804 | Consider two servers of two units each, for a model that fits two units |
| Copy large files between units while the model runs | 4 | CRS804 | Keep the model's traffic separate from bulk traffic |

For example, DeepSeek V4 Flash (167 GB) runs on two units. The larger DeepSeek V4.1 Flash (510 GB) does not fit on two; the [example setups](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#example-setups) use four units, with a copy of the model on each unit's disk.

### Cluster size and server layout

For a model that fits on two units, four units can run either one shared server or two separate servers:

- One four-unit server can give faster replies to individual users. For example, DeepSeek V4 Flash generates about 54 tok/s for one user on two units and 82 tok/s on four.
- With many simultaneous requests, two two-unit servers can generate more text in total. The point at which this helps depends on the model, prompt lengths and server settings; compare both layouts with your workload.
- Check the server's request limit (`--max-num-seqs`) before deciding to split the cluster. Requests beyond this limit wait in a queue. Raising the limit can help a shared server serve more users, provided it has enough memory for their contexts.

## Choose a switch

The CRS504 suits four units on a network that carries only the cluster's traffic. The CRS804 gives each unit 200 Gbit/s and suits a network that also carries bulk transfers.

The examples on this page use four units on a CRS504 or CRS804. The table lists how many units each switch connects at the stated link speed.

| Switch | Ports for the units | Units connected at the listed speed | Link per unit |
| :-- | :-- | :-- | :-- |
| CRS504-4XQ-IN | 4 × 100G QSFP28 | 4 | 100 Gbit/s |
| CRS520-4XS-16XQ-RM | 16 × 100G QSFP28 | 16 | 100 Gbit/s |
| CRS804-4DDQ-hRM | 4 × 400G QSFP56-DD | 4, or 8 with 400G to 2 × 200G breakout cables | 200 Gbit/s |
| CRS812-8DS-2DQ-2DDQ-RM | 2 × 400G QSFP56-DD, 2 × 200G QSFP56 | 6, with breakout cables on the 400G ports | 200 Gbit/s |

- **Text generation:** the model server of the [DeepSeek V4.1 Flash example](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/) runs at similar speeds at 100 and 200 Gbit/s. A faster network link does not by itself mean faster answers. The faster [spark-ds41f](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/spark-ds41f/) server reads long prompts about 13% faster at 200 Gbit/s, and serves 16 requests at the same time 8 to 13% faster.
- **Network capacity:** a 200 Gbit/s link gives twice the capacity for model loading, storage traffic and long prompts. How much faster a task finishes depends on the workload. NVIDIA's switched DGX Spark setup specifies 200 Gbit/s per unit.
- **Other devices:** count a port for a storage server or a link to another switch. Four units use all four QSFP ports of a CRS504.
- **Cables:** one QSFP cable from each unit to the switch, at the speed of the switch port (see [Cables and links](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#cables-and-links)). The breakout options in the table split one 400 Gbit/s switch port into two 200 Gbit/s connections, one per unit. Also allow for each unit's separate Ethernet connection to the office network and access to the switch's management port.
- **Shared traffic:** both the CRS504 and CRS804 support Priority-based Flow Control (PFC), which protects model traffic on a network shared with bulk transfers. A 100 Gbit/s network for the cluster alone needs no flow control, as in the CRS504 example. The CRS804 example uses PFC. The CRS812 has the same switch chip as the CRS804 (98DX7335). See [QoS device support](./docs/bridging-and-switching/quality-of-service/#qos-device-support) for support across switch models.

## Example setups

Both examples run DeepSeek V4.1 Flash on four units, on the CRS504 or the CRS804 network of this page, as a coding assistant for a small team. Both model servers exchange data over RDMA directly between every pair of units; the switch connects each unit to all the others through one cable.

| Example | Speed for one user | Speed per user, eight users | Setup |
| :-- | --: | --: | :-- |
| [DeepSeek V4.1 Flash for a small team](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/) | 75–80 tok/s | 26 tok/s | A ready-made vLLM image |
| [Faster DeepSeek V4.1 Flash with spark-ds41f](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/spark-ds41f/) | 97–99 tok/s | 32–33 tok/s | An image built from source, changes to every unit |

The speeds include the model's thinking tokens.

## Before you begin

Each DGX Spark has a ConnectX-7 network adapter with two QSFP ports. The cluster network is also called the fabric; the examples keep it separate from the office network.

- Each unit has one cable from its first QSFP port, the one with the interfaces `enp1s0f0np0` and `enP2p1s0f0np0`, to the switch.
- Both network interfaces of the connected port have persistent IPv4 addresses in NetworkManager profiles.
- Management traffic (SSH, model downloads, users of the model server) uses another network port of the units, not the cluster fabric.
- The commands on this page use `nmcli`, `mlnx_qos`, `ethtool`, `show_gids` and `ib_write_bw`. DGX OS includes them.
- The switch's QSFP ports carry no other configuration, and you reach the switch through its management port.

For fresh units, follow NVIDIA's [manual cluster setup](https://build.nvidia.com/spark/connect-multiple-sparks/advance) and choose a switched topology. Create the bridge described in the switch example before running NVIDIA's setup helper. The following table shows the addresses used throughout this page. If your setup assigns different addresses, substitute them in the network checks, model-copy commands and server scripts, including their subnet ranges.

| Unit | `enp1s0f0np0` (RDMA device `rocep1s0f0`) | `enP2p1s0f0np0` (RDMA device `roceP2p1s0f0`) |
| :-- | :-- | :-- |
| 1 | 192.168.100.21/24 | 192.168.101.21/24 |
| 2 | 192.168.100.22/24 | 192.168.101.22/24 |
| 3 | 192.168.100.23/24 | 192.168.101.23/24 |
| 4 | 192.168.100.24/24 | 192.168.101.24/24 |

The two interfaces are two PCIe functions of the same QSFP port, so one cable carries both. Each interface reaches about 100 Gbit/s. On a 100 Gbit/s link, the first interface alone reaches the link rate. On a 200 Gbit/s link, the application must use both.

```mermaid
graph TB
    lan["Office LAN switchSSH, model downloads,model server users"]
    s1["DGX Spark 1192.168.100.21192.168.101.21"]
    s2["DGX Spark 2192.168.100.22192.168.101.22"]
    s3["DGX Spark 3192.168.100.23192.168.101.23"]
    s4["DGX Spark 4192.168.100.24192.168.101.24"]
    sw["MikroTik switch: cluster fabricbridge1, jumbo frames,PFC on the CRS804"]
    lan -.- s1 & s2 & s3 & s4
    s1 & s2 & s3 & s4 --- sw
```

The solid lines are the QSFP cables of the cluster fabric. The dotted lines are the units' Ethernet connections to the office network, through the office's own switch. The two networks stay separate: the fabric carries only traffic between the units.

### Cables and links

A DGX Spark QSFP port takes up to 200 Gbit/s. Connect each unit to the switch with a direct attach copper (DAC) cable that matches the speed of the switch port:

| Switch | Link per unit | Cable for each unit |
| :-- | :-- | :-- |
| CRS504, CRS520 | 100 Gbit/s | 100G QSFP28 DAC, such as MikroTik XQ+DA0001 (1 m) or XQ+DA0003 (3 m) |
| CRS804, CRS812 | 200 Gbit/s | 200G QSFP56 DAC (200GBASE-CR4), or a 400G QSFP56-DD to 2 × 200G QSFP56 breakout cable for two units on one switch port |

A 100G QSFP28 cable also fits the 400G ports of the CRS804 and CRS812, and the unit then connects at 100 Gbit/s.

The switch and the units bring up the links by themselves. After cabling, check each switch port that connects a unit, for example:

```routeros
/interface/ethernet/monitor qsfp28-1-1 once
```

A working link shows `status: link-ok` and `rate: 100Gbps`, or `200Gbps` on the CRS804. The `sfp-vendor-part-number` line names the cable. On the unit, `ethtool enp1s0f0np0` shows the same speed and `Link detected: yes`. If a link does not come up, see [Troubleshoot](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#troubleshoot).

### How the cluster network works

The units exchange data with remote direct memory access (RDMA) over Converged Ethernet version 2 (RoCEv2). RoCEv2 recovers lost packets, but slowly: when several units send bulk traffic to one at the same time, a switch without flow control drops packets and the transfer slows down sharply.

A model server's own traffic stays far below the link rate (see [Network load of a model server](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#network-load-of-a-model-server)), so a fabric that carries only the cluster's inference traffic needs no flow control. The CRS504 example uses jumbo frames alone. Priority-based Flow Control (PFC) pauses the senders of one traffic class instead of dropping their packets, and leaves other classes alone. The CRS804 example uses PFC with ECN to keep the inference traffic lossless and fast at 200 Gbit/s, also next to bulk transfers.

## Connect four units to a CRS504 at 100 Gbit/s

A team runs a coding assistant on four DGX Spark units, with one 100 Gbit/s cable from each unit to a CRS504-4XQ. The fabric carries only the cluster's inference traffic, so the configuration needs no flow control: a hardware-offloaded bridge, jumbo frames and forward error correction. To carry storage or other bulk transfers on the same fabric, use PFC as in the CRS804 example.

### Configure the switch

Add the four ports that connect to the units to one bridge. Hardware offloading forwards their traffic at line rate. Keep all ports of the cluster in this one bridge: on this switch, only one bridge is hardware offloaded (see [Bridges on a single switch chip](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/#bridges-on-a-single-switch-chip)). If the switch already has a bridge with these ports, skip this step.

```routeros
/interface/bridge/add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=qsfp28-1-1
add bridge=bridge1 interface=qsfp28-2-1
add bridge=bridge1 interface=qsfp28-3-1
add bridge=bridge1 interface=qsfp28-4-1
```

Set the L2MTU for jumbo frames, and turn on Reed-Solomon forward error correction (RS-FEC) on the four ports:

```routeros
/interface/ethernet
set [find name~"qsfp28-"] l2mtu=9500
set [find name~"qsfp28-.-1"] fec-mode=fec91
```

The bridge forwards the units' frames in hardware, and `l2mtu` sets the largest frame that a port accepts. The ports keep the default `mtu` of 1500, which applies only to packets that the switch routes or sends itself.

With the default `fec-mode=auto`, a 100 Gbit/s port runs without forward error correction. The units connect that way too, but the link then corrupts some packets, so set `fec91` on the switch; the units follow it by themselves. At 200 Gbit/s, as on the CRS804, the switch and the units agree on RS-FEC by themselves.

:::note
A change of `l2mtu` or `fec-mode` restarts the link for a few seconds. Make the change before you start the model servers.
:::

### Configure the units

Set the MTU to 9000 on both network interfaces of the connected port. The commands set it in the NetworkManager profile of each interface, so that it stays after a restart, and bind each profile to its interface:

```bash
for i in enp1s0f0np0 enP2p1s0f0np0; do
  c=$(nmcli -g GENERAL.CONNECTION device show $i)
  sudo nmcli connection modify "$c" 802-3-ethernet.mtu 9000 \
      connection.interface-name $i
  sudo ip link set $i mtu 9000
done
```

At 100 Gbit/s, the model server uses the first interface: pass `NCCL_IB_HCA=rocep1s0f0` to its container.

### Check the network

From every unit, send a full-size packet to both addresses of each other unit. The ping fails when a port or a unit on that path has a smaller MTU, so one working pair does not prove the others. For example, from unit 1 to unit 2:

```bash
ping -c 3 -M do -s 8972 192.168.100.22
ping -c 3 -M do -s 8972 192.168.101.22
```

On the switch, check that the four bridge ports have the `H` (hardware offloaded) flag:

```routeros
/interface/bridge/port/print
```

## Connect four units to a CRS804 at 200 Gbit/s with PFC

The same team also copies model files between the units and runs a second job on the cluster. The four units connect to a CRS804-4DDQ, one 200 Gbit/s cable each. PFC keeps the inference traffic lossless in traffic class 3 and pauses only the units that send to a busy port. Explicit Congestion Notification (ECN) makes those units slow down before the switch has to pause them, so the queues stay short and the inference traffic does not wait behind bulk data. Bulk RDMA transfers can share traffic class 3: they lose no packets, and text generation keeps most of its speed (see [Bulk transfers and text generation](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#bulk-transfers-and-text-generation)). Leave other bulk traffic, such as file copies over TCP, in the default class: the switch drops it under congestion, and its protocols recover. All traffic still shares the link bandwidth and the units' network adapters. It costs a QoS configuration on the switch and on each unit, and the model servers must mark their RDMA traffic.

PFC works in both directions. The switch pauses the units that send to a busy port, and a receiving unit pauses the switch: each of its two network interfaces takes about 100 Gbit/s, so it cannot always take a 200 Gbit/s burst on one interface. Without PFC, for example with ECN alone, the receiving unit drops packets in its network adapter. Use ECN together with PFC, not instead of it.

Other devices on the fabric bridge, such as a router or a storage server, send their traffic in the default class. A few Gbit/s of such traffic has little effect on text generation. If these devices send multicast, enable IGMP snooping, so that the bridge does not flood it to every unit and to the switch CPU (see [Bridge IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/)).

### Configure the switch

Add the four ports to one bridge and set the L2MTU for jumbo frames, as on the CRS504:

```routeros
/interface/bridge/add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=qsfp56-dd-1-1
add bridge=bridge1 interface=qsfp56-dd-2-1
add bridge=bridge1 interface=qsfp56-dd-3-1
add bridge=bridge1 interface=qsfp56-dd-4-1
/interface/ethernet
set [find name~"qsfp56-dd-"] l2mtu=9500
```

Map RoCEv2 traffic (DSCP 26) to traffic class 3 and congestion notification packets (DSCP 48) to traffic class 6. Create a PFC profile for traffic class 3 with a pause threshold of 10% and a resume threshold of 5%, and apply it to the four ports. The ports trust the DSCP value of the packets (`trust-l3=keep`). Turn on ECN marking for traffic class 3, and set `wred-threshold=high` so that the switch marks as early as the configuration allows. The switch marks packets with its WRED mechanism, where WRED would drop them, so the WRED threshold applies to ECN marking too. No queue here drops packets with WRED. With the 10% pause threshold of this example, the CRS804 marks at the same level for every `wred-threshold` value. Where the values map to different fill levels, `high` marks the earliest.

```routeros
/interface/ethernet/switch/qos/profile
add dscp=26 name=roce traffic-class=3
add dscp=48 name=cnp traffic-class=6
/interface/ethernet/switch/qos/priority-flow-control
add name=pfc-tc3 rx=yes traffic-class=3 tx=yes \
    pause-threshold=10% resume-threshold=5%
/interface/ethernet/switch/qos/port
set [find name~"qsfp56-dd-.-1"] pfc=pfc-tc3 trust-l3=keep
/interface/ethernet/switch/qos/tx-manager/queue
set [find traffic-class=3] ecn=yes
/interface/ethernet/switch/qos/settings
set wred-threshold=high
```

When the queue of traffic class 3 grows, the switch marks its packets with ECN. The receiving unit answers with congestion notification packets, and the senders slow down before their data reaches the pause threshold. PFC pauses a unit that sends to a busy port only when a burst comes faster: at 10% of the free lossless buffer, and it lets the unit send again 5% below that. The other units keep sending. PFC receive also needs the egress rate of queue 3, which the switch sets on these ports by itself. See [PFC thresholds and ECN](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#pfc-thresholds-and-ecn) for other values.

The queue schedule stays at its default, which sends traffic class 3 before the default class and gives traffic class 6 strict priority (see [Traffic classes](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#traffic-classes)).

### Configure the units

Set the MTU to 9000 on both interfaces as for the CRS504. Then make each unit trust the DSCP value, run PFC on priority 3 and stop 802.3x pause frames. A unit maps DSCP 26 to priority 3. The units answer ECN marks and slow down by themselves: their RoCE congestion control is on by default.

These settings do not stay after a restart, so a service applies them at every start of the unit, before Docker starts. Create and start the service on every unit:

```bash
sudo tee /etc/systemd/system/fabric-qos.service > /dev/null <<EOF
[Unit]
Description=PFC on priority 3 for the cluster fabric
Requires=sys-subsystem-net-devices-enp1s0f0np0.device
After=sys-subsystem-net-devices-enp1s0f0np0.device
Requires=sys-subsystem-net-devices-enP2p1s0f0np0.device
After=sys-subsystem-net-devices-enP2p1s0f0np0.device
Before=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=mlnx_qos -i enp1s0f0np0 --trust=dscp --pfc=0,0,0,1,0,0,0,0
ExecStart=mlnx_qos -i enP2p1s0f0np0 --trust=dscp --pfc=0,0,0,1,0,0,0,0
ExecStart=-ethtool -A enp1s0f0np0 rx off tx off
ExecStart=-ethtool -A enP2p1s0f0np0 rx off tx off

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl enable --now fabric-qos
```

Check that `mlnx_qos -i enp1s0f0np0` prints `Priority trust state: dscp` and, in its PFC section, `enabled 0 0 0 1 0 0 0 0`.

### Mark the traffic and use both interfaces

Pass these settings to the model server's container on every unit, for example with `docker run -e`:

| Setting | Value | What it does |
| :-- | :-- | :-- |
| `NCCL_IB_HCA` | `rocep1s0f0,roceP2p1s0f0` | NCCL uses both RDMA devices of the port. |
| `NCCL_IB_MERGE_NICS` | `1` | NCCL combines the two devices into one 200 Gbit/s connection. |
| `NCCL_IB_TC` | `106` | NCCL marks its RDMA traffic with DSCP 26. |
| `B12X_ROCE_TRAFFIC_CLASS` | `106` | NVIDIA's RDMA all-reduce in the vLLM image of the [DeepSeek V4.1 Flash example](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/) marks its traffic the same way. |

The value 106 is DSCP 26 with the ECN-capable bits set, which the switch maps to traffic class 3. Other RDMA software, also for bulk transfers, has its own traffic class setting; set it to 106 too. Leave other bulk traffic unmarked.

### Check the network

Check jumbo frames and the bridge as for the CRS504. Then print the QoS port settings:

```routeros
/interface/ethernet/switch/qos/port/print
```

A `;;;` comment line under a port names a setting that the port is missing.

### Test PFC under load

Pause frames appear only under congestion: with no traffic, or with one sender for each receiver, the pause counters stay at 0. This test creates congestion on purpose. Units 2 and 3 send to unit 1 at the same time on both interfaces, so that unit 1's port receives twice its link rate, and the switch must pause the senders instead of dropping their packets. The test traffic is marked for the lossless class (`--tclass=106 -S 3`).

1. Reset the counters on the switch:

   ```routeros
   /interface/ethernet/reset-counters [find name~"qsfp56-dd-.-1"]
   ```

2. On each unit, find the RoCEv2 GID index of both RDMA devices: the line of `show_gids` with `v2` and the IPv4 address of the interface. Use the index of `rocep1s0f0` as `<GID1>` and that of `roceP2p1s0f0` as `<GID2>` in the following commands.
3. On unit 1, start one receiver for each sender on each interface:

   ```bash
   for p in 18601 18602; do
     ib_write_bw -d rocep1s0f0 -x <GID1> -F --report_gbits \
         --tclass=106 -S 3 -s 65536 -q 4 -D 10 -p $p &
   done
   for p in 18603 18604; do
     ib_write_bw -d roceP2p1s0f0 -x <GID2> -F --report_gbits \
         --tclass=106 -S 3 -s 65536 -q 4 -D 10 -p $p &
   done
   wait
   ```

4. On units 2 and 3, start the senders at the same time. Unit 2 uses ports 18601 and 18603, as here; unit 3 uses 18602 and 18604:

   ```bash
   ib_write_bw -d rocep1s0f0 -x <GID1> -F --report_gbits \
       --tclass=106 -S 3 -s 65536 -q 4 -D 10 -p 18601 192.168.100.21 &
   ib_write_bw -d roceP2p1s0f0 -x <GID2> -F --report_gbits \
       --tclass=106 -S 3 -s 65536 -q 4 -D 10 -p 18603 192.168.101.21 &
   wait
   ```

5. Read the counters on the switch:

   ```routeros
   /interface/ethernet/print stats where name~"qsfp56-dd-.-1"
   ```

On a working configuration, the receivers on unit 1 together report about 196 Gbit/s, `tx-pause` grows on the ports of units 2 and 3 and stays at 0 on the ports of units 1 and 4, and `tx-drop-queue3-packet` stays at 0. `rx-pause` can also grow on the port of unit 1: unit 1 pauses the switch when one of its interfaces receives faster than it can take. On units 2 and 3, `rx_prio3_pause` grows:

```bash
ethtool -S enp1s0f0np0 | grep prio3_pause
```

On unit 1, the count of ECN-marked packets grows:

```bash
cat /sys/class/infiniband/rocep1s0f0/ports/1/hw_counters/np_ecn_marked_roce_packets
```

The drop counters of both interfaces of unit 1 do not grow:

```bash
for i in enp1s0f0np0 enP2p1s0f0np0; do
  ethtool -S $i | grep -e rx_discards_phy -e rx_out_of_buffer
done
```

While the senders run, the switch's lossless buffer holds a few hundred KiB, far below its capacity:

```routeros
/interface/ethernet/switch/qos/monitor once
```

A `lossless-pool-byte-use` above 1 MiB means higher thresholds than those of the example.

## Recommended network settings

The two switch examples apply these settings:

| Choice | Recommended setting | Reason |
| :-- | :-- | :-- |
| Flow control on a 100 Gbit/s fabric with only the cluster's inference traffic | None, as in the CRS504 example | The model server's traffic stays far below the link rate. |
| Flow control on a CRS804, or on a fabric shared with bulk transfers | PFC on traffic class 3 with a 10% pause threshold and a 5% resume threshold, and ECN on traffic class 3 with `wred-threshold=high` | The senders slow down before the switch has to pause them, so the queues stay short and inference traffic keeps most of its speed next to bulk transfers. |
| Frame size | MTU 9000 on the units, `l2mtu=9500` on the switch | RDMA sends the same data in fewer, larger packets. |

## Troubleshoot

- **A switch port shows `status: no-link`:** check that the monitor output shows `sfp-module-present: yes`, and that the cable is in the unit's first QSFP port: `ip -br link` on the unit shows `NO-CARRIER` on the interfaces of the port without a cable. If the cable is in the other port (`enp1s0f1np1`), move it. If a 100 Gbit/s link still does not come up, set the link speed of the switch port by hand: `/interface/ethernet/set qsfp28-1-1 auto-negotiation=no speed=100G-baseCR4`. Keep auto-negotiation on for the 200 Gbit/s links of the CRS804.
- **A CRS804 port runs at 100 Gbit/s:** the cable is a 100G QSFP28 cable. Use a 200G QSFP56 cable.
- **The full-size ping fails:** a switch port has an `l2mtu` lower than 9000, or a unit has a different MTU.
- **The pause counters stay at 0 on the CRS804:** pause frames appear only when several units send to one. Run the [PFC test](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/#test-pfc-under-load).
- **`rx-fcs-error` grows on a 100 Gbit/s port:** set `fec-mode=fec91` on that port. Without forward error correction, the link comes up but corrupts some packets.
- **A 200 Gbit/s link carries only about 100 Gbit/s:** the application uses one interface. Give it both RDMA devices (`NCCL_IB_HCA`, `NCCL_IB_MERGE_NICS`).
- **NCCL finds no RoCE device after a link restart:** check with `ip -br addr` that each address is on its own interface. A NetworkManager profile that is not bound to its interface can come up on the other interface of the port; the MTU commands bind each profile.
- **`tx-drop-queue3-packet` grows on the CRS804:** check that the units trust DSCP and run PFC on priority 3 (`mlnx_qos -i enp1s0f0np0`, `systemctl status fabric-qos`), and that the QoS port print shows no comment line.
- **Text generation slows down by more than 10% while a large transfer runs:** the transfer is not marked, or it is marked for the lossless class and ECN is off on queue 3. Mark RDMA bulk transfers with traffic class 106 and use the PFC and ECN settings of the CRS804 example.

## Technical details

### Traffic classes

| Traffic | DSCP | IP traffic class | Switch traffic class | Unit priority |
| :-- | --: | --: | --: | --: |
| RoCEv2 data | 26 | 106 | 3 | 3 |
| Congestion notification packets | 48 | 192 | 6 | 6 |
| Other traffic | 0 | 0 | default | 0 |

The IP traffic class is the whole IP header byte: DSCP 26 shifted by two bits (104) plus the ECN-capable bits (2).

The default queue schedule of the switch sends traffic class 3, in the high-priority group, before the default class 1, in the low-priority group, and traffic class 6 with strict priority. The CRS804 example keeps this schedule, so inference traffic goes first when other traffic shares a port. On a network where other traffic must keep a share of the bandwidth under RDMA load, ETS can split it instead, as in the RoCE example of [Quality of Service](./docs/bridging-and-switching/quality-of-service/#rdma-over-converged-ethernet-roce).

### PFC thresholds and ECN

A pause threshold is set in bytes, for example `pause-threshold=128KiB`, or as a share of the free lossless buffer, as in the CRS804 example. With the default, `auto`, RouterOS chooses thresholds that work in most configurations; the thresholds and ECN of the CRS804 example are tuned for the traffic of these units. On the CRS804, the switch rounds the value to one of a few steps, so close values behave the same. The resume threshold is the distance below the pause threshold at which a paused unit can send again.

Every threshold keeps the class lossless. The switch pauses only the units that send to a busy port, unless its whole lossless buffer reaches a global limit: then it pauses every unit (see [PFC](./docs/bridging-and-switching/quality-of-service/#priority-based-flow-control-pfc)). On the CRS504, keep the pause threshold at 25% or less: it has no dynamic buffers, and at 50% two units sending to a third can make it pause all four. The CRS804 reaches its global limit only at a much higher fill level. Without ECN, the switch holds the paused units' data up to the threshold, and inference traffic that shares the class with a bulk transfer waits behind it. With ECN, the senders slow down before they reach the threshold, the queues stay short, and the threshold matters much less. ECN does not replace PFC: without PFC, packets are lost under congestion.

The size of the lossless buffer (`lossless-buffers` in `/interface/ethernet/switch/qos/settings`) and cut-through forwarding can stay at their defaults.

### Bulk transfers and text generation

This example uses a 27-billion-parameter model on four units connected to a CRS804. While two units send bulk RDMA traffic into a third at about 200 Gbit/s, text generation keeps the following share of its speed without the transfer:

| Bulk traffic | Flow control | One user | Eight users | Bulk packets lost |
| :-- | :-- | --: | --: | :-- |
| Marked (traffic class 3) | PFC 10% / 5% and ECN, as in the CRS804 example | 95% | 90% | None |
| Marked (traffic class 3) | PFC with the default thresholds, and ECN | 95% | 88% | None |
| Marked (traffic class 3) | PFC 128 KiB / 64 KiB and ECN | 95% | 81% | None |
| Marked (traffic class 3) | PFC 10% / 5%, no ECN | 90% | 85% | None |
| Marked (traffic class 3) | PFC 25% / 12%, no ECN | 87% | 85% | None |
| Marked (traffic class 3) | PFC 128 KiB / 64 KiB, no ECN | 89% | 87% | None |
| Marked (traffic class 3) | ECN, no PFC | 92% | 87% | Yes, recovered by the senders |
| Unmarked (default class) | PFC | 90% | 69% | Yes, recovered by the senders |

- With PFC and ECN as in the CRS804 example, marked bulk traffic loses nothing and costs text generation the least: the senders slow down before the switch pauses them, so the inference traffic does not wait behind bulk data. The default thresholds work about as well; a low fixed threshold such as 128 KiB costs eight users more.
- With PFC alone, the switch pauses the senders, and their inference traffic waits behind their own bulk traffic. Text generation then keeps 85–90% of its speed, whatever the threshold.
- With ECN alone, the switch drops packets under congestion, and the senders resend them.
- Unmarked bulk traffic loses packets under congestion and costs eight users the most. The senders resend what the switch drops.

### Network load of a model server

The model server of the [DeepSeek V4.1 Flash example](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/) uses NVIDIA's RDMA all-reduce, which requires each unit to communicate directly with every other unit over the cluster network. The switch provides that connectivity through one cable per unit.

A model server split across units exchanges many small messages for each generated token. The traffic stays low: on average a few Gbit/s per unit for one user, and less than 40 Gbit/s per unit for 16 users with speculative decoding. RDMA latency between two units through the switch is under 3 µs, which is a small part of the time each token takes. Link speed and switch latency therefore have little effect on text generation speed. Model loading and storage use the full link.

Long prompts send more: DeepSeek V4.1 Flash with the settings of the example sends 18 to 20 Gbit/s per unit while it reads a 100,000-token prompt, well within a 100 Gbit/s link.

With these settings, long prompts are read at a similar speed at 100 and 200 Gbit/s. A server that mostly reads long prompts can use prompt batches four times larger (`--max-num-batched-tokens 16384`): it then reads them 9 to 16% faster on 200 Gbit/s links than on 100 Gbit/s links, but with several users it pauses the text of the others for 4 to 7 s.

### LLDP and DCBX

With `lldp-dcbx=yes`, the default, the switch announces its PFC, ETS and RoCEv2 application priority settings to the units over LLDP. Set the QoS of the units by hand, as in the CRS804 example.

## Read more

- [Quality of Service](./docs/bridging-and-switching/quality-of-service/)
- [Bridges on a single switch chip](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/#bridges-on-a-single-switch-chip)
- [MTU in RouterOS](./docs/hardware/mtu-in-routeros/)

For all properties, see the CLI reference for [`/interface/ethernet/switch/qos/priority-flow-control`](./docs/cli-reference/interface/ethernet/switch/qos/priority-flow-control/), [`/interface/ethernet/switch/qos/port`](./docs/cli-reference/interface/ethernet/switch/qos/port/) and [`/interface/ethernet/switch/qos/profile`](./docs/cli-reference/interface/ethernet/switch/qos/profile/).
