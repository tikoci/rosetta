# HWMP+ mesh

> HWMP+, the MikroTik layer 2 routing protocol for mesh networks of the wireless package: a mesh of access points connected with WDS links, how the reactive and proactive modes work, topology change detection, answers...

# HWMP+ mesh

**Package:** `wireless`

**Sub-menu:** `/interface/mesh`

HWMP+ is a MikroTik layer 2 routing protocol for wireless mesh networks. It is based on the Hybrid Wireless Mesh Protocol (HWMP) of the IEEE 802.11s draft standard, but it is not compatible with it. Use it instead of (Rapid) Spanning Tree in mesh setups, for loop-free optimal routing.

The mesh does not need a Wireless Distribution System (WDS). HWMP+ supports both WDS interfaces and Ethernet interfaces as mesh ports, so the distribution system can be Ethernet, WDS, or both.

:::warning
HWMP+ does not work on [`/interface/wifi`](./docs/wireless/wifi/) interfaces. It works on interfaces of the `wireless` package.
:::

A mesh interface (`/interface/mesh`) has ports (`/interface/mesh/port`), as a bridge does. The forwarding database (`/interface/mesh/fdb`) shows the MAC addresses the mesh knows and how to reach them, and `/interface/mesh/traceroute` shows the path to a MAC address. The settings and fields are in the CLI reference: [`mesh`](./docs/cli-reference/interface/mesh/), [`port`](./docs/cli-reference/interface/mesh/port/), [`fdb`](./docs/cli-reference/interface/mesh/fdb/) and [`traceroute`](./docs/cli-reference/interface/mesh/traceroute/).

## Example

![Routers A, B, C and D linked by WDS in a ring, with their MAC addresses and IP addresses 10.4.0.1 to 10.4.0.4, and a client connected to Router A](./img/hwmpplus-mesh-01.webp)

This example uses static WDS links, which are added to the mesh as ports when they become active. It uses two frequencies: one for the links between the access points, and one for the clients. Each access point therefore needs two wireless interfaces. One frequency for all connections also works, but interference can make it work worse.

Repeat this configuration on all access points. Use the same key on all of them, and add a WDS interface for each access point to connect to, with its MAC address:

```ros
/interface/wireless/security-profiles
add name=mesh mode=dynamic-keys authentication-types=wpa2-psk \
    wpa2-pre-shared-key=change-this-mesh-key
/interface/mesh
add name=mesh1
/interface/mesh/port
add interface=wlan1 mesh=mesh1
add interface=wlan2 mesh=mesh1
# interface used for AP interconnections
/interface/wireless
set wlan1 disabled=no ssid=mesh frequency=2437 band=2ghz-b/g/n \
    mode=ap-bridge security-profile=mesh wds-mode=static-mesh \
    wds-default-bridge=mesh1
# interface used for client connections
set wlan2 disabled=no ssid=mesh-clients frequency=5180 \
    band=5ghz-a/n/ac mode=ap-bridge security-profile=mesh
# a static WDS interface for each AP you want to connect to
/interface/wireless/wds
add disabled=no master-interface=wlan1 name=router_B \
    wds-address=02:00:00:00:00:BB
```

With `wds-mode=static-mesh`, the WDS interfaces are added by hand. With `wds-mode=dynamic-mesh`, they are created automatically. The `frequency` and `band` values only make the example complete: the mesh protocol is not limited to them.

:::warning
You may want to increase the `disconnect-timeout` wireless interface setting to make the protocol more stable.
:::

Check the mesh ports and the forwarding database on each access point. When the WDS links are up, they are listed as dynamic ports. A client connected to `wlan2` is in the forwarding database as `direct`:

```ros
/interface/mesh/port/print detail
```

```text
Flags: I - INACTIVE
0  I interface=wlan1 mesh=mesh1 path-cost=10 hello-interval=10s port-type=auto

1    interface=wlan2 mesh=mesh1 path-cost=10 hello-interval=10s port-type=auto
     active-port-type=wireless
```

```ros
/interface/mesh/fdb/print
```

```text
Flags: A - ACTIVE
Columns: MESH, TYPE, MAC-ADDRESS, ON-INTERFACE, AGE
  MESH   TYPE    MAC-ADDRESS        ON-INTERFACE  AGE
A mesh1  local   00:00:00:00:00:00                23s
A mesh1  direct  02:00:00:00:30:01  wlan2         24s
A mesh1  local   02:00:00:00:65:F5                24s
```

A MAC ping over the mesh interface reaches the client:

```ros
/ping 02:00:00:00:30:01 count=3 interface=mesh1
```

