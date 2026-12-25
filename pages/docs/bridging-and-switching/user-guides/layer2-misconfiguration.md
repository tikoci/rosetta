# Layer2 misconfiguration

> Known Layer 2 misconfigurations in RouterOS: bridges and switch chips, VLAN interfaces on bridge ports and in bridges, MTU, reserved MAC addresses, bonding over indirect links, split horizon and SFP modules, with...

# Layer2 misconfiguration

Some configurations have major flaws by design, and you should avoid them. A misconfigured Layer 2 network can cause errors that are hard to detect, random performance drops, unreachable network segments, malfunctioning network services or a complete network failure. This page lists common and less common configurations that cause issues in your network, with the symptoms and the correct configuration.

## Bridges on a single switch chip

Consider the following scenario: you have a device with a built-in switch chip and need to isolate some ports from each other. For this, you created several bridges and enabled hardware offloading on them. Each bridge is a separate Layer 2 domain, so Layer 2 frames are not forwarded between the bridges, and the ports of each bridge are isolated from the ports of the other bridges.

### Configuration

```ros
/interface/bridge
add name=bridge1
add name=bridge2
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge2 interface=ether3
add bridge=bridge2 interface=ether4
```

### Problem

A simple performance test shows that one bridge forwards traffic at wire speed, while the second, third and further bridges forward much less. Packets that need to be routed can also have a high latency, and the CPU is always at full load. The reason is that hardware offloading is available on only one bridge. The hardware offloading status shows that only one bridge has it active:

```ros
[admin@MikroTik] > /interface/bridge/port/print
Flags: X - disabled, I - inactive, D - dynamic, H - hw-offload 
 #     INTERFACE                                 BRIDGE                                 HW
 0   H ether1                                    bridge1                                yes
 1   H ether2                                    bridge1                                yes
 2     ether3                                    bridge2                                yes
 3     ether4                                    bridge2                                yes
```

Only one bridge has the hardware offloading flag because the device does not support port isolation. Without port isolation, only one bridge can offload traffic to the switch chip.

### Symptoms

Possible symptoms of this misconfiguration:

- Missing "H" flag on bridge ports.
- Low throughput.
- High CPU usage.

### Solution

Not all devices support port isolation. Only CRS1xx/CRS2xx series devices support it, with up to 7 isolated and hardware-offloaded bridges at the same time. Other devices forward the packets of the other bridges with the CPU. This is a hardware limitation, and a different device might be required. Bridge split horizon is a software feature that disables hardware offloading, and bridge filter rules need all packets to be forwarded to the CPU, which also requires hardware offloading to be disabled. Choose which bridge is hardware offloaded with `hw=yes`, and set `hw=no` on the ports of the other bridges, for example:

```ros
/interface/bridge/port/set [find where bridge=bridge1] hw=no
/interface/bridge/port/set [find where bridge=bridge2] hw=yes
```

Sometimes you can restructure the network topology to use VLANs, which is the proper way to isolate Layer 2 networks.

## Packet flow with hardware offloading and MAC learning

Consider the following scenario: you set up a bridge and enabled hardware offloading to maximize the throughput of your device, so the device works as a switch. Now you want to use the [Sniffer](./docs/diagnostics-monitoring-and-troubleshooting/packet-sniffer/) or [Torch](./docs/diagnostics-monitoring-and-troubleshooting/torch/) tools for debugging, or to log packets.

### Configuration

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 hw=yes interface=ether1 learn=yes
add bridge=bridge1 hw=yes interface=ether2 learn=yes
```

### Problem

When the [Sniffer](./docs/diagnostics-monitoring-and-troubleshooting/packet-sniffer/) or [Torch](./docs/diagnostics-monitoring-and-troubleshooting/torch/) tools capture packets, barely any packets are visible: a few unicast packets, but mostly broadcast and multicast packets, while the interface counters show much more traffic than was captured. When two or more Ethernet interfaces are in a bridge with [hardware offloading](./docs/bridging-and-switching/#bridge-hardware-offloading), the switch chip forwards packets between the ports. To understand why only some packets are captured, look at how the switch chip is connected to the CPU, in this block diagram of a generic 5-port Ethernet router:

![Block diagram of a 5-port router: each Ethernet port connects to the switch chip, and the switch chip connects to the CPU through the CPU port](./img/layer2-misconfiguration-01.webp)

On this device, each Ethernet port is connected to the switch chip, and the switch chip is connected to the CPU through the CPU port (sometimes called the **switch-cpu** port). A packet is visible in the Sniffer or Torch tools only when it is sent from an Ethernet port to the CPU port: the packet is destined to the CPU port (its destination MAC address is the MAC address of the bridge), or its destination MAC address has not been learned yet (the packet is flooded to all ports). This behaviour comes from **MAC learning**.

The switch chip keeps a list of MAC addresses and ports called the **host table**. To forward a packet, the switch chip looks up the destination MAC address of the packet in the host table to find the port to use. If the switch chip cannot find the destination MAC address, it floods the packet to all ports (including the CPU port). When a packet is forwarded, for example, from ether1 to ether2, and the MAC address of the device behind ether2 is in the host table, the packet is never sent to the CPU, so the Sniffer and Torch tools do not see it.

### Symptoms

Possible symptoms of this misconfiguration:

- Packets not visible by Sniffer or Torch tool.
- Filter rules not working.

### Solution

Packets with a learned destination MAC address are not flooded, so they are not sent to the CPU. To send certain packets to the CPU for a packet analyzer or a firewall, copy or redirect them to the CPU with ACL rules. This example sends a copy of the packets destined to **4C:5E:0C:4D:12:4B** to the CPU:

```ros
/interface/ethernet/switch/rule
add copy-to-cpu=yes \
    dst-mac-address=4C:5E:0C:4D:12:4B/FF:FF:FF:FF:FF:FF ports=ether1 \
    switch=switch1
