# Bridge IGMP/MLD snooping

> This page documents MikroTik RouterOS bridge features for IGMP/MLD snooping, enabling efficient multicast traffic forwarding by filtering streams to subscribed ports. It covers configuration options for IGMP/MLD...

# Bridge IGMP/MLD snooping

---

IGMP (Internet Group Management Protocol) and MLD (Multicast Listener Discovery) snooping are bridge features that enable the bridge to passively listen to IGMP/MLD network communication and use this information to make intelligent forwarding decisions for multicast traffic. By default, bridges flood all multicast traffic to every bridge port, similar to how broadcast traffic is handled. This default behavior may not be ideal for certain applications such as multicast video streaming or SDVoE (Software Defined Video over Ethernet) deployments. IGMP/MLD snooping addresses this issue by forwarding multicast traffic only to ports where interested clients are subscribed. See the IGMP/MLD network concept diagram below.

The RouterOS bridge implementation supports IGMP versions 1, 2, and 3, as well as MLD versions 1 and 2. This implementation is based on RFC4541, and the respective protocols specifications are defined in RFC1112 (IGMPv1), RFC2236 (IGMPv2), RFC3376 (IGMPv3), RFC2710 (MLDv1), and RFC3810 (MLDv2).

:::warning
Source-specific multicast forwarding is not supported for IGMPv3 and MLDv2.
:::

![IGMP/MLD querier router sends queries through a snooping bridge to three clients, which answer with membership reports (join, leave)](./img/bridge-igmp-mld-snooping-01.webp)