```text
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 02:00:00:00:30:01                          70     3ms106us
    1 02:00:00:00:30:01                          70     2ms847us
    2 02:00:00:00:30:01                          70     4ms62us
    sent=3 received=3 packet-loss=0% min-rtt=2ms847us avg-rtt=3ms338us
   max-rtt=4ms62us
```

Results on router A of the ring, with one client connected to `wlan2`:

```text
[admin@A] > /interface/mesh/print
Flags: X - disabled, R - running
0 R name="mesh1" mtu=1500 arp=enabled mac-address=00:0C:42:0C:B5:A4 auto-mac=yes
admin-mac=00:00:00:00:00:00 mesh-portal=no hwmp-default-hoplimit=32
hwmp-preq-waiting-time=4s hwmp-preq-retries=2 hwmp-preq-destination-only=yes
hwmp-preq-reply-and-forward=yes hwmp-prep-lifetime=5m hwmp-rann-interval=10s
hwmp-rann-propagation-delay=1s hwmp-rann-lifetime=22s

[admin@A] > /interface/mesh/port/print detail
Flags: X - disabled, I - inactive, D - dynamic
0 interface=wlan1 mesh=mesh1 path-cost=10 hello-interval=10s port-type=auto port-type-used=wireless
1 interface=wlan2 mesh=mesh1 path-cost=10 hello-interval=10s port-type=auto port-type-used=wireless
2 D interface=router_B mesh=mesh1 path-cost=105 hello-interval=10s port-type=auto port-type-used=WDS
3 D interface=router_D mesh=mesh1 path-cost=76 hello-interval=10s port-type=auto port-type-used=WDS
```

The FDB (Forwarding Database) at the moment contains information only about local MAC addresses, non-mesh nodes reachable through a local interface, and direct mesh neighbors:

```text
[admin@A] /interface/mesh/fdb/print
Flags: A - active, R - root
MESH TYPE MAC-ADDRESS ON-INTERFACE LIFETIME AGE
A mesh1 local 00:0C:42:00:00:AA 3m17s
A mesh1 neighbor 00:0C:42:00:00:BB router_B 1m2s
A mesh1 neighbor 00:0C:42:00:00:DD router_D 3m16s
A mesh1 direct 00:0C:42:0C:7A:2B wlan2 2m56s
A mesh1 local 00:0C:42:0C:B5:A4 2m56s

[admin@A] /interface/mesh/fdb/print detail
Flags: A - active, R - root
A mac-address=00:0C:42:00:00:AA type=local age=3m21s mesh=mesh1 metric=0 seqnum=4294967196
A mac-address=00:0C:42:00:00:BB type=neighbor on-interface=router_B age=1m6s mesh=mesh1 metric=132 seqnum=4294967196
A mac-address=00:0C:42:00:00:DD type=neighbor on-interface=router_D age=3m20s mesh=mesh1 metric=79 seqnum=4294967196
A mac-address=00:0C:42:0C:7A:2B type=direct on-interface=wlan2 age=3m mesh=mesh1 metric=10 seqnum=0
A mac-address=00:0C:42:0C:B5:A4 type=local age=3m mesh=mesh1 metric=0 seqnum=0
```

A MAC ping to router C:

```text
[admin@A] > /ping 00:0C:42:00:00:CC
00:0C:42:00:00:CC 64 byte ping time=108 ms
00:0C:42:00:00:CC 64 byte ping time=51 ms
00:0C:42:00:00:CC 64 byte ping time=39 ms
00:0C:42:00:00:CC 64 byte ping time=43 ms
4 packets transmitted, 4 packets received, 0% packet loss
round-trip min/avg/max = 39/60.2/108 ms
```

Router A had to discover a path to Router C first, hence the slightly larger time for the first ping. Now the FDB also contains an entry for 00:0C:42:00:00:CC, with type "mesh".

ARP and an IP ping work as well:

```text
[admin@A] > /ping 10.4.0.3
10.4.0.3 64 byte ping: ttl=64 time=163 ms
10.4.0.3 64 byte ping: ttl=64 time=46 ms
10.4.0.3 64 byte ping: ttl=64 time=48 ms
3 packets transmitted, 3 packets received, 0% packet loss
round-trip min/avg/max = 46/85.6/163 ms
```

### Mesh traceroute

The mesh traceroute command shows which path the mesh uses to a MAC address.

For example, for this network:

```text
[admin@1] /interface/mesh/fdb/print
Flags: A - active, R - root
MESH TYPE MAC-ADDRESS ON-INTERFACE LIFETIME AGE
A mesh1 local 00:0C:42:00:00:01 7m1s
A mesh1 mesh 00:0C:42:00:00:02 wds4 17s 4s
A mesh1 mesh 00:0C:42:00:00:12 wds4 4m58s 1s
A mesh1 mesh 00:0C:42:00:00:13 wds4 19s 2s
A mesh1 neighbor 00:0C:42:00:00:16 wds4 7m1s
A mesh1 mesh 00:0C:42:00:00:24 wds4 18s 3s
```