```

:::warning
Packets sent to the CPU are processed by the CPU, which increases the CPU load.
:::

## LAG interfaces and load balancing

Consider the following scenario: you created a LAG interface to increase the total bandwidth between two network nodes, usually switches. To check that the LAG interface works, you attached two servers that transfer data, most commonly with the network performance measurement tool [Iperf](https://en.wikipedia.org/wiki/Iperf). For example, the LAG interface consists of two Gigabit Ethernet ports, which gives a virtual interface that can balance traffic over both ports and in theory reach 2 Gbps, while the servers are connected with 10 Gbps interfaces, for example, SFP+.

![ServerA on SW1 and ServerB on SW2, with SW1 and SW2 connected by a LAG of two links](./img/layer2-misconfiguration-02.webp)

### Configuration

The following configuration is relevant to **SW1** and **SW2**:

```ros
/interface/bonding
add mode=802.3ad name=bond1 slaves=ether1,ether2
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=bond1
add bridge=bridge1 interface=sfp-sfpplus1
```

### Problem

The first tests show that the throughput never exceeds 1 Gbps, although the CPU load is low on the servers and on the network nodes (the switches). The reason is that LACP (802.3ad) uses a transmit hash policy to decide whether traffic can be balanced over several LAG members: a LAG interface is not a 2 Gbps interface, but an interface that balances traffic over its slave interfaces whenever possible. For each packet, the transmit hash decides through which LAG member the packet is sent, which keeps the packets of a flow in order. Usually, the transmit hash policy can use Layer 2 (MAC), Layer 3 (IP) or Layer 4 (port) information; in RouterOS, select it with the `transmit-hash-policy` property. In this case, all packets have the same destination MAC address and IP address, and Iperf uses the same port as well, so all packets get the same transmit hash, and traffic cannot be balanced between the LAG members. Packets to different destinations are not always balanced either, because the standard transmit hash policy can give the same hash for different destinations: for example, 192.168.0.1 and 192.168.0.2 are balanced, but 192.168.0.2 and 192.168.0.4 are **not**, when the `layer2-and-3` transmit hash policy is used and the destination MAC address is the same.

### Symptoms

Possible symptoms of this misconfiguration:

- Traffic going through only one LAG member.

### Solution

Choose a suitable transmit hash policy and test the throughput properly. The simplest test uses several destinations: send data to several servers instead of one. The packets then get different transmit hashes, and traffic can be balanced across the LAG members. In some setups, a different bonding mode increases the total throughput. For UDP traffic, the `balance-rr` mode might be sufficient, but it can cause issues for TCP traffic. To choose the right mode for your setup, see [Bonding](./docs/high-availability-solutions/bonding/).

## VLAN interface on a slave interface

Consider the following scenario: you created a bridge and want a DHCP server to give out IP addresses only to traffic tagged with a certain VLAN. For this, you created a VLAN interface on a bridge port and a DHCP server on the VLAN interface, but it does not work properly.

### Configuration

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add interface=ether1 bridge=bridge1
add interface=ether2 bridge=bridge1
/interface/vlan
add name=VLAN99 interface=ether1 vlan-id=99
/ip/pool
add name=VLAN99_POOL range=192.168.99.100-192.168.99.200
/ip/address/add address=192.168.99.1/24 interface=VLAN99
/ip/dhcp-server
add interface=VLAN99 address-pool=VLAN99_POOL disabled=no
/ip/dhcp-server/network
add address=192.168.99.0/24 gateway=192.168.99.1 dns-server=192.168.99.1
```

### Problem

When you add an interface to a bridge, the bridge becomes the master interface and all bridge ports become slave ports. The bridge interface captures all traffic received on a bridge port, and the traffic reaches the CPU through the bridge interface instead of the physical interface. As a result, packet reception on a VLAN interface on a slave interface is undefined. The usual side effect is that some DHCP clients receive IP addresses and some do not.

RouterOS marks such a VLAN interface with a warning, but the interface stays valid:

```text
[admin@MikroTik] > /interface/vlan/print
Flags: R - RUNNING
Columns: NAME, MTU, ARP, VLAN-ID, INTERFACE, MAC-ADDRESS
#   NAME     MTU  ARP      VLAN-ID  INTERFACE  MAC-ADDRESS
;;; VLAN interface can not be set on slave interface
0 R VLAN99  1500  enabled       99  ether1     3E:79:FC:EC:5C:F9
```

### Symptoms

Possible symptoms of this misconfiguration:

- The DHCP client or server does not work properly.
- The device is unreachable.
- The device behind a bridge is unreachable with tagged traffic.

### Solution

Create the VLAN interface on the master interface (the bridge):

```ros
/interface/vlan/set VLAN99 interface=bridge1
```

## VLAN on a bridge in a bridge

Consider the following scenario: you have a set of interfaces (not necessarily physical) and want all of them in the same Layer 2 segment. The solution is to add them to a single bridge, but you also need all traffic from one port to be tagged with a certain VLAN. One way to do this is a VLAN interface on top of the bridge interface and a separate bridge that contains this VLAN interface and the interface whose received traffic must be tagged:

