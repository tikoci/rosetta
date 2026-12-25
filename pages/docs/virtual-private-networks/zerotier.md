# ZeroTier

> Join a RouterOS router to a ZeroTier network: install the zerotier package, turn on the ZeroTier instance, join a network by its ID, let the members through the firewall, check the connection and read the interface...

# ZeroTier

**Package:** `zerotier`

[ZeroTier](https://docs.zerotier.com/) is a network virtualization engine. It creates a virtual Ethernet network, similar to VXLAN, on top of an encrypted peer-to-peer network, and connects devices in local and wide area networks, also when they are behind NAT. Each network has a controller that decides which devices may join and gives them their addresses and routes.

On RouterOS, ZeroTier is the `zerotier` extra package. It exists for the ARM and ARM64 architectures: `/system/resource/print` shows `architecture-name: arm` or `arm64`.

## Use cases

- Host a game server at home (suited to LAN-only games) or create a LAN party with friends.
- Reach devices in a LAN behind NAT directly.
- Reach LAN devices with SSH without opening a port to the internet.
- Use your local Pi-hole from anywhere over the internet.

:::info
Device mode can turn ZeroTier off. Before you configure ZeroTier, check that `zerotier` is allowed in `/system/device-mode`, as described in [Device mode](./docs/system-information-and-utilities/device-mode/).
:::

## Video tutorial

- [ZeroTier](https://youtu.be/60uIlyF8Z5s)

## Join a ZeroTier network

![A RouterOS router and a mobile phone connect over the internet with UDP hole punching; both reach the ZeroTier planet servers](./img/zerotier-01.webp)

ZeroTier needs no configuration files and no addresses of the other nodes: devices find each other through ZeroTier's root servers on the internet. This example joins a RouterOS router to a network and connects a mobile phone with the ZeroTier app to the same network.

### Create the network

Create the network in [ZeroTier Central](https://my.zerotier.com/): register, select **Create A Network** and note the network ID.

![ZeroTier Central network list with the Create A Network button and the network ID 1d71939404912b40](./img/zerotier-02.webp)

A RouterOS router can also host the network itself, without ZeroTier Central: see [Self-hosted ZeroTier controller on a hAP ax³](./docs/virtual-private-networks/zerotier-controller/). The commands on this page are the same for both kinds of network. The examples use the network ID `e47058aa3e17bf41`: replace it with the ID of your network.

### Install the package

[Download](https://mikrotik.com/download) the `zerotier` package for your router's architecture. It is in the **Extra packages** archive. Upload the package to the router and reboot. To install the package from the package list instead, see [Packages](./docs/getting-started/installation-and-upgrade/packages/).

### Join the router

Turn on the default ZeroTier instance, `zt1`:

```ros
/zerotier/enable zt1
/zerotier/print
```

```text
Flags: R - ONLINE
Columns: NAME, PORT
#   NAME  PORT
;;; ZeroTier Central controller - https://my.zerotier.com/
0 R zt1   9993
```

The `R` (online) flag shows that the router reaches ZeroTier's root servers.

Add a ZeroTier interface with the network ID:

```ros
/zerotier/interface/add network=e47058aa3e17bf41 instance=zt1
```

The interface is named `zerotier1`. Its status is `REQUESTING_CONFIGURATION` while the router looks for the network's controller, and `ACCESS_DENIED` until the controller authorizes the router.

### Authorize the members

If **Access Control** is set to **Private** in ZeroTier Central, authorize each node before it becomes a member:

![ZeroTier Central member list with the Auth? check boxes of two members marked](./img/zerotier-03.webp)

On a network that a RouterOS router hosts, authorize the members in `/zerotier/controller/member`, as described in [Self-hosted ZeroTier controller on a hAP ax³](./docs/virtual-private-networks/zerotier-controller/).

Install the ZeroTier app on your smartphone or computer and join the same network, as described in the ZeroTier documentation. Authorize it in the same way.

### Check the connection

When the router is authorized, the interface has the `R` (running) flag, the status `OK` and the name of the network:

```ros
[admin@MikroTik] > /zerotier/interface/print
Flags: R - RUNNING
Columns: NAME, MAC-ADDRESS, NETWORK, NETWORK-NAME, STATUS
#   NAME       MAC-ADDRESS        NETWORK           NETWORK-NAME  STATUS
0 R zerotier1  42:5B:F3:0A:00:CA  e47058aa3e17bf41  my-network    OK
```

The router gets its address in the network from the controller:

```ros
[admin@MikroTik] > /ip/address/print where interface~"zero"
Flags: D - DYNAMIC
Columns: ADDRESS, NETWORK, INTERFACE, VRF
#   ADDRESS             NETWORK        INTERFACE  VRF
0 D 192.168.192.186/24  192.168.192.0  zerotier1  main
```

Ping another member of the network, for example the phone:

```ros
[admin@MikroTik] > /ping 192.168.192.252 count=3
  SEQ HOST                                     SIZE TTL TIME       STATUS
    0 192.168.192.252                            56  64 19ms62us
    1 192.168.192.252                            56  64 5ms815us
    2 192.168.192.252                            56  64 6ms217us
    sent=3 received=3 packet-loss=0% min-rtt=5ms815us avg-rtt=10ms364us
   max-rtt=19ms62us
```

:::tip
To reach other subnets, such as the LAN behind a router, through the network, add routes to them in the network settings of [ZeroTier Central](https://my.zerotier.com/).
:::

### Let the members reach the router

The default firewall drops traffic to the router from interfaces that are not in the `LAN` interface list, and the ZeroTier interface is not in it. Ping works, because the default firewall accepts ICMP, but other traffic, such as WebFig, does not. Allow connections from the ZeroTier interface to the router (`input` chain) and, optionally, to your other LAN interfaces (`forward` chain). The rules below are placed before the rules of the default firewall that they refer to by comment. On a router with other firewall rules, put them before the rules that drop input and forwarded traffic:

```ros
/ip/firewall/filter/add chain=input action=accept \
    in-interface=zerotier1 comment="ZeroTier" \
    place-before=[find comment="defconf: drop all not coming from LAN"]
/ip/firewall/filter/add chain=forward action=accept \
    in-interface=zerotier1 comment="ZeroTier" \
    place-before=[find comment="defconf: drop all from WAN not DSTNATed"]
```

The rules accept all traffic from every authorized member of the network. Without the first rule, an HTTP request from another member to the router's ZeroTier address ends with `failure: timeout connecting`. With the rule, the request succeeds and the rule's counter grows:

```ros
[admin@MikroTik] > /ip/firewall/filter/print stats where comment="ZeroTier"
Columns: CHAIN, ACTION, BYTES, PACKETS
# CHAIN    ACTION  BYTES  PACKETS
;;; ZeroTier
6 input    accept     60        1
;;; ZeroTier
7 forward  accept      0        0
```

## Interface status

`/zerotier/interface/print` shows the state of each network in the `STATUS` column:

- `REQUESTING_CONFIGURATION` - the router looks for the network's controller. A router that has no internet access, or cannot reach ZeroTier's root servers, stays in this state.
- `ACCESS_DENIED` - the controller has the router's request, but has not authorized the router, or has removed its authorization.
- `NOT_FOUND` - the controller has no network with this ID. Check the network ID.
- `OK` - the router is a member of the network.

An interface with a network ID that the controller does not have:

```ros
[admin@MikroTik] > /zerotier/interface/print
Flags: R - RUNNING
Columns: NAME, MAC-ADDRESS, NETWORK, NETWORK-NAME, STATUS
#   NAME       MAC-ADDRESS        NETWORK           NETWORK-NAME  STATUS
0 R zerotier1  42:5B:F3:0A:00:CA  e47058aa3e17bf41  my-network    OK
1   zerotier2  02:E4:E4:0A:00:CA  e47058aa3e000001                NOT_FOUND
```

`/zerotier/peer/print` lists the ZeroTier nodes that the router knows. ZeroTier's root servers have the role `PLANET`, and other nodes, such as the controller of a network the router joined, the role `LEAF`. The output below comes from a router whose network is hosted on another RouterOS router: the addresses and the number of peers in your list differ:

```ros
[admin@MikroTik] > /zerotier/peer/print
Columns: INSTANCE, ZT-ADDRESS, LATENCY, ROLE
# INSTANCE  ZT-ADDRESS  LATENCY  ROLE
0 zt1       778cde7190  138ms    PLANET
1 zt1       cafe04eba9  29ms     PLANET
2 zt1       cafe80ed74  161ms    PLANET
3 zt1       cafefd6717  250ms    PLANET
4 zt1       e47058aa3e  15ms     LEAF
```

In a wider terminal, the list also has the `PATH` column: the path to each peer, with its flags (for example `active,preferred`), the IP address and UDP port of the peer (for example `50.7.73.34/9993`) and the time since a packet was received from and sent to the peer (for example `recvd:4s526ms,sent:9s766ms`).

## Network requirements

The router sends ZeroTier traffic over UDP: from the instance's `port` (9993 by default) and from other high-numbered UDP ports. According to [ZeroTier's documentation](https://docs.zerotier.com/), a ZeroTier node listens on three UDP ports:

- 9993, the default.
- A random, high-numbered port derived from the node's ZeroTier address.
- A random, high-numbered port for UPnP or NAT-PMP mappings.

Your peers can therefore listen on any port. To talk to them directly, the router must be able to send to them on any port.

ZeroTier gives these recommendations for local networks and internet gateways. They match most typical networks with ordinary gateways and access points:

- Do not restrict outbound UDP traffic.
- Support UPnP or NAT-PMP in your network. They can improve performance a lot, because the ZeroTier nodes can map external ports and avoid NAT traversal.
- Use IPv6 where both ends of a direct link support it: it can improve the reliability of direct connections a lot. Use it without NAT (IPv6 does not need NAT, and NAT adds complexity) and with a stateful firewall that permits bidirectional UDP conversations.
- Do not use "symmetric" NAT. Use "full cone" or "port restricted cone" NAT. Symmetric NAT is very hostile to peer-to-peer traffic and degrades VoIP, video chat, games, WebRTC and many other protocols as well as ZeroTier.
- Have no more than one layer of NAT between the ZeroTier nodes and the internet. More layers make connections unstable, because the states and behaviours of the different levels interact. Do not use double NAT.
- Set the port mapping or connection timeout of NAT devices to 60 seconds or more.
- Place no more than 16,000 devices behind each external IP address of a NAT device, so that each device can map enough ports.
- Let switches and wireless access points pass direct local traffic between local devices. Turn off "local isolation" features. If a switch allows finer control, allow local UDP traffic to and from port 9993.

## Self-hosted controller

A RouterOS router can host a ZeroTier network itself: the controller of the `zerotier` package admits the members and gives them their addresses and routes, without ZeroTier Central. The members still reach the controller through ZeroTier's root servers, so they need internet access. For a configuration example, see [Self-hosted ZeroTier controller on a hAP ax³](./docs/virtual-private-networks/zerotier-controller/).

## Related pages

- CLI reference: [`/zerotier`](./docs/cli-reference/zerotier/), [`/zerotier/interface`](./docs/cli-reference/zerotier/interface/), [`/zerotier/peer`](./docs/cli-reference/zerotier/peer/).