Traceroute to 00:0C:42:00:00:12 shows:

```text
[admin@1] /interface/mesh/traceroute mesh1 00:0C:42:00:00:12
ADDRESS TIME STATUS
00:0C:42:00:00:16 1ms ttl-exceeded
00:0C:42:00:00:02 2ms ttl-exceeded
00:0C:42:00:00:24 4ms ttl-exceeded
00:0C:42:00:00:13 6ms ttl-exceeded
00:0C:42:00:00:12 6ms success
```

## Protocol description

### Reactive mode

Router A wants to discover a path to C:

![Router A floods a PREQ message through the mesh to find a path to Router C](./img/hwmpplus-mesh-02.webp)  

Router C sends a unicast response to A:

![Router C sends a unicast PREP message back to Router A through Router B](./img/hwmpplus-mesh-03.webp)

In reactive mode, HWMP+ is very much like AODV (Ad-hoc On-demand Distance Vector). All paths are discovered on-demand, by flooding Path Request (PREQ) messages in the network. The destination node or some router that has a path to the destination will reply with a Path Response (PREP). If the destination address belongs to a client, the AP the client is connected to serves as its proxy: it replies to PREQs on behalf of the client.

This mode is best suited for mobile networks, and/or when most of the communication happens between intra-mesh nodes.

### Proactive mode

The root announces itself by flooding RANN:

![The portal floods a RANN message to all mesh routers](./img/hwmpplus-mesh-04.webp)  

Internal nodes respond with PREGs:

![The internal mesh routers send PREG messages back to the portal](./img/hwmpplus-mesh-05.webp)  

In proactive mode, there are some routers configured as portals. A portal is a router with interfaces to another network: an entry and exit point of the mesh network.

The portals will announce their presence by flooding the Root Announcement (RANN) message in the network. Internal nodes will reply with a Path Registration (PREG) message. The result of this process will be routing trees with roots in the portal.

Routes to portals will serve as a kind of default route. If an internal router does not know the path to a particular destination, it will forward all data to its closest portal. The portal will then discover the path on behalf of the router if needed. The data afterward will flow through the portal. This may lead to sub-optimal routing unless the data is addressed to the portal itself or some external network the portals have interfaces to.

A proactive mode is best suited when most of the traffic goes between internal mesh nodes and a few portal nodes.

### Topology change detection

Data flow path:

![Data flowing along a path of four mesh routers](./img/hwmpplus-mesh-06.webp)

After the link disappears, an error is propagated upstream:

![A broken link on the data path and a PERR message sent upstream to the data source](./img/hwmpplus-mesh-07.webp)  

HWMP+ uses a Path Error (PERR) message to notify that a link has disappeared. The message is propagated to all upstream nodes up to the data source. The source on PERR reception restarts the path discovery process.

## FAQ

**Q. How is this better than RSTP?**

A. It gives you optimal routing. RSTP is only for loop prevention.

**Q. How the route selection is done?**

A. The route with the best metric is always selected after the discovery process. There is also a configuration option to periodically reoptimize already known routes.

Route metric is calculated as the sum of individual link metrics.

Link metric is calculated in the same way as for (R)STP protocols:

- For Ethernet links the metric is configured statically (same as for OSPF, for example).
- For WDS links the metric is updated dynamically depending on actual link bandwidth, which in turn is influenced by wireless signal strength, and the selected data transfer rate.

The protocol does not take into account how much of the link bandwidth is in use.

**Q. How is this better than OSPF/RIP/layer-3 routing in general?**

A. WDS networks usually are bridged, not routed. The ability to self-configure is important for mesh networks, and routing generally requires much more configuration than bridging. Of course, you can always run any L3 routing protocol over a bridged network, but for mesh networks that usually makes little sense.