![bridge2 contains ether3 and a VLAN interface on bridge1, which contains ether1 and ether2: R1 on ether1 and R2 on ether2 use VLAN 99, R3 on ether3 is untagged](./img/layer2-misconfiguration-03.webp)

### Configuration

```ros
/interface/bridge
add name=bridge1
add name=bridge2
/interface/vlan
add interface=bridge1 name=VLAN vlan-id=99
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge2 interface=VLAN
add bridge=bridge2 interface=ether3
```

### Problem

To understand the problems, look at the bridge host table:

```text
[admin@MikroTik] > /interface/bridge/host/print where !local
Flags: D - DYNAMIC
Columns: MAC-ADDRESS, ON-INTERFACE, BRIDGE
#   MAC-ADDRESS        ON-INTERFACE  BRIDGE
0 D AE:5D:05:4C:15:B1  ether2        bridge1
1 D F6:D0:BA:63:57:BC  ether1        bridge1
2 D 36:7E:53:64:0E:61  ether3        bridge2
3 D AE:5D:05:4C:15:B1  VLAN          bridge2
4 D F6:D0:BA:63:57:BC  VLAN          bridge2
```

Devices on **ether1** and **ether2** must send packets tagged with VLAN 99 to reach the host on **ether3** (other packets do not reach the VLAN interface, so they are not bridged with **ether3**). The host table shows that **bridge2** has learned these hosts on the VLAN interface. Packets from **ether3** to **ether1** are sent out tagged, and they are not flooded in **bridge1**. MAC learning works only between bridge ports, not on interfaces created on top of the bridge interface, so packets sent from **ether2** to **ether3** are flooded in **bridge1**: they are sent out of **ether1** as well.

Also, the BPDUs of **bridge2** are sent out of **ether1** and **ether2** tagged with VLAN 99, which violates the IEEE 802.1w standard. Because of the broken MAC learning and the broken (R)STP, avoid this setup. In some setups, this configuration can also prevent you from connecting to the device with MAC-Telnet.

### Symptoms

Possible symptoms of this misconfiguration:

- Port blocked by RSTP.
- Loops in the network.
- Port flapping.
- Traffic is flooded to all ports.
- MAC-Telnet cannot connect.
- The device is inaccessible.

### Solution

Use bridge VLAN filtering. The proper way to tag traffic is to assign a VLAN ID when the traffic enters the bridge: set the **PVID** of the bridge port, and specify which ports are **tagged** (trunk) ports and which are **untagged** (access) ports. The same setup with bridge VLAN filtering:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3 pvid=99
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1,ether2 untagged=ether3 vlan-ids=99
```

:::danger
Enabling `vlan-filtering` filters traffic destined to the CPU. Before you enable VLAN filtering, set up [management access](./docs/bridging-and-switching/#management-access-configuration).
:::

## VLAN in a bridge with a physical interface

This case is very similar to the VLAN on a bridge in a bridge. The most popular use case is bridging a physical interface with a VLAN (a simplified trunk/access port setup): traffic is tagged on one side and untagged on the other side. For this, you create a VLAN interface on the trunk port (the tagged side), then create a bridge and add both the VLAN interface and the physical interface (the untagged side) as bridge ports.

### Configuration

```ros
/interface/vlan
add interface=ether1 name=VLAN99 vlan-id=99
/interface/bridge
add name=bridge1
/interface/bridge/port
add interface=ether2 bridge=bridge1
add interface=VLAN99 bridge=bridge1
```

### Problem

This configuration works in most cases, but it violates the IEEE 802.1w standard when (R/M)STP is used. If this is the only device in your Layer 2 domain, it should not cause problems, but problems can arise with switches from other vendors. RSTP is enabled on a bridge by default, so Bridge Protocol Data Units (BPDUs) are sent from each bridge port. **ether2** sends BPDUs correctly without a tag, but the **VLAN99** interface, being a bridge port, sends BPDUs tagged with VLAN 99 out of **ether1**. Not all switches understand tagged BPDUs. Take care with this configuration in a more complex network with separate topologies for certain VLANs or groups of VLANs. This is relevant to MSTP and PVSTP(+) with devices from mixed vendors. In a ring topology with separate topologies for certain VLANs, one port of a switch is blocked, but MSTP and PVSTP(+) can open a path for a certain VLAN. Devices that do not support PVSTP(+) can then untag and forward the BPDUs, so a switch receives its own packet, detects a loop and blocks a port. This can happen with other protocols as well, but (R)STP is the most common case. If a switch uses a BPDU guard function, this configuration can trigger it and cause a port to be blocked by STP. This configuration has been reported to stop traffic forwarding over certain bridge ports over time. Besides breaking (R/M)STP, it can cause loop warnings, triggered by MNDP packets or any other packets sent directly out of an interface.

### Symptoms

Possible symptoms of this misconfiguration:

- Port blocked by RSTP.
- Loops in the network.
- Port flapping.
- Traffic stops forwarding over time.
- BPDUs ignored by other RSTP-enabled devices.

### Solution

To avoid compatibility issues, use bridge VLAN filtering. This configuration tags the traffic in the same way with bridge VLAN filtering:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2 pvid=99
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 untagged=ether2 vlan-ids=99
```