The bridge processes IGMP/MLD messages only when [`igmp-snooping`](./docs/cli-reference/interface/bridge/#igmp-snooping) is enabled. Additionally, the bridge must have an active IPv6 address to process MLD packets. Initially, the bridge does not restrict any multicast traffic and floods all multicast packets. Once an IGMP/MLD querier is detected—by receiving an IGMP/MLD query message (either from an external multicast router or locally from the bridge interface with `multicast-querier` enabled)—the bridge begins restricting unknown IP multicast traffic and forwards only known multicast streams from the Multicast Database (MDB). IGMP and MLD querier detection operate independently; detecting an IGMP querier does not affect IPv6 multicast forwarding, and vice versa. Querier detection also does not restrict the forwarding of non-IP multicast and the subnet and all-nodes groups 224.0.0.0/24 and ff02::1.

:::danger
CRS3xx series devices with Marvell-98DX3236, Marvell-98DX224S, or Marvell-98DX226S switch chips cannot distinguish between non-IP, IPv4, and IPv6 multicast packets once an IGMP or MLD querier is detected. This means the switch will stop forwarding all unknown multicast traffic (regardless of protocol) when a querier is detected. This limitation does not apply to certain link-local multicast address ranges, such as 224.0.0.0/24 or ff02::1.
:::

## Configuration options

---

This section describes the IGMP and MLD snooping bridge configuration options.

The [`fast-leave`](./docs/cli-reference/interface/bridge/port/#fast-leave), [`multicast-router`](./docs/cli-reference/interface/bridge/port/#multicast-router) and [`unknown-multicast-flood`](./docs/cli-reference/interface/bridge/port/#unknown-multicast-flood) properties are described in the [bridge port CLI reference](./docs/cli-reference/interface/bridge/port/).

## Monitoring and troubleshooting

---

This section describes the IGMP/MLD snooping bridge monitoring and troubleshooting options.

To monitor learned multicast database (MDB) entries, use the `print` command.

```ros
[admin@MikroTik] /interface/bridge/mdb/print 
Flags: D - DYNAMIC
Columns: GROUP, VID, ON-PORTS, BRIDGE
 #   GROUP              VID  ON-PORTS  BRIDGE 
 0 D ff02::2              1  bridge1   bridge1
 1 D ff02::6a             1  bridge1   bridge1
 2 D ff02::1:ff00:0       1  bridge1   bridge1
 3 D ff02::1:ff01:6a43    1  bridge1   bridge1
 4 D 229.1.1.1           10  ether2    bridge1
 5 D 229.2.2.2           10  ether3    bridge1
                             ether2           
 6 D ff02::2             10  ether5    bridge1
                             ether3           
                             ether2           
                             ether4            
```

To monitor the current status of a bridge interface, use the `monitor` command.

```ros
[admin@MikroTik] /interface/bridge/monitor bridge1
                  state: enabled
    current-mac-address: 64:D1:54:C7:3A:59
            root-bridge: yes
         root-bridge-id: 0x8000.64:D1:54:C7:3A:59
         root-path-cost: 0
              root-port: none
             port-count: 3
  designated-port-count: 3
           fast-forward: no
       multicast-router: no
           igmp-querier: ether2 192.168.10.10
            mld-querier: ether2 fe80::e68d:8cff:fe39:3824
```

To monitor the current status of bridge ports, use the `monitor` command.

The [`multicast-router`](./docs/cli-reference/interface/bridge/port/monitor.md#multicast-router) field is described in the [bridge port monitor CLI reference](./docs/cli-reference/interface/bridge/port/monitor/).

```ros
[admin@MikroTik] > /interface/bridge/port/monitor [find]
              interface: ether2          ether3          ether4
                 status: in-bridge       in-bridge       in-bridge
            port-id: 0x80.1             0x80.2          0x80.3
                   role: designated-port designated-port designated-port
              edge-port: no              yes             yes
    edge-port-discovery: yes             yes             yes
    point-to-point-port: yes             yes             yes
           external-fdb: no              no              no
           sending-rstp: yes             yes             yes
               learning: yes             yes             yes
             forwarding: yes             yes             yes
       multicast-router: yes             no              no
       hw-offload-group: switch1         switch1         switch1
```

## Configuration examples

---

Below are described the most common configuration examples. Some examples are using a bridge with VLAN filtering, so make sure to understand the filtering principles first - [bridge VLAN filtering](./docs/bridging-and-switching.md#bridge-vlan-filtering), [bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table.md).

### Basic IGMP snooping configuration

The first example consists only of a single IGMP snooping bridge, a single multicast source device, and a couple of multicast client devices. See a network scheme below.

![IGMP snooping bridge with a multicast server on ether2 and IGMP clients on ether3, ether4 and ether5](./img/bridge-igmp-mld-snooping-02.webp)

First, create a bridge interface with enabled IGMP snooping. In this example, there is no active IGMP querier (no multicast router or proxy), so a local IGMP querier must be enabled on the same bridge. This can be done with a [`multicast-querier`](./docs/cli-reference/interface/bridge/#multicast-querier) setting. If there is no active IGMP querier in the LAN, the unregistered IP multicast will be flooded and multicast entries will always timeout from the multicast database.

```ros
/interface/bridge
add igmp-snooping=yes multicast-querier=yes name=bridge1
```

Then add the necessary interfaces as bridge ports.

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=ether3
add bridge=bridge1 interface=ether4
add bridge=bridge1 interface=ether5
```

The basic IGMP snooping configuration is finished. Use "`/interface/bridge/mdb/print"` command to monitor the active multicast groups. If necessary, you can configure an IP address and [DHCP server](./docs/network-management/dhcp/server/#configuration-examples) on the same bridge interface.

### IGMP snooping configuration with VLANs

The second example adds some complexity. There are two IGMP snooping bridges and we need to isolate the multicast traffic on a different VLAN. See a network scheme below.

![Two IGMP snooping bridges linked on sfp-sfpplus1, Bridge1 is the querier, multicast server and IGMP clients in untagged VLAN 10, PC1 and PC2 in VLAN 20, the link carries VLAN 10 untagged and VLANs 20 and 99 tagged](./img/bridge-igmp-mld-snooping-03.webp)

First, create a bridge on both devices and add the needed interfaces as bridge ports. To change the untagged VLAN for a bridge port, use the `pvid` setting. Bridge1 will be acting as an IGMP querier. Below are the configuration commands for Bridge1:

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

And for the Bridge2:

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
Bridge IGMP querier implementation can only send untagged IGMP queries. In case tagged IGMP queries should be sent or IGMP queries should be generated in multiple VLANs, you can configure VLAN interfaces alongside [IGMP Proxy](./docs/user-guides/routing-and-networking-protocols/multicast/igmp-proxy.md) or [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm.md). The downstream interfaces of the IGMP Proxy, as well as PIM-SM interfaces, can operate as IGMP queriers.
:::

Make sure to configure [management access](./docs/bridging-and-switching/#management-access-configuration) for devices. It is essential when configuring a bridge with VLAN filtering. In this example, a VLAN 99 interface with an IP address is added to the bridge. This VLAN will be allowed on the tagged sfp-sfpplus1 port. Below are configuration commands for the Bridge1:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.1/24 interface=MGMT network=192.168.99.0
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,sfp-sfpplus1 vlan-ids=99
```

And for the Bridge2:

```ros
/interface/vlan
add interface=bridge1 name=MGMT vlan-id=99
/ip/address
add address=192.168.99.2/24 interface=MGMT network=192.168.99.0
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,sfp-sfpplus1 vlan-ids=99
```

Add bridge VLAN entries and specify tagged and untagged ports. The VLAN 99 entry was already created when configuring management access; only VLAN 10 and VLAN 20 should be added now. Below are the configuration commands for Bridge1:

```ros
/interface/bridge/vlan
add bridge=bridge1 untagged=ether2,ether3,ether4,sfp-sfpplus1 vlan-ids=10
add bridge=bridge1 tagged=sfp-sfpplus1 untagged=ether5 vlan-ids=20
```

And for the Bridge2:

```ros
/interface/bridge/vlan
add bridge=bridge1 untagged=ether3,ether4,sfp-sfpplus1 vlan-ids=10
add bridge=bridge1 tagged=sfp-sfpplus1 untagged=ether5 vlan-ids=20
```

Last, enable VLAN filtering. Below is the configuration command for Bridge1 and Bridge2:

```ros
/interface/bridge/set [find name=bridge1] vlan-filtering=yes
```

At this point, VLANs and IGMP snooping are configured and devices should be able to communicate through ports. However, it is recommended to go even a step further and apply some additional filtering options. Enable `ingress-filtering` and `frame-types` on bridge ports. Below are the configuration commands for Bridge1:

```ros
/interface/bridge/port
set [find interface=ether2] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether3] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether4] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether5] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=sfp-sfpplus1] ingress-filtering=yes
```

And for the Bridge2:

```ros
/interface/bridge/port
set [find interface=ether3] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether4] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=ether5] ingress-filtering=yes frame-types=admit-only-untagged-and-priority-tagged
set [find interface=sfp-sfpplus1] ingress-filtering=yes
```

### Static MDB entries

Static MDB entries can be created for IPv4 and IPv6 multicast groups. For example, to create a static MDB entry for multicast group 229.10.10.10 on ports ether2 and ether3 on VLAN 10, use the command below:

```ros
/interface/bridge/mdb
add bridge=bridge1 group=229.10.10.10 ports=ether2,ether3 vid=10
```

Verify the results with the `print` command:

```ros
[admin@MikroTik] > /interface/bridge/mdb/print where group=229.10.10.10
Columns: GROUP, VID, ON-PORTS, BRIDGE
 # GROUP         VID  ON-PORTS  BRIDGE 
12 229.10.10.10   10  ether2    bridge1
                      ether3   
```

In case a certain IPv6 multicast group does not need to be snooped and it is desired to be flooded on all ports and VLANs, it is possible to create a static MDB entry on all VLANs and ports, including the bridge interface itself. Use the command below to create a static MDB entry for multicast group ff02::2 on all VLANs and ports (modify the `ports` setting for your particular setup):

```ros
/interface/bridge/mdb
add bridge=bridge1 group=ff02::2 ports=bridge1,ether2,ether3,ether4,ether5

[admin@MikroTik] > /interface/bridge/mdb/print where group=ff02::2
Flags: D - DYNAMIC
Columns: GROUP, VID, ON-PORTS, BRIDGE
 #   GROUP    VID  ON-PORTS  BRIDGE 
 0   ff02::2                 bridge1
15 D ff02::2    1  bridge1   bridge1
16 D ff02::2   10  bridge1   bridge1
                   ether2           
                   ether3           
                   ether4           
                   ether5           
17 D ff02::2   20  bridge1   bridge1
                   ether2           
                   ether3           
18 D ff02::2   30  bridge1   bridge1
                   ether2           
                   ether3     
```