:::warning
Since optimized layer-2 multicast forwarding is not included in the mesh protocol, it is better to avoid forwarding any multicast traffic (including OSPF) over meshed networks. If you need OSPF, then you have to configure [OSPF NBMA](./docs/user-guides/routing-and-networking-protocols/unicast/ospf/neighbour-relationship/#discovery-on-nbma-subnets) neighbors that use unicast mode instead.
:::

**Q. What about performance/CPU requirements?**

A. The protocol itself, when properly configured, will take much fewer resources than OSPF (for example) would. Data forwarding performance on an individual router should be close to that of bridging.

**Q. How does it work together with existing mesh setups that are using RSTP?**

A. The internal structure of an RSTP network is transparent to the mesh protocol (because mesh hello packets are forwarded inside the RSTP network). The mesh will see the path between two entry points in the RSTP network as a single segment. On the other hand, a mesh network is not transparent to the RSTP, since RSTP hello packets are not forwarded inside the mesh network.

:::warning
Routing loops are possible if a mesh network is attached to an RSTP network in two or more points!
:::

A WDS link between two access points needs the same configuration on both ends (either as ports in a mesh on both ends or as ports in a bridge interface on both ends).

You can also put a bridge interface as a mesh port (to be able to use a bridge firewall, for example).

**Q. Can I have multiple entry/exit points to the network?**

A. If the entry/exit points are configured as portals (proactive mode), each router inside the mesh network will select its closest portal and forward all data to it. The portal will then discover a path on behalf of the router if needed.

**Q. How to control or filter mesh traffic?**

A. Use a bridge firewall. Create a bridge interface, put the WDS interfaces and/or Ethernets in that bridge, and put that bridge in a mesh interface. Then configure bridge firewall rules.

To match the MAC protocol used for mesh traffic encapsulation, use MAC protocol number 0x9AAA, and to match mesh routing traffic, use MAC protocol number 0x9AAB. Example:

```ros
/interface/bridge/settings/set use-ip-firewall=yes 
/interface/bridge/filter/add chain=input action=log mac-protocol=0x9aaa 
/interface/bridge/filter/add chain=input action=log mac-protocol=0x9aab
```

:::warning
Mixed mesh/bridge setups can fail (for example, *Problematic example 1* with a bridge instead of a switch). The recommended fail-safe way that will always work is to create a separate bridge interface for each of the physical interfaces; then add all these bridge interfaces as mesh ports.
:::

## Advanced topics

Layer 2 bridging and routing setups are easy to get wrong and harder to debug than layer 3 routing. These setups cause problems; avoid them.

### Problematic example 1: Ethernet switch inside a mesh

*Router A is outside the mesh; all the rest of the routers are inside. For routers B, C, D, all interfaces are added as mesh ports*:
![Router A outside the mesh connected through an Ethernet switch to Routers B and D, which are in the mesh with Router C](./img/hwmpplus-mesh-08.webp)

Router A will not be able to communicate reliably with router C. The problem manifests itself when D is the designated router for Ethernet; if B takes this role, everything is OK. The main cause of the problem is MAC address learning on the Ethernet switch.

Consider what happens when router A wants to send something to C. Router A either knows the path or floods the data to all interfaces. Either way, data arrives at the switch. The switch, not knowing anything about the destination's MAC address, forwards the data to both B and D.

What happens now:

1. B receives the packet on a mesh interface. Since the MAC address is not local to B and B knows that he is not the designated router for the Ethernet network, he ignores the packet.
2. D receives the packet on a mesh interface. Since the MAC address is not local to D and D is the designated router for the Ethernet network, he initiates the path discovery process to C.

After path discovery is completed, D has information that C is reachable over B. Now D encapsulates the packet and forwards it back to the Ethernet network. The encapsulated packet is forwarded by the switch, received and forwarded by B, and received by C. So far everything is good.

Now C is likely to respond to the packet. Since B already knows where A is, he will decapsulate and forward the reply packet. But now the switch will learn that the MAC address of C is reachable through B! That means, next time when something arrives from A addressed to C, the switch will forward data *only* to B (and B, of course, will silently ignore the packet)!

In contrast, if B took up the role of a designated router, everything would be OK, because traffic would not have to go through the Ethernet switch twice.

***Troubleshooting***: either avoid such a setup or disable MAC address learning on the switch. Many switches cannot do this.

There is no problem if either:

- Router A supports and is configured to use HWMP+.
- Or the Ethernet switch is replaced with a router that supports HWMP+ and has Ethernet interfaces added as mesh ports.

### Problematic example 2: wireless modes

*Consider this (invalid) setup example*...*Routers A and B are inside the mesh, router C is outside. For routers A and B all interfaces are added as mesh ports:*

![Router A and Router B in the mesh over WDS, and Router B wlan2 in station mode connected to Router C wlan1 in AP mode](./img/hwmpplus-mesh-09.webp)

It is not possible to bridge wlan1 and wlan2 on router B now. For WDS communications four address frames are used. This is because for wireless multihop forwarding you need to know the addresses of the intermediate hops, as well as the original sender and final receiver. In contrast, non-WDS 802.11 communication includes only three MAC addresses in a frame. That's why it's not possible to do multi-hop forwarding in station mode.

***Troubleshooting*** depends on what you want to achieve:

1. If you want router C to act as a repeater either for wireless or Ethernet traffic, configure the WDS link between router B and router C, and run mesh routing protocol on all nodes.
2. In other cases, configure wlan2 on router B in AP mode and WLAN on router C in station mode.
