# Bridge IGMP/MLD snooping

> IGMP and MLD snooping on the RouterOS bridge forward each multicast stream only to the ports with subscribed receivers. This page shows how to configure snooping with and without VLANs, create static multicast...

# Bridge IGMP/MLD snooping

IGMP (Internet Group Management Protocol) and MLD (Multicast Listener Discovery) snooping let the bridge listen to the IGMP and MLD messages in the network and use them to forward multicast traffic. By default, a bridge floods all multicast traffic to every bridge port, as it does with broadcast traffic. That does not suit applications such as multicast video streaming or SDVoE (Software Defined Video over Ethernet). With IGMP/MLD snooping, the bridge forwards multicast traffic only to the ports with subscribed clients, as the following diagram shows.

The RouterOS bridge supports IGMP versions 1, 2 and 3 and MLD versions 1 and 2. The implementation follows RFC 4541. The protocols are defined in RFC 1112 (IGMPv1), RFC 2236 (IGMPv2), RFC 3376 (IGMPv3), RFC 2710 (MLDv1) and RFC 3810 (MLDv2).

:::warning
Source-specific multicast forwarding is not supported for IGMPv3 and MLDv2.
:::

![IGMP/MLD querier router sends queries through a snooping bridge to three clients, which answer with membership reports (join, leave)](./img/bridge-igmp-mld-snooping-01.webp)

