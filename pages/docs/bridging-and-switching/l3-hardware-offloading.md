# L3 Hardware Offloading

> L3 hardware offloading (L3HW) routes packets at wire speed in the switch chip of Marvell Prestera devices. This page covers enabling it per switch, port and VLAN, route suppression, FastTrack and VRF offloading,...

# L3 Hardware Offloading

**Layer 3 hardware offloading** (**L3HW**, also known as IP switching or hardware routing) offloads some router features to the switch chip. Routing then reaches wire speed, which is not possible with the CPU.

## Switch configuration

To enable Layer 3 hardware offloading, set [`l3-hw-offloading=yes`](./docs/cli-reference/interface/ethernet/switch/#l3-hw-offloading) on the switch:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
```

### Switch port configuration

Layer 3 hardware offloading can also be set for each physical switch port with the [`l3-hw-offloading`](./docs/cli-reference/interface/ethernet/switch/port/#l3-hw-offloading) port property (default `yes`). For example:

```ros
/interface/ethernet/switch/port/set sfp-sfpplus1 l3-hw-offloading=yes
```

The switch setting and the port setting work differently:

- `l3-hw-offloading=no` on the switch disables offloading completely: the CPU routes all packets.
- `l3-hw-offloading=no` on a switch port disables hardware routing only from and to this port. The port can still take part in FastTrack connection offloading.

To enable full hardware routing, enable L3HW on all switch ports:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
/interface/ethernet/switch/port/set [find] l3-hw-offloading=yes
```

To send all packets through the CPU first and offload only the FastTrack connections, disable L3HW on all ports, but keep it enabled on the switch chip itself:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
/interface/ethernet/switch/port/set [find] l3-hw-offloading=no
```

:::info
**The hardware routes packets when both the ingress and the egress port have `l3-hw-offloading=yes`.**

If both the ingress and the egress port have `l3-hw-offloading=no`, packets go through the CPU and firewall, and only the FastTrack connections are offloaded.

To send packets through the CPU and firewall, setting `l3-hw-offloading=no` on the egress port alone is enough. However, `l3-hw-offloading=no` on the ingress port alone can cause unpredictable behavior: for example, the hardware can still route the packets, and they bypass the CPU and firewall completely.
:::

The next example enables hardware routing on all ports except the upstream port (sfp-sfpplus16). Packets to and from sfp-sfpplus16 go to the CPU, so the firewall and NAT process them.

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
/interface/ethernet/switch/port/set [find] l3-hw-offloading=yes
/interface/ethernet/switch/port/set sfp-sfpplus16 l3-hw-offloading=no
```

:::warning
A change of the `l3-hw-offloading` setting might not affect existing connections.
:::

### L3HW settings

Use the [`/interface/ethernet/switch/l3hw-settings`](./docs/cli-reference/interface/ethernet/switch/l3hw-settings/) menu to adjust L3HW to the needs of your setup.

The `fasttrack-hw` setting controls whether FastTrack connections are programmed into the switch chip. With `fasttrack-hw=no`, the connections keep the "F" flag and stay FastTracked in software, so they still bypass the firewall, but they do not occupy the hardware connection and NAT tables, and that memory is left for [switch rules](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl). The read-only `hw-supports-fasttrack` shows whether the switch chip supports FastTrack offloading at all.

### Interface lists

Interface lists cannot control `l3-hw-offloading` directly: an interface list can contain virtual interfaces (such as VLANs), while `l3-hw-offloading` applies to physical switch ports only. To disable hardware routing for individual VLAN interfaces on a port, use the per-VLAN `l3-hw-offloading` setting in the `/interface/vlan` menu (see [Per-VLAN offloading](./docs/bridging-and-switching/l3-hardware-offloading/#per-vlan-offloading)).

However, an interface list can select the ports. The following example enables hardware routing on the LAN ports (members of the "LAN" interface list) and disables it on the WAN ports:

```ros
:foreach i in=[/interface/list/member/find where list=LAN] do={
    /interface/ethernet/switch/port/set \
        [/interface/list/member/get $i interface] l3-hw-offloading=yes
}

:foreach i in=[/interface/list/member/find where list=WAN] do={
    /interface/ethernet/switch/port/set \
        [/interface/list/member/get $i interface] l3-hw-offloading=no
}
```

Interface lists do not control hardware routing directly, so **changes to the interface list do not change L3HW automatically**. For example, adding a switch port to the "LAN" interface list does not enable `l3-hw-offloading` on it. Run the script again to apply the changes.

### MTU

The hardware supports up to 8 MTU profiles, so interfaces can use up to 8 different MTU values: the default 1500 and seven custom values.

:::tip
Disable `l3-hw-offloading` while you change the MTU and L2MTU values of the interfaces.
:::

Change the MTU of three ports:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=no
/interface/set sfp-sfpplus1 mtu=9000 l2mtu=9022
/interface/set sfp-sfpplus2 mtu=9000 l2mtu=9022
/interface/set sfp-sfpplus3 mtu=10000 l2mtu=10022
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
```

### Layer 2 dependency

Layer 3 hardware processing works on top of Layer 2 hardware processing, so L3HW offloading requires L2HW offloading on the underlying interfaces. L2HW offloading is enabled by default, with some exceptions. For example, MikroTik devices with a Marvell Prestera switch chip support only one hardware bridge. If there are several bridges, the CPU processes the others, and L3HW does not apply to them.

Switch rules are another example. If a rule redirects traffic to the CPU for software processing, hardware routing (L3HW) does not take place.

A switch rule that disables hardware processing on a specific port:

```ros
/interface/ethernet/switch/rule/add switch=switch1 ports=ether1 \
    redirect-to-cpu=yes
```

:::tip
Turn off L3HW offloading while you change the Layer 2 configuration.
:::

To keep Layer 3 in sync with Layer 2 in both software and hardware, disable L3HW while you configure Layer 2 features. This applies to:

- Adding, removing, enabling or disabling bridges.
- Adding switch ports to the bridge or removing them.
- Bonding switch ports or removing bonds.
- Changing VLAN settings.
- Changing the MTU or L2MTU of switch ports.
- Changing Ethernet (MAC) addresses.

In short, disable `l3-hw-offloading` while you make changes under `/interface/bridge/` and `/interface/vlan/`. A template for Layer 2 changes:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=no

/interface/bridge
# put bridge configuration changes here

/interface/vlan
# define/change VLAN interfaces
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
```

### MAC Telnet

MAC Telnet has a limitation when L3HW offloading is enabled on **98DX8xxx**, **98DX4xxx** or **98DX325x** switch chips: MAC Telnet packets are dropped and do not reach the CPU, so access to the device fails.

To use MAC Telnet together with L3HW, create a switch rule that sends these packets to the CPU.

For example, for MAC Telnet access on sfp-sfpplus1 and sfp-sfpplus2, add this switch rule. Select more interfaces with the `ports` setting if needed.

```ros
/interface/ethernet/switch/rule
add dst-port=20561 ports=sfp-sfpplus1,sfp-sfpplus2 protocol=udp \
    redirect-to-cpu=yes switch=switch1
```

### Inter-VLAN routing

L3HW depends on L2HW, and L2HW does the VLAN processing, so inter-VLAN *hardware* routing usually requires a hardware bridge underneath. Even if a VLAN has only one tagged port member, the port must be a bridge member, and the VLAN interface must be created on the bridge.

Devices with Marvell 98DX7xxx series switch chips are an exception: they also support hardware routing between VLAN interfaces created directly on Ethernet switch ports, without a bridge:

`/interface/vlan/add interface=ether2 name=vlan20 vlan-id=20`

On all other L3HW devices, do not create a VLAN interface directly on a switch port: such an interface is not offloaded, and the CPU routes its traffic. Create the VLAN interface on the bridge instead. The VLAN configuration is then offloaded to the hardware, and with L3HW enabled, the hardware routes the traffic between VLANs.

A VLAN configuration example:

```ros
/interface/ethernet/switch/set 0 l3-hw-offloading=no
/interface/bridge/port/add bridge=bridge interface=ether2
/interface/bridge/vlan/add bridge=bridge tagged=bridge,ether2 \
    vlan-ids=20
/interface/vlan/add interface=bridge name=vlan20 vlan-id=20
/ip/address/add address=192.0.2.1/24 interface=vlan20
/interface/bridge/set bridge vlan-filtering=yes
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
```

:::info
For inter-VLAN routing, the bridge interface must be a tagged member of every routable `/interface/bridge/vlan/` entry.
:::

### Per-VLAN offloading

L3HW offloading can be set for each VLAN interface with the [`l3-hw-offloading`](./docs/cli-reference/interface/vlan/#l3-hw-offloading) setting in the `/interface/vlan` menu. It controls which VLANs (and their routes) the switch chip offloads and which the CPU processes, without disabling L3HW on a switch port.

A VLAN interface is offloaded (gets the H flag) only when all of these conditions are met:

- The VLAN interface has `l3-hw-offloading=yes`.
- The VLAN interface is created on a hardware-offloaded bridge with VLAN filtering, or, on 98DX7xxx switches, directly on an Ethernet switch port.
- All involved switch ports have `l3-hw-offloading=yes`: all member ports of the VLAN for a bridge VLAN, or the parent port for a VLAN interface created directly on a switch port.

For inter-VLAN routing, both the ingress and the egress VLAN must be offloaded; otherwise, packets are sent to the CPU.

:::info
If a switch port carries several VLANs with different L3HW settings, keep `l3-hw-offloading=yes` on the port.
:::

### L3HW MAC address range limitation (DX2000/DX3000 series only)

Marvell Prestera DX2000 and DX3000 switch chips have a hardware limitation: only the last (least significant) octet of the MAC address can be set per interface. The other five (most significant) octets are set globally, so they must be the same on all interfaces (switch ports, bridge, VLANs). The MAC addresses must have the format "**XX:XX:XX:XX:XX:??**", where:

- The "**XX:XX:XX:XX:XX**" part is common to all interfaces.
- "**??**" is the variable part.

**This requirement applies only to Layer 3 (routing).** Layer 2 (bridging) does not use the Ethernet addresses of the switch. It also does not apply to bridge ports, because they use the MAC address of the bridge.

The five common octets are required on:

- Standalone switch ports (not bridge members) with hardware routing enabled (`l3-hw-offloading=yes`).
- The bridge itself.
- VLAN interfaces (they use the MAC address of the bridge by default).

## Route configuration

### Suppressing HW offload

By default, all routes are candidates for hardware offloading. To choose which traffic to offload, set **`suppress-hw-offload`** on each route.

For example, if most of the traffic goes to the network of the servers, enable offloading only for that destination. Before the change, all static routes have the H flag:

```ros
[admin@MikroTik] > /ip/route/print where static
Flags: A - ACTIVE; s - STATIC; H - HW-OFFLOADED
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
#     DST-ADDRESS      GATEWAY         ROUTING-TABLE  DISTANCE
1 AsH 192.168.3.0/24   192.168.99.254  main                  1
2 AsH 198.51.100.0/24  192.168.99.254  main                  1
3 AsH 203.0.113.0/24   192.168.99.254  main                  1
```

Suppress hardware offloading of all other static routes:

```ros
/ip/route/set [find where static && dst-address!="192.168.3.0/24"] \
    suppress-hw-offload=yes
```

Now only the route to 192.168.3.0/24 has the H flag, so it is the only route that can be selected for hardware offloading:

```ros
[admin@MikroTik] > /ip/route/print where static
Flags: A - ACTIVE; s - STATIC; H - HW-OFFLOADED
Columns: DST-ADDRESS, GATEWAY, ROUTING-TABLE, DISTANCE
#     DST-ADDRESS      GATEWAY         ROUTING-TABLE  DISTANCE
1 AsH 192.168.3.0/24   192.168.99.254  main                  1
2 As  198.51.100.0/24  192.168.99.254  main                  1
3 As  203.0.113.0/24   192.168.99.254  main                  1
```

:::danger
The H flag does not mean that the route is actually offloaded to the hardware; it only means that the route can be selected for hardware offloading.
:::

### Routing filters

For dynamic routing protocols such as OSPF and BGP, suppress hardware offloading with [routing filters](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/). For example, to suppress hardware offloading of all routes of an OSPF instance, use the "**`suppress-hw-offload yes`**" property:

```ros
/routing/ospf/instance
set [find name=instance1] in-filter-chain=ospf-input
/routing/filter/rule
add chain="ospf-input" rule="set suppress-hw-offload yes; accept"
```

### Offloading FastTrack connections

Firewall filter rules have the **`hw-offload`** option for FastTrack, which selects the connections to offload. The hardware memory for FastTrack connections is very limited, so choose which type of connections to offload to get near wire-speed traffic for them. The next example offloads only TCP connections, while the CPU routes UDP packets, and they do not occupy hardware memory:

```ros
/ip/firewall/filter
add action=fasttrack-connection chain=forward \
    connection-state=established,related hw-offload=yes protocol=tcp
add action=fasttrack-connection chain=forward \
    connection-state=established,related hw-offload=no
add action=accept chain=forward connection-state=established,related
```

### Stateless hardware firewall

Only the CPU can do connection tracking and stateful firewalling, but the hardware can do stateless firewalling with [switch rules (ACL)](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl). The next example blocks access to a MySQL server from ether1 in hardware, and redirects such packets from ether2 and ether3 to the CPU and firewall:

```ros
/interface/ethernet/switch/rule
add switch=switch1 dst-address=10.0.1.2/32 dst-port=3306 ports=ether1 \
    new-dst-ports=""
add switch=switch1 dst-address=10.0.1.2/32 dst-port=3306 \
    ports=ether2,ether3 redirect-to-cpu=yes
```

### Switch rules (ACL) vs. FastTrack HW offloading

Some firewall rules can be implemented both with [switch rules (ACL)](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl) and with the CPU [firewall filter](./docs/firewall-and-quality-of-service/firewall/filter/) plus FastTrack hardware offloading. Both give near wire-speed performance. Which one to use?

First, [not all devices support FastTrack hardware offloading](./docs/bridging-and-switching/l3-hardware-offloading/#l3hw-device-support), and without hardware offloading, the firewall filter uses only software routing, which is dramatically slower than hardware routing. Second, even where FastTrack hardware offloading is available, the rule of thumb is:

:::tip
Always use switch rules (ACL), if possible.
:::

Switch rules share the hardware memory with FastTrack connections. However, each FastTrack connection takes hardware resources, while a single switch rule can match many connections. For example, if a guest Wi-Fi network is connected to sfp-sfpplus1 VLAN 10 and must not reach your internal network, create a switch rule:

```ros
/interface/ethernet/switch/rule
add switch=switch1 ports=sfp-sfpplus1 vlan-id=10 \
    dst-address=10.0.0.0/8 new-dst-ports=""
```

The hardware drops the matched packets. This is much better than sending *all* guest packets to the CPU for firewall filtering.

Switch rules cannot match everything. For example, they cannot filter by connection state (accept established, drop others). That is where FastTrack hardware offloading helps: packets go to the CPU for firewall filtering by default, and the established FastTrack connections are offloaded. To send traffic to the CPU, you do not have to disable `l3-hw-offloading` on the whole switch or port.

:::info
To narrow down the traffic that goes to the CPU, define switch rules with `redirect-to-cpu=yes` instead of setting `l3-hw-offloading=no` on the switch port.
:::

### Hardware-offloaded VRF

Hardware-offloaded VRF is supported on [98DX8xxx, 98DX4xxx, 98DX325x, 98CX8410](./docs/bridging-and-switching/l3-hardware-offloading/#ccr2xxx-crs3xx-crs5xx-switch-98dx8xxx-and-98dx4xxx-series) and [98DX7xxx](./docs/bridging-and-switching/l3-hardware-offloading/#crs8xx-switch-98dx7xxx-series) switch chips. It is not supported on the [98DX3xxx and 98DX2xxx](./docs/bridging-and-switching/l3-hardware-offloading/#crs3xx-switch-98dx3xxx-and-98dx2xxx-series) series.

If routes are in a VRF and the egress interface is L3HW-capable, the switch chip routes the packet. Any L3HW-capable interface (Ethernet, bonding, bridge, VLAN) can be added to a VRF. Always add the master interface to the VRF, not an interface with the `S` (slave) flag, such as a bridge or bonding port. FastTrack and NAT offloading work only in the `main` routing table. VXLAN-VRF offload is supported on switches that run the [switch-marvell package](./docs/getting-started/installation-and-upgrade/packages/#extra-packages); on other switch chips, keep VXLAN underlays in `main` unless the device support matrix explicitly lists VXLAN-VRF support.

VRFs are configured under `/ip/vrf`. For more details, see the [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/) manual.

The 98DX8208, 98DX8212, 98DX8332, 98DX3257 and 98DX3255 switch chips support up to 512 VRF tables. All other supported switch chips support up to 1024.

#### VRF assignment with switch rules

L3HW can assign ingress traffic to a VRF with switch rules. The [`new-vrf`](./docs/cli-reference/interface/ethernet/switch/rule/#new-vrf) option in `/interface/ethernet/switch/rule` sends the matched packets to a specific VRF table.

On VRF-unaware switches (98DX3xxx and 98DX2xxx series), setting `new-vrf` to anything other than `main` results in `redirect-to-cpu=yes`.

For more about switch rules, see [Switch rules (ACL)](./docs/bridging-and-switching/marvell-prestera-switch-chip-features/#switch-rules-acl).

## Configuration examples

### Inter-VLAN routing with the upstream port behind firewall and NAT

This example gets near wire-speed inter-VLAN routing while the firewall and NAT keep working on the upstream port. FastTrack connections to the upstream port are offloaded to the hardware too, which brings their speed close to wire speed. The hardware routes all inter-VLAN traffic: it does not enter the CPU and firewall, so it does not occupy the hardware memory of FastTrack connections.

The example uses a **CRS317-1G-16S+** with this setup:

- sfp1-sfp4 - bridged ports, VLAN ID 20, untagged.
- sfp5-sfp8 - bridged ports, VLAN ID 30, untagged.
- sfp16 - the upstream port.
- ether1 - management port.

Set up interface lists for easier configuration:

```ros
/interface/list
add name=LAN
add name=WAN
add name=MGMT

/interface/list/member
add interface=sfp-sfpplus1 list=LAN
add interface=sfp-sfpplus2 list=LAN
add interface=sfp-sfpplus3 list=LAN
add interface=sfp-sfpplus4 list=LAN
add interface=sfp-sfpplus5 list=LAN
add interface=sfp-sfpplus6 list=LAN
add interface=sfp-sfpplus7 list=LAN
add interface=sfp-sfpplus8 list=LAN
add interface=sfp-sfpplus16 list=WAN
add interface=ether1 list=MGMT
```

Set up the bridge:

```ros
/interface/bridge
add name=bridge vlan-filtering=yes

/interface/bridge/port
add bridge=bridge interface=sfp-sfpplus1 pvid=20
add bridge=bridge interface=sfp-sfpplus2 pvid=20
add bridge=bridge interface=sfp-sfpplus3 pvid=20
add bridge=bridge interface=sfp-sfpplus4 pvid=20
add bridge=bridge interface=sfp-sfpplus5 pvid=30
add bridge=bridge interface=sfp-sfpplus6 pvid=30
add bridge=bridge interface=sfp-sfpplus7 pvid=30
add bridge=bridge interface=sfp-sfpplus8 pvid=30

/interface/bridge/vlan
add bridge=bridge tagged=bridge vlan-ids=20 \
    untagged=sfp-sfpplus1,sfp-sfpplus2,sfp-sfpplus3,sfp-sfpplus4
add bridge=bridge tagged=bridge vlan-ids=30 \
    untagged=sfp-sfpplus5,sfp-sfpplus6,sfp-sfpplus7,sfp-sfpplus8
```

Routing requires dedicated VLAN interfaces. For plain L2 VLAN bridging (without inter-VLAN routing), skip the next step. Create the VLAN interfaces for routing:

```ros
/interface/vlan
add interface=bridge name=vlan20 vlan-id=20
add interface=bridge name=vlan30 vlan-id=30

/ip/address
add address=192.168.20.17/24 interface=vlan20 network=192.168.20.0
add address=192.168.30.17/24 interface=vlan30 network=192.168.30.0
```

Configure the management and upstream ports, a basic firewall and NAT, and enable hardware offloading of FastTrack connections:

```ros
/ip/address
add address=192.168.88.1/24 interface=ether1
add address=10.0.0.17/24 interface=sfp-sfpplus16

/ip/route
add gateway=10.0.0.1

/ip/firewall/filter
add chain=input action=accept connection-state=established,related
add chain=input action=accept protocol=icmp
add chain=input action=drop in-interface-list=WAN \
    comment="drop access to the router from WAN"
add chain=forward action=fasttrack-connection \
    connection-state=established,related hw-offload=yes
add chain=forward action=accept connection-state=established,related
add chain=forward action=drop connection-state=invalid
add chain=forward action=drop connection-state=new \
    connection-nat-state=!dstnat in-interface-list=WAN \
    comment="drop new connections from WAN"
add chain=forward action=drop connection-state=new \
    out-interface-list=MGMT comment="drop access to the management port"

/ip/firewall/nat
add action=masquerade chain=srcnat out-interface-list=WAN
```

The last filter rule keeps the VLANs away from the network of the management port. The VLANs can still open connections to the router itself: add `input` rules if they must not.

At this point, the CPU still does all routing. Enable hardware routing on the switch chip:

```ros
# Enable full hardware routing on LAN ports
:foreach i in=[/interface/list/member/find where list=LAN] do={
    /interface/ethernet/switch/port/set \
        [/interface/list/member/get $i interface] l3-hw-offloading=yes
}

# Disable full hardware routing on WAN or Management ports
:foreach i in=[/interface/list/member/find \
        where list=WAN or list=MGMT] do={
    /interface/ethernet/switch/port/set \
        [/interface/list/member/get $i interface] l3-hw-offloading=no
}

# Activate Layer 3 Hardware Offloading on the switch chip
/interface/ethernet/switch/set 0 l3-hw-offloading=yes
```

Results:

- Within the same VLAN (for example, sfp1-sfp4), the hardware forwards traffic on Layer 2 *(L2HW)*.
- Between VLANs (for example, sfp1-sfp5), the hardware routes traffic on Layer 3 *(L3HW)*.
- The CPU and firewall process traffic from and to the WAN port first. Then FastTrack connections are offloaded to the hardware *(hardware-accelerated L4 stateful firewall)*. NAT applies to both CPU-processed and hardware-processed packets.
- The firewall drops new connections from the WAN port to the router and to the VLANs, and new connections from the VLANs to the network of the management port. It does not see the inter-VLAN traffic that the hardware routes.

## Typical misconfiguration

Typical mistakes in Layer 3 hardware offloading configurations:

### VLAN interface on a switch port or bond

```ros
/interface/vlan
add name=vlan10 vlan-id=10 interface=sfp-sfpplus1
add name=vlan20 vlan-id=20 interface=bond1
```

Because of the Layer 2 dependency, on most devices only VLAN interfaces created on a hardware-offloaded bridge with VLAN filtering can be offloaded. On 98DX7xxx switches, a VLAN interface created directly on an Ethernet switch port is also offloaded (see [Inter-VLAN routing](./docs/bridging-and-switching/l3-hardware-offloading/#inter-vlan-routing)). The correct configuration is:

```ros
/interface/bridge/port
add bridge=bridge1 interface=sfp-sfpplus1 \
    frame-types=admit-only-vlan-tagged
add bridge=bridge1 interface=bond1 frame-types=admit-only-vlan-tagged

/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,sfp-sfpplus1 vlan-ids=10
add bridge=bridge1 tagged=bridge1,bond1 vlan-ids=20

/interface/vlan
add name=vlan10 vlan-id=10 interface=bridge1
add name=vlan20 vlan-id=20 interface=bridge1
```

:::info
On devices that do not support offloading VLAN interfaces created directly on Ethernet or bonding interfaces (see [Inter-VLAN routing](./docs/bridging-and-switching/l3-hardware-offloading/#inter-vlan-routing)), such interfaces are not offloaded, and the CPU routes their traffic.
:::

### Not adding the bridge interface to /interface/bridge/vlan/

For inter-VLAN routing, the bridge interface itself must be a tagged member of the VLANs. In the next example, inter-VLAN routing works between VLAN 10 and 11, but packets are NOT routed to VLAN 20.

```ros
/interface/bridge/vlan
add bridge=bridge1 vlan-ids=10 tagged=bridge1,sfp-sfpplus1
add bridge=bridge1 vlan-ids=11 tagged=bridge1 \
    untagged=sfp-sfpplus2,sfp-sfpplus3
add bridge=bridge1 vlan-ids=20 tagged=sfp-sfpplus1 \
    untagged=sfp-sfpplus4,sfp-sfpplus5
```

This is not always a mistake: you might want the device to work as a plain L2 switch in some or all VLANs. Make sure that you set it up this way on purpose.

### Creating multiple bridges

The devices support only one hardware bridge. If several bridges are created, only one gets hardware offloading. For L2, the other bridges are forwarded in software; for L3HW, several bridges can lead to undefined behavior.

:::tip
Instead of creating several bridges, create one and separate the L2 networks with VLAN filtering.
:::

### Using ports that do not belong to the switch

Some devices have two switch chips, or a management port connected directly to the CPU. For example, the **CRS312-4C+8XG** has an **ether9** port connected to a separate switch chip. Adding this port to a bridge or using it in the L3HW setup leads to unexpected results. Use the management port only for management.

```ros
[admin@crs312] /interface/ethernet/switch> print
Columns: NAME, TYPE, L3-HW-OFFLOADING
# NAME     TYPE              L3-HW-OFFLOADING
0 switch1  Marvell-98DX8212  yes            
1 switch2  Atheros-8227      no   
           
[admin@crs312] /interface/ethernet/switch> port print
Columns: NAME, SWITCH, L3-HW-OFFLOADING, STORM-RATE
 # NAME         SWITCH   L3-HW-OFFLOADING  STORM-RATE
 0 ether9       switch2                             
 1 ether1       switch1  yes                      100
 2 ether2       switch1  yes                      100
 3 ether3       switch1  yes                      100
 4 ether4       switch1  yes                      100
 5 ether5       switch1  yes                      100
 6 ether6       switch1  yes                      100
 7 ether7       switch1  yes                      100
 8 ether8       switch1  yes                      100
 9 combo1       switch1  yes                      100
10 combo2       switch1  yes                      100
11 combo3       switch1  yes                      100
12 combo4       switch1  yes                      100
13 switch1-cpu  switch1                           100
14 switch2-cpu  switch2
```

### Relying on FastTrack HW offloading too much

FastTrack hardware offloading gives near wire-speed performance without extra configuration, so it is tempting to use it as the default solution. However, the number of hardware FastTrack connections is very limited, and the CPU handles the rest of the traffic. Use hardware routing as much as possible, reduce the CPU traffic to a minimum with switch rules, and then choose which FastTrack connections to offload with firewall filter rules.

### Trying to offload slow-path connections

Some configurations (for example, the bridge "**use-ip-firewall**" setting or bridge NAT and filter rules) and some features, such as the sniffer or Torch, disable RouterOS [FastPath](./docs/firewall-and-quality-of-service/packet-flow-in-routeros/#fast-path). Connections can then not be FastTracked and offloaded properly. If you need hardware-offloaded FastTrack, make sure that no setting disables FastPath, and check that connections get the "H" flag, or use the L3HW [monitor](./docs/cli-reference/interface/ethernet/switch/l3hw-settings/monitor/) command to see the number of offloaded connections.

## L3HW feature support

- **HW** - The feature is supported and offloaded to the hardware.
- **CPU** - The feature is supported but performed by software (CPU).
- **N/A** - The feature is not available together with L3HW. Layer 3 hardware offloading must be completely disabled (**switch** `l3-hw-offloading=no`) to make this feature work.
- **FW** - The feature requires `l3-hw-offloading=no` for a given **switch port**. On the **switch** level, `l3-hw-offloading=yes`.

| Feature | Support | Comments |
| :-- | :-- | :-- |
| IPv4 Unicast Routing | **HW** |  |
| IPv6 Unicast Routing | **HW** | `/interface/ethernet/switch/l3hw-settings/set ipv6-hw=yes` |
| IPv4 Multicast Routing | **CPU** |  |
| IPv6 Multicast Routing | **CPU** |  |
| ECMP | **HW** | Multipath routing. L3HW uses the switch chip's own ECMP hash mask, which includes L4 ports for TCP/UDP; the configured hash policy is ignored for hardware-forwarded ECMP. FastTrack-offloaded connections follow the kernel FIB lookup and may select a different nexthop. [FastPath](./docs/firewall-and-quality-of-service/packet-flow-in-routeros/#fast-path) applies the `l4` policy to IPv4 and IPv6 traffic and does not read inner headers, so the `l3-inner` policy does not provide per-flow distribution for FastPath-cached traffic. An ECMP group is offloaded only when every path in it can be offloaded: if any nexthop is reached through a switch port with `l3-hw-offloading=no`, the whole group is routed by the CPU, so that hardware and software hashing cannot split the same flow differently. |
| Blackholes | **HW** | `/ip/route/add dst-address=10.0.99.0/24 blackhole` |
| `gateway=<interface_name>` | **CPU/HW** | `/ip/route/add dst-address=10.0.0.0/24 gateway=ether1` This works only for directly connected networks. Since HW does not know how to send ARP requests, CPU sends an ARP request and waits for a reply to find out the DST MAC address on the first received packet of the connection that matches a DST IP address. After DST MAC is determined, HW entry is added and all further packets will be processed by the switch chip. |
| Bridge | **HW** | Routing from/to [hardware-offloaded bridge](./docs/bridging-and-switching/#bridge-hardware-offloading) interface. |
| VLAN | **HW** | Routing between VLAN interfaces that are created on hardware-offloaded bridge interface with [vlan-filtering](./docs/bridging-and-switching/#bridge-vlan-filtering). On [98DX7xxx](./docs/bridging-and-switching/l3-hardware-offloading/#crs8xx-switch-98dx7xxx-series) switches, also between VLAN interfaces created directly on Ethernet switch ports. `/interface/vlan` |
| Bonding | **HW** | Routing between bonding interfaces. `/interface/bonding` Only `802.3ad` and `balance-xor` bonding modes are hardware offloaded. |
| IPv4 Firewall | **FW** | Users must choose either HW-accelerated routing or firewall. Firewall rules get processed by the CPU. ***FastTrack*** connections get offloaded to HW. |
| IPv4 NAT | **FW** | NAT rules applied to the offloaded ***FastTrack*** connections get processed by HW too. |
| MLAG | **N/A** |  |
| VRF | **HW** | [Hardware-offloaded VRF](./docs/bridging-and-switching/l3-hardware-offloading/#hardware-offloaded-vrf). |
| VRRP | **HW** | Only a VRRP instance in the master state is offloaded. Not supported on 98DX3236, 98DX224S, 98DX226S and 98DX2528 switches. |
| Traffic-Flow | **N/A** | L3HW offloaded traffic is not reported through [Traffic Flow](./docs/diagnostics-monitoring-and-troubleshooting/traffic-flow/). |
| VXLAN | **HW** | Support for hardware-offloaded [VXLAN](./docs/bridging-and-switching/vxlan/) data plane, encapsulation and decapsulation, including static one-to-one untagged VLAN-to-VNI mappings and tagged VLAN-aware mappings within a VLAN-filtering bridge.  **Underlay (routing encapsulated VXLAN packets):**  1. VTEPs are not supported over ECMP  2. VTEPs are not supported over bond, bridge, VLAN interfaces (only stand-alone routed Ethernet interfaces are supported)  3. VTEPs are not supported over multicast  4. VXLAN-VRF offload is supported on switches that run the [switch-marvell package](./docs/getting-started/installation-and-upgrade/packages/#extra-packages). On other switch chips, keep VTEPs in `main` unless the device support matrix explicitly lists VXLAN-VRF support  5. VTEPs are not supported with IPv6  **Overlay (forwarding between Ethernet and VXLAN):**  1. Tagged VLAN-aware mappings are supported  2. Routing between different VXLAN VNIs is not supported  3. VTEPs are isolated, and there is no mechanism to control "horizon" between them.  4. Bridged VXLAN interfaces do not support IGMP snooping. When snooping is enabled, MDB entries on VXLAN are not offloaded, and multicast traffic gets restricted between Ethernet and VXLAN.  5. Bridged VXLAN interfaces are not supported by MLAG. `/interface/vxlan` |
| MTU | **HW** | The hardware supports up to 8 MTU profiles. |
| QinQ Routing | **CPU** | Stacked routable VLAN interfaces will lose L3HW offloading, while routable VLAN interfaces created directly on the bridge interface can still use HW offloading. |
| IPv4 routes with IPv6 nexthops or vice versa | **N/A** |  |

:::warning
Mixing hardware-forwarded and FastTrack/CPU-forwarded packets of the same flow can select different ECMP nexthops, causing asymmetric routing and connection resets.
:::

## L3HW device support

Only the devices listed below support L3 hardware offloading.

### CRS3xx: switch 98DX3xxx and 98DX2xxx series

The devices below are based on the Marvell 98DX224S, 98DX226S, 98DX2528 or 98DX3236 switch chips. The 98DX3255 and 98DX3257 are exceptions: they have the feature set of the 98DX8xxx series rather than of the 98DX3xxx series.

:::warning
These devices lack several features that other switch models support:

- FastTrack and NAT connection offloading
- per-VLAN packet and byte counters
- VXLAN offloading
- VRRP offloading
- hardware-offloaded VRF

:::

| Switch Chip | Models | IPv4 Route Prefixes <sup>1</sup> | IPv6 Route Prefixes <sup>2</sup> | Nexthops | ECMP paths per prefix <sup>3</sup> |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **98DX3236** | CRS305-1G-4S+IN  CRS326-24G-2S+ (RM/IN)  CRS328-24P-4S+RM  CRS328-4C-20S-4S+RM | 13312 | 3328 | 4K | 8 |
| **98DX226S** | CRS305-1G-4S+OUT (FiberBox Plus)  CRS310-1G-5S-4S+ (netFiber 9/IN)  CRS310-8G+2S+IN  CRS318-16P-2S+OUT (netPower 16P)  CRS320-8P-8B-4S+RM  CRS418-8P-8G-2S+RM  CRS418-8P-8G-2S+5axQ2axQ-RM | 13312 | 3328 | 4K | 8 |
| **98DX224S** | CRS318-1Fi-15Fr-2S-OUT (netPower 15FR) | 13312 | 3328 | 4K | 8 |
| **98DX2528** | CRS304-4XG-IN | 13312 | 3328 | 4K | 8 |

<sup>1</sup> Since the total number of routes that can be offloaded is limited, the hardware prefers prefixes with a longer netmask (for example /32, /30, /29). The CPU processes the prefixes that do not fit into the hardware table. Directly connected hosts are offloaded as /32 (IPv4) or /128 (IPv6) route prefixes. The number of hosts is also limited by max-neighbor-entries in [IP Settings](./docs/cli-reference/ip/settings/) / [IPv6 Settings](./docs/cli-reference/ipv6/settings/).  
<sup>2</sup> IPv4 and IPv6 routing tables share the same hardware memory.  
<sup>3</sup> If a route has more paths than the hardware ECMP limit (X), only the first X paths get offloaded.

#### Partial offloading

On the **98DX3xxx** and **98DX2xxx** switch chip series, it is simple: one RouterOS route entry (`/ip/route/`) becomes one hardware IPv4 route prefix entry. Connected hosts (/32 routes) use the same table. As long as the number of routes (`/ip/route/print count-only`) plus the number of connected hosts (`/ip/arp/print count-only where status=reachable or status=stale`) does not exceed **13312 (13k)**, everything is offloaded. Above that number, routes with *shorter* prefixes stay on the CPU.

### CCR2xxx, CRS3xx, CRS5xx: switch 98DX8xxx and 98DX4xxx series

The devices below are based on the **Marvell 98DX8xxx** or **98DX4xxx** switch chips, or on the **98DX325x**.

<WideTable>

| Switch Chip | Models | IPv4 Routes <sup>1</sup> | IPv4 Hosts <sup>5</sup> | IPv6 Routes <sup>1</sup> | IPv6 Hosts <sup>5</sup> | Nexthops | IPv4 FastTrack connections <sup>2, 3, 4</sup> | IPv4 NAT entries <sup>2, 4</sup> | IPv4 FastTrack/NAT, VXLAN offloading Per-VLAN packet/byte counters |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **98DX8208** | CRS309-1G-8S+IN | up to 36K | up to 16K | up to 6K | up to 12K | 8K | 4.5K | 3.9K | + |
| **98DX8212** | CRS312-4C+8XG-RM | up to 36K | up to 16K | up to 6K | up to 12K | 8K | 2.25K | 2.25K | + |
| **98DX8216** | CRS317-1G-16S+RM | up to 240K | up to 64K | up to 40K | up to 48K | 8K | 4.5K | 4K | + |
| **98DX8332** | CRS326-24S+2Q+RM  CRS326-4C+20G+2Q+RM | up to 36K | up to 16K | up to 6K | up to 12K | 8K | 2.25K | 2.25K | + |
| **98DX3257** <sup>6</sup> | CRS354-48G-4S+2Q+RM  CRS354-48P-4S+2Q+RM | up to 36K | up to 16K | up to 6K | up to 12K | 8K | 2.25K | 2.25K | + |
| **98DX4310** | CRS504-4XQ (IN/OUT)  CRS510-8XS-2XQ-IN  RDS2216-2XG-4S+4XS-2XQ | up to 120K | up to 64K | up to 20K | up to 48K | 8K | 4.5K | 4K | + |
| **98CX8410** | CRS520-4XS-16XQ-RM | up to 240K | up to 64K | up to 40K | up to 48K | 8K | 4.5K | 4K | + |
| **98DX3255** <sup>6</sup> | CCR2116-12G-4S+ | up to 36K | up to 16K | up to 6K | up to 12K | 8K | 2.25K | 2.25K | + |
| **98DX8525** | CCR2216-1G-12XS-2XQ  CRS518-16XS-2XQ-RM | up to 120K | up to 64K | up to 20K | up to 48K | 8K | 4.5K | 4K | + |

</WideTable>

<sup>1</sup> Depends on the complexity of the routing table. Whole-byte IP prefixes (/8, /16, /24 and so on) take less hardware space than others (for example /22). When the hardware routing table is full, only routes with longer subnet prefixes are offloaded (/30, /29, /28 and so on), and the CPU processes the shorter prefixes. Choose which routes to offload with routing filters (for dynamic routes) or suppressing hardware offload per switch port, static route or VLAN. IPv4 and IPv6 routing tables share the same hardware memory.  
<sup>2</sup> When the HW limit of FastTrack or NAT entries is reached, other connections will fall back to the CPU. MikroTik's smart connection offload algorithm ensures that the connections with the most traffic are offloaded to the hardware.  
<sup>3</sup> FastTrack connections share the same HW memory with ACL rules. Depending on the complexity, one ACL rule may occupy the memory of 3-6 FastTrack connections.  
<sup>4</sup> If a FastTrack connection requires Network Address Translation, a hardware NAT entry is created. The hardware supports both SRCNAT and DSTNAT.  
<sup>5</sup> DX4000/DX8000 switch chips store directly connected hosts, IPv4 /32, and IPv6 /128 route entries in the FDB table rather than the routing table. The HW memory is shared between regular FDB L2 entries (MAC), IPv4, and IPv6 addresses. The number of hosts is also limited by max-neighbor-entries in [IP Settings](./docs/cli-reference/ip/settings/) / [IPv6 Settings](./docs/cli-reference/ipv6/settings/).  
<sup>6</sup> The switch chip has a feature set of the DX8000 series.

#### Partial offloading

The **98DX8xxx** and **98DX4xxx** have entirely different routing tables. Instead of prefixes, route indexes are offloaded. The entire IPv4 address range (and the same for IPv6) must be indexed, 0.0.0.0 - 255.255.255.255. Adding route entries rebuilds the index and uses 0-5 more hardware memory entries, depending on the complexity of the routing table. That is why no exact numbers are given. For example, some routing tables with 240K entries fit completely into the CRS317 hardware, while others with 160K entries barely fit. You only know after you try.

Because the entire IP address range (0.0.0.0 - 255.255.255.255) is indexed, you can offload as many routes as needed, as long as there is also a default route (0.0.0.0/0) with the same next-hop.

For example, on a CCR2216 router, about 950k routes with a /30 prefix were created, all with the same next-hop, together with a default route. All routes were offloaded, and the lpm-usage stayed minimal.

```routeros
[admin@MikroTik] > /interface/ethernet/switch/l3hw-settings/advanced/monitor 
        ipv4-routes-total: 942338
           ipv4-routes-hw: 942326
          ipv4-routes-cpu:     11
  ipv4-shortest-hw-prefix:      0
               ipv4-hosts:      1
         route-queue-size:      0
         route-queue-rate:      0
       route-process-rate:      0
              nexthop-cap:   8192
            nexthop-usage:     85
    vxlan-mtu-packet-drop:      0
     fasttrack-ipv4-conns:      0
     fasttrack-queue-size:      0
     fasttrack-queue-rate:      0
   fasttrack-process-rate:      0
   fasttrack-hw-min-speed:      0
   fasttrack-hw-offloaded:      0
    fasttrack-hw-unloaded:      0
                  lpm-cap:  27200
                lpm-usage:     11
             lpm-bank-cap:   1360
           lpm-bank-usage:      1
                                0
                                0
                                0
                                1
                                0
                                0
                                0
                                4
                                0
                                0
                                0
                                5
                                0
                                0
                                0
                                0
                                0
                                0
                                0
                  pbr-cap:   8192
                pbr-usage:      0
             pbr-lpm-bank:      2
                nat-usage:      0
```

However, "gaps" in the address range, such as no default route or several next-hops, use up the hardware table. When the hardware routing table is full, only routes with longer subnet prefixes are offloaded (/30, /29, /28 and so on), and the CPU processes the shorter prefixes. When the default route is disabled or different next-hops are used, only 37k routes with a /30 prefix fit into the hardware table. This is the worst case for the CCR2216:

```routeros
[admin@MikroTik] > /interface/ethernet/switch/l3hw-settings/advanced/monitor 
        ipv4-routes-total: 942337
           ipv4-routes-hw:  37729
          ipv4-routes-cpu: 904608
  ipv4-shortest-hw-prefix:     30
               ipv4-hosts:      1
         route-queue-size:      0
         route-queue-rate:      0
       route-process-rate:      0
              nexthop-cap:   8192
            nexthop-usage:     85
    vxlan-mtu-packet-drop:      0
     fasttrack-ipv4-conns:      0
     fasttrack-queue-size:      0
     fasttrack-queue-rate:      0
   fasttrack-process-rate:      0
   fasttrack-hw-min-speed:      0
   fasttrack-hw-offloaded:      0
    fasttrack-hw-unloaded:      0
                  lpm-cap:  27200
                lpm-usage:  22392
             lpm-bank-cap:   1360
           lpm-bank-usage:   1022
                             1033
                             1027
                             1028
                             1221
                             1033
                             1040
                              678
                             1358
                             1245
                             1254
                             1242
                             1246
                             1249
                             1273
                             1260
                             1101
                             1024
                             1031
                             1027
                  pbr-cap:   8192
                pbr-usage:      0
             pbr-lpm-bank:      2
                nat-usage:      0
```

In many cases, the default behavior of offloading only the routes with longer subnet prefixes is not optimal, especially when the CPU handles many more routes than the hardware. The chance that the hardware forwards a packet then drops significantly.

If the hardware memory is not enough and partial offloading happens, a better approach is to offload only the routes that carry the most traffic, keep less demanding routes on the CPU, and avoid partial offloading.

There are several ways to do this: suppression per switch port and per static route, and [filtering of dynamic routes by a wide range of attributes](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/). For example, use the AS path to select the most demanding prefixes (Google, Meta), and suppress L3HW for all other routes.

### CRS8xx: switch 98DX7xxx series

The devices below are based on **Marvell 98DX7xxx** switch chips.

:::danger
Software support for the following features is not available yet:

- FastTrack and NAT connection offloading
- VXLAN offloading

:::

<WideTable>

| Switch Chip | Models | IPv4 Routes <sup>1</sup> | IPv4 Hosts <sup>2</sup> | IPv6 Routes <sup>1</sup> | IPv6 Hosts <sup>2</sup> | Nexthops | IPv4 FastTrack connections | IPv4 NAT entries | VXLAN offloading | Per-VLAN packet/byte counters |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **98DX7335** | CRS812-8DS-2DQ-2DDQ-RM | up to 240K | up to 64K | up to 40K | up to 48K | 16K | to be announced | to be announced | to be announced | + |
| **98DX7335** | CRS804-4DDQ-hRM | up to 240K | up to 64K | up to 40K | up to 48K | 16K | to be announced | to be announced | to be announced | + |

</WideTable>

<sup>1</sup> Depends on the complexity of the routing table. Whole-byte IP prefixes (/8, /16, /24 and so on) take less hardware space than others (for example /22). When the hardware routing table is full, only routes with longer subnet prefixes are offloaded (/30, /29, /28 and so on), and the CPU processes the shorter prefixes. Choose which routes to offload with routing filters (for dynamic routes) or suppressing hardware offload of static routes. IPv4 and IPv6 routing tables share the same hardware memory.  
<sup>2</sup> 98DX7xxx switch chips store directly connected hosts, IPv4 /32 route entries, and IPv6 /128 route entries in the FDB table rather than the routing table. The HW memory is shared between regular FDB L2 entries (MAC), IPv4 addresses, and IPv6 addresses. The number of hosts is also limited by max-neighbor-entries in [IP Settings](./docs/cli-reference/ip/settings/) / [IPv6 Settings](./docs/cli-reference/ipv6/settings/).