:::danger
Enabling `vlan-filtering` filters traffic destined to the CPU. Before you enable VLAN filtering, set up [management access](./docs/bridging-and-switching/#management-access-configuration).
:::

## Bridged VLAN on physical interfaces

This case is similar to the VLAN on a bridge in a bridge. Consider the following scenario: you have a couple of switches in your network, use VLANs to isolate certain Layer 2 domains, and connect the switches to a router that assigns addresses and routes the traffic to the internet. For redundancy, you connect all switches directly to the router and enable RSTP. To set up a DHCP server, you create a VLAN interface for each VLAN on each physical interface connected to a switch and add these VLAN interfaces to a bridge:

![The router connects to SW1 on ether1 and to SW2 on ether2, and SW1 and SW2 are connected to each other. On the router, VLAN 10 and VLAN 20 of ether1 and ether2 are bridged per VLAN](./img/layer2-misconfiguration-04.webp)

### Configuration

Only the router configuration is relevant to this case. The switch configuration does not matter, as long as the ports are switched. The router configuration:

```ros
/interface/bridge
add name=bridge10
add name=bridge20
/interface/vlan
add interface=ether1 name=ether1_v10 vlan-id=10
add interface=ether1 name=ether1_v20 vlan-id=20
add interface=ether2 name=ether2_v10 vlan-id=10
add interface=ether2 name=ether2_v20 vlan-id=20
/interface/bridge/port
add bridge=bridge10 interface=ether1_v10
add bridge=bridge10 interface=ether2_v10
add bridge=bridge20 interface=ether1_v20
add bridge=bridge20 interface=ether2_v20
```

### Problem

The network has strange delays or is even unresponsive. The router logs a detected loop (a packet received with its own MAC address), and traffic seems to appear out of nowhere. A broadcast packet from one of the VLAN interfaces on the **Router** is sent out of the physical interface, forwarded through a switch and received back on a different physical interface. For example, broadcast packets sent out of **ether1\_v10** are received on **ether2**, where **ether2\_v10** captures them. **ether2\_v10** is bridged with **ether1\_v10**, so the packets are forwarded again along the same path (a loop). (R)STP does not always detect this loop, because (R)STP is not aware of VLANs: the loop does not exist for untagged traffic, only for tagged traffic. In this scenario, the loop is easy to spot, but in more complex setups the design flaw is not always easy to find. If your network does not use broadcast traffic, the flaw can go unnoticed for a long time. Usually, the [Neighbor Discovery Protocol](./docs/system-information-and-utilities/neighbor-discovery/) broadcasts packets from the VLAN interface and triggers a loop detection in such a setup. To find the packet that triggered a loop detection, capture it with the sniffer and analyze the capture file:

```ros
/tool/sniffer
set filter-mac-address=4C:5E:0C:4D:12:44/FF:FF:FF:FF:FF:FF \
    filter-interface=ether1 filter-direction=rx \
    file-name=loop_packet.pcap
```

A more convenient way is logging:

```ros
/interface/bridge/filter
add chain=forward action=log \
    src-mac-address=4C:5E:0C:4D:12:44/FF:FF:FF:FF:FF:FF
add chain=input action=log \
    src-mac-address=4C:5E:0C:4D:12:44/FF:FF:FF:FF:FF:FF
```

### Symptoms

Possible symptoms of this misconfiguration:

- Port blocked by (R)STP.
- Loops in the network.
- Low throughput.
- Port flapping.
- The network is inaccessible.

### Solution

Use bridge VLAN filtering, which keeps the bridge compatible with IEEE 802.1w and IEEE 802.1Q:

```ros
/interface/bridge
add name=bridge vlan-filtering=yes
/interface/bridge/port
add bridge=bridge interface=ether1
add bridge=bridge interface=ether2
/interface/bridge/vlan
add bridge=bridge tagged=ether1,ether2,bridge vlan-ids=10
add bridge=bridge tagged=ether1,ether2,bridge vlan-ids=20
/interface/vlan
add name=vlan10 interface=bridge vlan-id=10
add name=vlan20 interface=bridge vlan-id=20
```

:::danger
Enabling `vlan-filtering` filters traffic destined to the CPU. Before you enable VLAN filtering, set up [management access](./docs/bridging-and-switching/#management-access-configuration).
:::

## Bridged VLAN

A simpler version of the bridged VLAN on physical interfaces: you want to bridge two or more VLANs created on different physical interfaces. This setup is very common and gets its own section, because misconfiguring it has caused many network failures. The same type of setup is also used for VLAN translation.

### Configuration

```ros
/interface/vlan
add interface=ether1 name=ether1_v10 vlan-id=10
add interface=ether2 name=ether2_v10 vlan-id=10
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1_v10
add bridge=bridge1 interface=ether2_v10
```

### Problem

Certain parts of the network are not accessible, or certain links keep flapping. The cause is (R)STP: this configuration makes the device send tagged BPDUs, which other devices, including RouterOS, might not support. Tagged BPDUs should not exist in a network that runs (R)STP, because they violate IEEE 802.1w and IEEE 802.1Q, so a device that receives one does not interpret it correctly and can behave unexpectedly.

### Symptoms

Possible symptoms of this misconfiguration:

- Port blocked by (R)STP.
- Port flapping.
- The network is inaccessible.

### Solution

The easiest solution is to disable (R)STP on the bridge. The bridge then sends no BPDUs:

```ros
/interface/bridge
set bridge1 protocol-mode=none
```

A better solution is to use bridge VLAN filtering. RSTP then sends its BPDUs untagged:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1,ether2 vlan-ids=10
```

:::danger
Enabling `vlan-filtering` filters traffic destined to the CPU. Before you enable VLAN filtering, set up [management access](./docs/bridging-and-switching/#management-access-configuration).
:::

## Bridge VLAN filtering without hardware offloading

Consider the following scenario: you have a very simple trunk/access port setup and decided to configure it with bridge VLAN filtering.

### Configuration

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2 pvid=20
add bridge=bridge1 interface=ether3 pvid=30
add bridge=bridge1 interface=ether4 pvid=40
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 untagged=ether2 vlan-ids=20
add bridge=bridge1 tagged=ether1 untagged=ether3 vlan-ids=30
add bridge=bridge1 tagged=ether1 untagged=ether4 vlan-ids=40
```

### Problem

For example, you use this configuration on a CRS1xx/CRS2xx series device and notice that the CPU usage is very high, and a performance test shows that the total throughput is only a fraction of the wire speed the device should easily reach. Not all devices support bridge VLAN filtering in hardware. All devices can be configured with bridge VLAN filtering, but only some of them can offload the traffic to the switch chip. If a device with a built-in switch chip uses an unsuitable configuration method, the CPU forwards the traffic.

### Symptoms

Possible symptoms of this misconfiguration:

- Missing "H" flag on bridge ports.
- Low throughput.
- High CPU usage.

### Solution

Before you use bridge VLAN filtering, check whether your device supports it in hardware: see the compatibility table in the [Bridge Hardware Offloading](./docs/bridging-and-switching/#bridge-hardware-offloading) section. Each type of device requires a different configuration method. To get the benefits of hardware offloading, use this configuration on each type of device (see also [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/)):

- [MikroTik devices with Marvell Prestera switch](./docs/bridging-and-switching/#bridge-vlan-filtering)
- [CRS1xx/CRS2xx series devices](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/#vlan)
- [Other devices with a switch chip](./docs/bridging-and-switching/switch-chip-features/#setup-examples)

## Switch chip VLANs on devices with several switch chips 

This section configures VLANs in the switch chip menu, `/interface/ethernet/switch`, not with the bridge `vlan-filtering` property. Consider the following scenario: you have a device with two or more switch chips, and you decided to use a single bridge and set up VLANs in the switch chips to reach wire-speed performance. This is very relevant for RB2011 and RB3011 series devices. In this example, there is a single trunk port, **ether10**, and all other ports, **ether1-ether9**, are access ports.

### Configuration

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
add bridge=bridge1 interface=ether6
add bridge=bridge1 interface=ether7
add bridge=bridge1 interface=ether8
add bridge=bridge1 interface=ether9
add bridge=bridge1 interface=ether10
/interface/vlan
add interface=bridge1 name=VLAN10 vlan-id=10
/interface/ethernet/switch/port
set ether1,ether2,ether3,ether4,ether5,ether6,ether7,ether8,ether9 \
    default-vlan-id=10 vlan-header=always-strip vlan-mode=secure
set ether10 vlan-header=add-if-missing vlan-mode=secure
set switch1-cpu,switch2-cpu vlan-mode=secure
/interface/ethernet/switch/vlan
add ports=ether1,ether2,ether3,ether4,ether5,switch1-cpu \
    switch=switch1 vlan-id=10
add ports=ether6,ether7,ether8,ether9,ether10,switch2-cpu \
    switch=switch2 vlan-id=10
```

### Problem

After a few tests, packets from **ether6-ether10** are forwarded as expected, but packets from **ether1-ether5** are not always forwarded correctly (especially through the trunk port). The most noticeable issue is that packets from **ether1-ether5** through **ether10** are dropped, because these ports are on a different switch chip. VLAN filtering in hardware is not possible here, because a switch chip is not aware of the VLAN table of another switch chip. Packets forwarded between ports on different switch chips are also processed by the CPU, so the device cannot reach wire-speed performance.

### Symptoms

Possible symptoms of this misconfiguration:

- Packets are dropped.
- Low throughput.

### Solution

The proper solution is to plan the network topology around this hardware design: create two separate bridges and configure VLAN filtering on each switch chip. Packets are then not switched between the switch chips, but you can route between the bridges (if the devices on each switch chip use different subnets).

Another configuration switches all ports together and still filters VLANs in hardware, but it has some caveats. It sacrifices one Ethernet port on each switch chip as a trunk port that forwards packets between the switch chips, connected with an Ethernet cable. For example, connect **ether5** and **ether6** with a cable and configure these ports as trunk ports:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
add bridge=bridge2 interface=ether6
add bridge=bridge2 interface=ether7
add bridge=bridge2 interface=ether8
add bridge=bridge2 interface=ether9
add bridge=bridge2 interface=ether10
/interface/ethernet/switch/port
set ether1,ether2,ether3,ether4,ether7,ether8,ether9 \
    default-vlan-id=10 vlan-header=always-strip vlan-mode=secure
set ether5,ether6,ether10 vlan-header=add-if-missing vlan-mode=secure \
    default-vlan-id=auto
set switch1-cpu,switch2-cpu vlan-mode=secure
/interface/ethernet/switch/vlan
add ports=ether1,ether2,ether3,ether4,ether5,switch1-cpu \
    switch=switch1 vlan-id=10
add ports=ether6,ether7,ether8,ether9,ether10,switch2-cpu \
    switch=switch2 vlan-id=10
```

:::warning
For 100 Mbps switch chips, use `default-vlan-id=0` instead of `default-vlan-id=auto`.
:::

## VLAN filtering with simplified bridge VLAN table

:::info
RouterOS always adds the dynamic untagged entries of the access ports as separate entries, so the configuration in this section does not leak traffic between the access ports. The section shows how to check the result and how to configure the access ports explicitly.
:::

You need a network setup where several clients are connected to separate access ports and isolated in different VLANs. Their traffic is tagged and sent out of the trunk port. The access ports are configured with the `pvid` property. The trunk port carries both VLANs, so you simplify the configuration with a single bridge VLAN table entry that lists the VLANs separated by a comma. This helps most when tagged trunk ports carry many VLANs or VLAN ranges (for example, `vlan-ids=100-200`).

![SW1 with a server on the trunk port ether2 (tagged VLAN 10 and VLAN 20), and clients on the access ports ether3 (untagged VLAN 10) and ether4 (untagged VLAN 20)](./img/layer2-misconfiguration-05.webp)

### Configuration

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3 pvid=10
add bridge=bridge1 interface=ether4 pvid=20
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 vlan-ids=10,20
```

### Problem

If the untagged access ports were part of the same entry as VLAN 10 and VLAN 20, broadcast and multicast packets would be flooded between both access ports, although they are in different VLANs, and the broadcast and multicast traffic from the tagged port would be flooded to both access ports. This is a security concern, because traffic from different networks can be sniffed. The same happens when you add both access ports as `untagged` to a static entry with several VLAN IDs (see the [Bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/) guide).

Check the bridge VLAN table. The static entry for VLAN 10 and VLAN 20 contains only the trunk port:

```text
[admin@MikroTik] > /interface/bridge/vlan/print where tagged=ether2
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED
# BRIDGE   VLAN-IDS  CURRENT-TAGGED
0 bridge1        10  ether2
                 20
```

The access ports are in separate dynamic entries with the comment `added by pvid`:

```text
[admin@MikroTik] > /interface/bridge/vlan/print
Flags: D - DYNAMIC
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
#   BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
;;; added by pvid
0 D bridge1         1                  bridge1
                                       ether2
;;; added by pvid
1 D bridge1        10                  ether3
;;; added by pvid
2 D bridge1        20                  ether4
3   bridge1        10  ether2
                   20
```

### Symptoms

- Traffic is flooded between different VLANs.
- Access ports are listed as `untagged` in an entry with several VLAN IDs.

### Solution

Access ports configured with the `pvid` property are added dynamically as untagged ports of their VLAN. A single entry for many VLANs or a VLAN range suits trunk ports, but never list access ports as `untagged` in it. To make the configuration explicit, create a separate entry for each access VLAN:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 untagged=ether3 vlan-ids=10
add bridge=bridge1 tagged=ether2 untagged=ether4 vlan-ids=20
```

## MTU on the master interface

Consider the following scenario: you created a bridge, added a few interfaces to it and created a VLAN interface on top of the bridge interface. Now you need to increase the MTU of the VLAN interface to receive larger packets.

### Configuration

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2
/interface/vlan
add interface=bridge1 name=VLAN99 vlan-id=99
```

### Problem

When you increase the MTU of the VLAN interface above its L2MTU, RouterOS returns the error `cannot set mtu bigger than l2mtu`. The L2MTU of the VLAN interface is the L2MTU of the bridge minus 4 bytes, and the L2MTU of the bridge follows its slave interfaces. Increase the L2MTU of all slave interfaces, which updates the L2MTU of the bridge interface, and then set the larger MTU on the VLAN interface. The same principle applies to bonding interfaces. You can increase the MTU of VLAN, MPLS, VPLS, bonding and other interfaces only when all physical slave interfaces have a sufficient L2MTU.

### Symptoms

Possible symptoms of this misconfiguration:

- The MTU cannot be changed.

### Solution

Increase the L2MTU of the slave interfaces before you change the MTU of the VLAN interface:

```ros
/interface/ethernet
set ether1,ether2 l2mtu=9018
/interface/vlan
set VLAN99 mtu=9000
```

## MTU inconsistency

Consider the following scenario: you have several devices in your network. Most of them work as switches or bridges, and certain endpoints receive and process traffic. To decrease the overhead in your network, you increased the MTU on both endpoints, but now some packets are dropped.

![ServerA and ServerB with MTU and L2MTU 9000 connected through a switch](./img/layer2-misconfiguration-06.webp)

### Configuration

Both endpoints can be any type of device. In this example, they are Linux servers that transfer a large amount of data. The interface MTU is 9000 on **ServerA** and **ServerB**, and the **Switch** has a configuration similar to this:

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add interface=ether1 bridge=bridge1
add interface=ether2 bridge=bridge1
```

### Problem

This problem is simple, but in larger networks it can be hard to detect. For example, ping can work, because a generic ping packet is 70 bytes long (14 bytes of Ethernet header, 20 bytes of IPv4 header, 8 bytes of ICMP header and 28 bytes of ICMP payload), while data transfer does not work properly. Some packets are not forwarded because MikroTik devices running RouterOS have the MTU set to 1500 and the L2MTU set to around 1580 bytes (depending on the device) by default, and the Ethernet interface silently drops anything that does not fit into the L2MTU. The L2MTU property is not relevant to x86 or CHR devices. A device that only forwards packets does not need a larger MTU, only a larger L2MTU. RouterOS does not allow an MTU larger than the L2MTU. If the device must receive and process the packet rather than only forward it, for example, when it routes the packet, increase both the L2MTU and the MTU. You can leave the default MTU on the interface if you use only IP traffic (which supports fragmentation) and accept fragmented packets. Use the ping utility to check that all devices forward jumbo frames:

```ros
/ping 192.168.88.1 size=9000 do-not-fragment
```

The L2MTU and MTU must be larger than or equal to the ping packet size on the devices that send and receive the ping, because ping (ICMP) is IP traffic sent out of an interface at Layer 3.

### Symptoms

Possible symptoms of this misconfiguration:

- Web pages do not load, but ping works.
- Tunnels drop traffic.
- Specific protocols are broken.
- Large packet loss.

### Solution

Increase the L2MTU on the **Switch**:

```ros
/interface/ethernet
set ether1,ether2 l2mtu=9000
```

If your traffic is encapsulated (VLAN, VPN, MPLS, VPLS or other), you might need an even larger L2MTU. In this scenario, the MTU does not need to be increased, for the reason described above.

:::warning
The full frame MTU is not the same as the L2MTU. The L2MTU does not include the Ethernet header (14 bytes) and the CRC checksum (FCS) field. The Ethernet driver strips the FCS field, and RouterOS never shows these extra 4 bytes in any packet. For example, if you set the MTU and L2MTU to 9000, the full frame is 9014 bytes long. You can see this when you sniff packets with the `/tool/sniffer/quick` command.
:::

## Bridge and reserved MAC addresses

Consider the following scenario: you want to bridge two network segments transparently, over tunnel interfaces like EoIP, wireless interfaces, Ethernet interfaces or any other interfaces that can be added to a bridge. Such a setup connects two devices as if there was only a physical cable between them. This is sometimes called a **transparent bridge** from **DeviceA** to **DeviceB**.

### Configuration

**DeviceA** and **DeviceB** have a very similar configuration:

```ros
/interface/bridge
add name=bridge1 protocol-mode=rstp
/interface/bridge/port
add interface=ether1 bridge=bridge1
add interface=eoip1 bridge=bridge1
```

### Problem

Both devices can communicate with each other, but some protocols do not work properly. IEEE 802.1D and IEEE 802.1Q recommend that packets destined to **01:80:C2:00:00:0X** are **not** forwarded, and a RouterOS bridge does not forward them by default. When a bridge has only 2 ports, (R/M)STP is not needed: a loop cannot occur through 2 interfaces, and if a loop does occur, the cause is elsewhere and must be fixed on a different bridge. Disabling (R/M)STP alone does not forward these packets. To forward them, disable (R/M)STP and enable `forward-reserved-addresses`.

### Symptoms

Possible symptoms of this misconfiguration:

- LLDP neighbors not showing up.
- 802.1x authentication (dot1x) not working.
- LACP interface not passing traffic.

### Solution

Disable (R/M)STP and forward the reserved addresses, which partly disables compliance with IEEE 802.1D and IEEE 802.1Q:

```ros
/interface/bridge
set bridge1 protocol-mode=none forward-reserved-addresses=yes
```

:::danger
The IEEE 802.1X standard is meant to be used between a switch and a client directly. A device that can be connected between the switch and the client is a security threat. For this reason, design a proper network topology instead of disabling compliance with IEEE 802.1D and IEEE 802.1Q.
:::

## Bonding between wireless links

Consider the following scenario: you set up several wireless links, and to get maximum throughput together with redundancy, you put the Ethernet interfaces into a bond with a bonding mode that suits the forwarded traffic. The same applies to any bonding interface created over links that are not directly connected to each other.

![R1 and R2 connected by two wireless links, AP1 to ST1 and AP2 to ST2, with the links bonded on R1 and R2](./img/layer2-misconfiguration-07.webp)

### Configuration

Configuration on **R1** and **R2**:

```ros
/interface/bonding
add mode=802.3ad name=bond1 slaves=ether1,ether2 \
    transmit-hash-policy=layer-2-and-3
/ip/address
add address=192.168.1.X/24 interface=bond1
```

Configuration on **AP1**, **AP2**, **ST1** and **ST2**, where **X** is the address of each device:

```ros
/interface/bridge
add name=bridge1 protocol-mode=none
/interface/bridge/port
add interface=ether1 bridge=bridge1
add interface=wlan1 bridge=bridge1
/ip/address
add address=192.168.1.X/24 interface=bridge1
```

### Problem

Traffic is forwarded properly between **R1** and **R2**, and load balancing and link failover work, but the devices between **R1** and **R2** are not always accessible, and some are not accessible at all (in most cases **AP2** and **ST2**). The packets are not always sent over the bonding slave that leads to the device, so the device never receives them. This is a limitation of the network design and of the bonding protocol. When a packet is sent out through a bonding interface (for example, ICMP packets to **AP2** or **ST2**), the bonding interface calculates a hash based on the bonding mode and `transmit-hash-policy` and selects the slave interface by the hash, even when the destination is reachable only through a certain interface. A device is accessible when the hash selects the interface that leads to it, and inaccessible when it selects the other one. Only the broadcast bonding mode does not have this limitation, but its use cases are very limited.

### Symptoms

Possible symptoms of this misconfiguration:

- Limited connectivity.
- Unstable links (with balance-rr).

### Solution

Bonding interfaces are not meant for indirect links, but a workaround exists: send the packets for the devices on the links without the bonding interface. For this, create new interfaces on top of the physical interfaces and add these new interfaces to the bond instead of the physical interfaces. EoIP tunnels on each physical interface would work, but they add a large overhead and reduce the overall throughput. Create a VLAN interface on top of each physical interface instead: the overhead is much smaller and does not noticeably affect performance. Reconfigure **R1** and **R2** like this:

```ros
/interface/vlan
add interface=ether1 name=VLAN_ether1 vlan-id=999
add interface=ether2 name=VLAN_ether2 vlan-id=999
/interface/bonding
add mode=balance-xor name=bond1 slaves=VLAN_ether1,VLAN_ether2 \
    transmit-hash-policy=layer-2-and-3
/ip/address
add address=192.168.1.X/24 interface=bond1
add address=192.168.11.X/24 interface=ether1
add address=192.168.22.X/24 interface=ether2
```

**AP1** and **ST1** only need an address in the new subnet:

```ros
/ip/address
add address=192.168.11.X/24 interface=bridge1
```

Apply the same change on **AP2** and **ST2**, with their subnet:

```ros
/ip/address
add address=192.168.22.X/24 interface=bridge1
```

This approach adds the least overhead and needs the fewest configuration changes.

:::warning
LACP (802.3ad) is not meant for setups where the bonding slaves of the devices are not directly connected, so do not use LACP with wireless links between the routers. LACP requires the same link speed on all bonding slaves, and wireless links can change their rates at any time, which decreases the overall performance and stability. Use other bonding modes instead.
:::

## Bandwidth testing

Consider the following scenario: you set up a link between two devices. It can be any link: an Ethernet cable, a wireless link, a tunnel or any other connection. You want to test the bandwidth of the link and, for convenience, run the test on the same devices that run the link.

![The test traffic runs from RouterA to RouterB, the two routers that form the link](./img/layer2-misconfiguration-08.webp)

### Problem

When you run the [Bandwidth test](./docs/diagnostics-monitoring-and-troubleshooting/bandwidth-test/) or the [Traffic generator](./docs/diagnostics-monitoring-and-troubleshooting/traffic-generator/), the throughput is much lower than expected. Very powerful routers that should forward many gigabits per second forward only a few. The cause is the testing method. Never test the throughput of a router while the same router generates the traffic: generating traffic adds load on the CPU, which reduces the total throughput.

### Symptoms

Possible symptoms of this misconfiguration:

- Low throughput.
- High CPU usage.

### Solution

Use a proper testing method. Do not use the Bandwidth test for high-capacity links, and do not run any traffic-generating tool on the device under test. Attach devices that generate and receive the traffic on both ends of the link, as with **Iperf**. In a real network, a router or a switch does not generate large amounts of traffic (if it does, it can indicate a security issue): servers and clients generate the traffic, and routers and switches forward it (and modify it where needed).

![The test traffic runs from a server behind RouterA to a client behind RouterB](./img/layer2-misconfiguration-09.webp)

## Bridge split-horizon usage

Consider the following scenario: you have a bridge and need to isolate certain bridge ports from each other. A built-in switch chip can isolate ports on certain switch chips, bridge firewall rules can block traffic between ports, and port isolation can isolate ports in a PVLAN setup. A software solution is bridge split horizon, which disables hardware offloading on all switch chips.

### Configuration

```ros
/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 horizon=1 hw=no interface=ether1
add bridge=bridge1 horizon=2 hw=no interface=ether2
add bridge=bridge1 horizon=3 hw=no interface=ether3
add bridge=bridge1 horizon=4 hw=no interface=ether4
```

### Problem

After you set a split horizon on each port, the ports can still send data to each other, because the bridge split horizon is misused. A bridge port cannot communicate only with ports in the same horizon: a port with `horizon=1` cannot communicate with another port with `horizon=1`, but it can communicate with ports with `horizon=2`, `horizon=3` and so on.

### Symptoms

Possible symptoms of this misconfiguration:

- Traffic is forwarded between ports with different split horizons.

### Solution

Set a proper split horizon. To isolate the ports from each other (a common scenario in PPPoE setups) so that each port can communicate only with the bridge itself, put all ports in the same split horizon:

```ros
/interface/bridge/port
set [find] horizon=1
```

:::warning
When all bridge ports are in the same split horizon, traffic can reach only the bridge interface itself, and packets can only be routed. Use this when other devices must filter certain traffic. Bridge filter rules can do the same.
:::

## Unsupported SFP modules

Consider the following scenario: you connect your devices with optical fiber cables through SFP or SFP+ optical modules, and for convenience, you use the SFP optical modules that were available.

### Problem

After you configure connectivity on the ports with these SFP optical modules, the link either works properly or has random connectivity issues. Many vendors manufacture SFP optical modules, but not all of them strictly follow the SFP MSA, SFF and IEEE 802.3 standards, which leads to unpredictable compatibility issues. This is very common with little-known or unsupported SFP optical modules in MikroTik devices.

### Symptoms

Possible symptoms of this misconfiguration:

- SFP interface does not link up.
- Random packet drop.
- Unstable link (flapping).
- SFP module is not running after a reboot.
- SFP module is not running after a power-cycle.
- SFP module is running only on one side.

### Solution

Use only supported SFP modules. If you use SFP modules made by MikroTik, check the [SFP compatibility table](./docs/wired-connections/mikrotik-wired-interface-compatibility/). Other SFP modules work with MikroTik devices as well: the [supported peripherals table](./docs/hardware/peripherals/#sfp-modules) lists the modules confirmed to work. Some unsupported modules do not work properly at certain speeds or with auto-negotiation. Try to disable auto-negotiation and set the link speed manually.