The bridge processes IGMP/MLD messages only when [`igmp-snooping`](./docs/cli-reference/interface/bridge/#igmp-snooping) is enabled. To process MLD packets, the bridge also needs an active IPv6 address. At first, the bridge does not restrict any multicast traffic and floods all multicast packets. When it detects an IGMP/MLD querier, by receiving an IGMP/MLD query from an external multicast router or from the bridge interface itself with `multicast-querier` enabled, the bridge starts to restrict unknown IP multicast traffic and forwards only the known multicast streams from the Multicast Database (MDB). IGMP and MLD querier detection work independently: an IGMP querier does not affect IPv6 multicast forwarding, and the other way round. Querier detection also does not restrict the forwarding of non-IP multicast or of the subnet and all-nodes groups 224.0.0.0/24 and ff02::1.

:::danger
CRS3xx series devices with the Marvell-98DX3236, Marvell-98DX224S or Marvell-98DX226S switch chips cannot tell non-IP, IPv4 and IPv6 multicast packets apart after an IGMP or MLD querier is detected. When a querier is detected, the switch stops forwarding all unknown multicast traffic, whatever the protocol. This does not apply to certain link-local multicast ranges, such as 224.0.0.0/24 or ff02::1.
:::

## Configuration examples

Some examples use a bridge with VLAN filtering, so make sure you understand the filtering principles first: [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering) and the [bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/).

### Basic IGMP snooping configuration

The first example has a single IGMP snooping bridge, one multicast source and a few multicast clients:

![IGMP snooping bridge with a multicast server on ether2 and IGMP clients on ether3, ether4 and ether5](./img/bridge-igmp-mld-snooping-02.webp)

Create a bridge interface with IGMP snooping enabled. In this example, the network has no active IGMP querier (no multicast router or proxy), so enable the local IGMP querier on the same bridge with the [`multicast-querier`](./docs/cli-reference/interface/bridge/#multicast-querier) setting. Without an active IGMP querier in the LAN, the bridge floods unregistered IP multicast, and multicast entries always time out from the multicast database.

```ros
/interface/bridge
add igmp-snooping=yes multicast-querier=yes name=bridge1
```

Add the interfaces as bridge ports:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
```

The basic IGMP snooping configuration is complete. Use the `/interface/bridge/mdb/print` command to see the active multicast groups (see Monitor and troubleshoot). If needed, add an IP address and a [DHCP server](./docs/network-management/dhcp/server/#configuration-examples) on the same bridge interface.

### IGMP snooping configuration with VLANs

The second example has two IGMP snooping bridges, and the multicast traffic is isolated in its own VLAN:

![Two IGMP snooping bridges linked on sfp-sfpplus1, Bridge1 is the querier, multicast server and IGMP clients in untagged VLAN 10, PC1 and PC2 in VLAN 20, the link carries VLAN 10 untagged and VLANs 20 and 99 tagged](./img/bridge-igmp-mld-snooping-03.webp)

Create a bridge on both devices and add the interfaces as bridge ports. The `pvid` setting changes the untagged VLAN of a bridge port. Bridge1 is the IGMP querier. The commands for Bridge1:

```ros
/interface/bridge
add igmp-snooping=yes multicast-querier=yes name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2 pvid=10
add bridge=bridge1 interface=ether3 pvid=10
add bridge=bridge1 interface=ether4 pvid=10
add bridge=bridge1 interface=ether5 pvid=20
add bridge=bridge1 interface=sfp-sfpplus1 pvid=10
```

The commands for Bridge2:

```ros
/interface/bridge
add igmp-snooping=yes name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether3 pvid=10
add bridge=bridge1 interface=ether4 pvid=10
add bridge=bridge1 interface=ether5 pvid=20
add bridge=bridge1 interface=sfp-sfpplus1 pvid=10
```

:::warning
The bridge IGMP querier sends only untagged IGMP queries. To send tagged IGMP queries, or to generate IGMP queries in several VLANs, use VLAN interfaces with [IGMP Proxy](./docs/user-guides/routing-and-networking-protocols/multicast/igmp-proxy/) or [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/). The downstream interfaces of IGMP Proxy and the PIM-SM interfaces can work as IGMP queriers.
:::

Configure [management access](./docs/bridging-and-switching/#management-access-configuration) for the devices. It is essential on a bridge with VLAN filtering. In this example, a VLAN 99 interface with an IP address is added to the bridge, and VLAN 99 is allowed on the tagged sfp-sfpplus1 port. The commands for Bridge1:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.1/24 interface=MGMT
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,sfp-sfpplus1 vlan-ids=99
```

The commands for Bridge2:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.2/24 interface=MGMT
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,sfp-sfpplus1 vlan-ids=99
```

Add bridge VLAN entries with the tagged and untagged ports. The VLAN 99 entry already exists from the management access step, so add only VLAN 10 and VLAN 20. The commands for Bridge1:

```ros
/interface/bridge/vlan
add bridge=bridge1 untagged=ether2,ether3,ether4,sfp-sfpplus1 \
    vlan-ids=10
add bridge=bridge1 tagged=sfp-sfpplus1 untagged=ether5 vlan-ids=20
```

The commands for Bridge2:

```ros
/interface/bridge/vlan
add bridge=bridge1 untagged=ether3,ether4,sfp-sfpplus1 vlan-ids=10
add bridge=bridge1 tagged=sfp-sfpplus1 untagged=ether5 vlan-ids=20
```

Last, enable VLAN filtering. Use this command on Bridge1 and Bridge2:

```ros
/interface/bridge/set [find name=bridge1] vlan-filtering=yes
```

VLANs and IGMP snooping are now configured, and devices can communicate through the ports. You should also enable `ingress-filtering` and set `frame-types` on the bridge ports. The commands for Bridge1:

```ros
/interface/bridge/port
set [find interface=ether2] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether3] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether4] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether5] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=sfp-sfpplus1] ingress-filtering=yes
```

The commands for Bridge2:

```ros
/interface/bridge/port
set [find interface=ether3] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether4] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether5] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
set [find interface=sfp-sfpplus1] ingress-filtering=yes
```

On Bridge2, the bridge `monitor` command shows Bridge1 as the IGMP and MLD querier on sfp-sfpplus1.

### Static MDB entries

You can create static MDB entries for IPv4 and IPv6 multicast groups in [`/interface/bridge/mdb`](./docs/cli-reference/interface/bridge/mdb/). For example, create a static MDB entry for multicast group 229.10.10.10 on ports ether2 and ether3 in VLAN 10:

```ros
/interface/bridge/mdb
add bridge=bridge1 group=229.10.10.10 interface=ether2,ether3 vid=10
```

Check the result with the `print` command:

```ros
[admin@MikroTik] > /interface/bridge/mdb/print where group=229.10.10.10
Columns: GROUP, VID, ON-INTERFACE, BRIDGE
# GROUP         VID  ON-INTERFACE  BRIDGE
0 229.10.10.10   10  ether3        bridge1
                     ether2
```

When an IPv6 multicast group must not be snooped and must be flooded to all ports and VLANs, create a static MDB entry for all ports, the bridge interface itself included, without a `vid`. The entry then applies to all VLANs. Create a static MDB entry for multicast group ff02::2 (change the `interface` list for your setup):

```ros
/interface/bridge/mdb
add bridge=bridge1 group=ff02::2 \
    interface=bridge1,ether2,ether3,ether4,ether5
```

```ros
[admin@MikroTik] > /interface/bridge/mdb/print where group=ff02::2
Flags: D - DYNAMIC
Columns: GROUP, VID, ON-INTERFACE, BRIDGE
#   GROUP    VID  ON-INTERFACE  BRIDGE
1   ff02::2                     bridge1
2 D ff02::2    1  bridge1       bridge1
3 D ff02::2   10  ether3        bridge1
                  ether4
                  ether2
4 D ff02::2   20  ether5        bridge1
5 D ff02::2   99  bridge1       bridge1
```

The static entry has no VLAN ID. The dynamic entries show the ports of each VLAN that the group is forwarded to.

## Monitor and troubleshoot

The following outputs are from a bridge with IGMP snooping enabled on ports ether2 to ether5. A multicast router on ether2 is the IGMP querier, and a client on ether3 is subscribed to group 239.255.255.250.

Print the learned multicast database (MDB) entries with the `print` command:

```ros
[admin@MikroTik] > /interface/bridge/mdb/print
Flags: D - DYNAMIC
Columns: GROUP, ON-INTERFACE, BRIDGE
#   GROUP            ON-INTERFACE  BRIDGE
0 D 239.255.255.250  ether3        bridge1
```

The bridge `monitor` command shows the detected IGMP and MLD queriers, with the port and the source address of the queries:

```ros
[admin@MikroTik] > /interface/bridge/monitor bridge1 once
                  state: enabled
    current-mac-address: 06:43:1A:D3:AC:7F
              bridge-id: 0x8000.06:43:1A:D3:AC:7F
            root-bridge: yes
         root-bridge-id: 0x8000.06:43:1A:D3:AC:7F
         root-path-cost: 0
              root-port: none
             port-count: 4
  designated-port-count: 4
       topology-changes: 0
                max-age: 20s
             hello-time: 2s
          forward-delay: 15s
           fast-forward: no
       multicast-router: no
           igmp-querier: ether2 10.0.0.2
            mld-querier: none
```

The bridge port `monitor` command shows which ports are multicast router ports. In this output, ether2 is a multicast router port, because the querier is connected to it. The [bridge port monitor CLI reference](./docs/cli-reference/interface/bridge/port/monitor/#multicast-router) describes the [`multicast-router`](./docs/cli-reference/interface/bridge/port/monitor/#multicast-router) field.

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find] once
               interface: ether2                   ether3                   ether4                   ether5
                  status: in-bridge                in-bridge                in-bridge                in-bridge
                 port-id: 0x80.1                   0x80.2                   0x80.3                   0x80.4
                    role: designated-port          designated-port          designated-port          designated-port
               edge-port: yes                      yes                      yes                      yes
     edge-port-discovery: yes                      yes                      yes                      yes
     point-to-point-port: yes                      yes                      yes                      yes
            external-fdb: no                       no                       no                       no
            sending-rstp: yes                      yes                      yes                      yes
                learning: yes                      yes                      yes                      yes
              forwarding: yes                      yes                      yes                      yes
        actual-path-cost: 20000                    20000                    20000                    20000
    designated-bridge-id: 0x8000.06:43:1A:D3:AC:7F 0x8000.06:43:1A:D3:AC:7F 0x8000.06:43:1A:D3:AC:7F 0x8000.06:43:1A:D3:AC:7F
         designated-cost: 0                        0                        0                        0
      designated-port-id: 0x80.1                   0x80.2                   0x80.3                   0x80.4
  designated-message-age: 0s                       0s                       0s                       0s
      designated-max-age: 20s                      20s                      20s                      20s
              tx-rx-bpdu: 298/0                    298/0                    298/0                    298/0
     discard-transitions: 0                        0                        0                        0
     forward-transitions: 1                        1                        1                        1
                tx-rx-tc: 0/0                      0/0                      0/0                      0/0
        topology-changes: 0                        0                        0                        0
              host-moves: 0                        0                        0                        0
        multicast-router: yes                      no                       no                       no
```

## Configuration options

The bridge settings for IGMP/MLD snooping, such as [`igmp-snooping`](./docs/cli-reference/interface/bridge/#igmp-snooping), [`multicast-querier`](./docs/cli-reference/interface/bridge/#multicast-querier), [`multicast-router`](./docs/cli-reference/interface/bridge/#multicast-router), [`igmp-version`](./docs/cli-reference/interface/bridge/#igmp-version), [`mld-version`](./docs/cli-reference/interface/bridge/#mld-version) and the query timers, are described in the [bridge CLI reference](./docs/cli-reference/interface/bridge/). The [`fast-leave`](./docs/cli-reference/interface/bridge/port/#fast-leave), [`multicast-router`](./docs/cli-reference/interface/bridge/port/#multicast-router) and [`unknown-multicast-flood`](./docs/cli-reference/interface/bridge/port/#unknown-multicast-flood) port properties are described in the [bridge port CLI reference](./docs/cli-reference/interface/bridge/port/).
