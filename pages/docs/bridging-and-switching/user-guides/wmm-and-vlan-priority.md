# WMM and VLAN priority

> How RouterOS uses packet priority for WMM access categories and VLAN priority (PCP): set the priority with IP mangle or bridge filter rules, take it from the received VLAN or WMM header, map it from and to the IP...

# WMM and VLAN priority

RouterOS gives every packet a priority from 0 to 7. The priority sets the WMM access category of packets sent over a wireless interface and the VLAN priority (PCP) of packets sent with a VLAN header. This page explains both and shows how to set the priority.

## How WMM works

WMM divides traffic into four access categories: background, best effort, video and voice. The QoS policy (the different handling of the access categories) applies to transmitted packets, so each device decides only how it sends: the AP has no control over how the clients transmit, and the clients have no control over how the AP transmits.

MikroTik APs and clients classify packets by their priority, as the WMM specification defines:

| Priority | Access category |
| :-- | :-- |
| 1, 2 | Background |
| 0, 3 | Best effort |
| 4, 5 | Video |
| 6, 7 | Voice |

To use more access categories than best effort, where all packets with the default priority 0 go, set a priority for the packets. By default, all packets in the router (received and locally generated) have priority 0.

A "better" access category does not guarantee that a packet is sent over the air before all packets of a "worse" one. WMM runs the DCF medium access method with different settings per access category (EDCF), so a better access category has a higher chance to get the medium. A WMM station acts like four stations, one per access category, and the better categories use shorter backoff timeouts when they contend for the medium. For details, see the 802.11e and WMM specifications.

:::info
With the wireless package, the `wmm-support` setting enables WMM. It applies only to the 2.4 GHz B and G bands; the other bands use WMM regardless of the setting.

With the WiFi package, `qos-classifier` in the [WiFi configuration](./docs/cli-reference/interface/wifi/configuration.md) selects whether the access category comes from the packet priority (the default) or from the high 3 bits of the DSCP field; 802.11ac chipsets do not support the DSCP option.
:::

## How VLAN priority works

The VLAN priority is a 3-bit field in the VLAN header, the Priority Code Point (PCP), with values from 0 to 7. Bridges and switches use it for QoS. MikroTik devices send VLAN packets (locally generated or encapsulated) with priority 0 unless a rule sets another priority.

The RouterOS bridge forwards VLAN-tagged packets unaltered, so a tagged packet leaves the bridge with the VLAN priority it was received with. The exception is a packet that the bridge untags: it loses the priority together with the VLAN header.

For details, see the IEEE 802.1p specification.

## Set the priority

Set the priority with `action=set-priority` in IP firewall mangle rules or in bridge filter and NAT rules. `new-priority` is a value from 0 to 7, or `from-ingress` to use the ingress priority: the priority found in the received packet. There are two sources of ingress priority: the priority in the VLAN header, and the WMM priority of a packet received on a wireless interface. For all other packets, the ingress priority is 0.

RouterOS does not copy the ingress priority to the packet priority by itself. A rule with `new-priority=from-ingress` does that.

So there are two ways to control the priority, and both need rules: set it with rules that match the traffic (protocol, addresses and so on), or take it from the ingress priority. If you cannot or do not want to classify packets with rules, build the network so that the router receives the priority in the frames: in a VLAN header or as WMM priority.

:::info
Do not confuse the priority of queues with the priority of packets. Queue priorities set the importance of a queue and have a meaning only within one queue setup. The packet priority is a mark that rules attach to a packet. RouterOS uses it only for packets sent over a WMM-enabled link and for VLAN-tagged packets that it sends out, whether it tags them itself or forwards them over a bridge.
:::

To match the ingress priority in a rule, use the `ingress-priority` matcher.

### Set VLAN or WMM priority based on specific matchers

IP mangle and bridge filter and NAT rules can set the VLAN and WMM priority of the packets they match. In this example, the router sends all its own ICMP packets with a VLAN or WMM priority of 2, set with an IP mangle rule:

```ros
/ip/firewall/mangle
add action=set-priority chain=output new-priority=2 protocol=icmp
```

### Custom priority mapping

Sometimes certain VLAN or WMM priorities need to be changed or cleared to the default value. Match them with the `ingress-priority` matcher in IP mangle or bridge filter and NAT rules, and set a different value with `new-priority`. For example, change the priority of VLAN-tagged packets forwarded over a bridge from 5 to 0:

```ros
/interface/bridge/filter
add action=set-priority chain=forward ingress-priority=5 new-priority=0
```

### Translate WMM priority to VLAN priority in a bridge

The RouterOS bridge does not translate the WMM priority of a received wireless packet into a VLAN header. A wireless packet with a WMM priority that the bridge tags is forwarded with VLAN priority 0. A bridge filter rule with `new-priority=from-ingress` keeps the priority in the VLAN header. In this example, the bridge forwards wireless packets over `ether2` with a VLAN 10 header and keeps the WMM priority that the wireless client set:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=wlan2 pvid=10
/interface/bridge/vlan
add bridge=bridge1 tagged=ether2 vlan-ids=10

# translates WMM priority to VLAN priority
/interface/bridge/filter
add action=set-priority chain=forward new-priority=from-ingress \
    out-interface=ether2
```

The same applies when the wireless interface of the wireless package tags the packets itself (`vlan-mode=use-tag` and `vlan-id`). The same bridge filter rule translates the WMM priority to the VLAN priority:

```ros
/interface/wireless
set [ find default-name=wlan2 ] vlan-mode=use-tag vlan-id=10

/interface/bridge
add name=bridge1
/interface/bridge/port
add bridge=bridge1 interface=ether2
add bridge=bridge1 interface=wlan2

# translates WMM priority to VLAN priority
/interface/bridge/filter
add action=set-priority chain=forward new-priority=from-ingress \
    out-interface=ether2
```

:::info
The same principles apply in reverse. RouterOS does not translate the VLAN priority to the WMM priority by itself; a `new-priority=from-ingress` rule does the translation.

The RouterOS bridge forwards VLAN-tagged packets unaltered, so they leave the bridge with the priority they were received with. The exception is a packet that the bridge untags, because the priority is lost with the VLAN header.
:::

## Priority from DSCP

The DSCP field of the IP header can also set the VLAN or WMM priority. Use an IP firewall mangle rule with `action=set-priority` and `new-priority=from-dscp` or `new-priority=from-dscp-high-3-bits`. DSCP has values from 0 to 63, but the priority only from 0 to 7:

- `from-dscp` - The priority is the 3 low bits of the DSCP value (DSCP 46 gives priority 6).
- `from-dscp-high-3-bits` - The priority is the 3 high bits of the DSCP value (DSCP 46 gives priority 5).

DSCP exists only in IP packets, and something has to set it: the client devices or IP mangle rules.

Set the DSCP value on one border router, for example the main router that connects to the Internet, based on the traffic type: for example, DSCP 7 for packets of SIP connections that come from the Internet, and 0 for the rest. The packets are then marked in one place, and every AP in the network sets the packet priority from DSCP with one rule.

### Set VLAN or WMM priority from DSCP

In this example, the AP sets the WMM priority from DSCP for the packets it routes out of the wireless interface:

```ros
/ip/firewall/mangle
add action=set-priority chain=forward new-priority=from-dscp \
    out-interface=wlan2
```

:::info
Packets forwarded through a bridge pass the IP mangle rules when `use-ip-firewall=yes` is set in the bridge settings.
:::

## DSCP from priority

In the other direction, the DSCP value can be set from the packet priority. Use an IP mangle rule with `action=change-dscp` and `new-dscp=from-priority` or `new-dscp=from-priority-to-high-3-bits`. The priority has values from 0 to 7, but DSCP from 0 to 63:

- `from-priority` - The priority sets the 3 low bits of the DSCP value (priority 5 gives DSCP 5).
- `from-priority-to-high-3-bits` - The priority sets the 3 high bits of the DSCP value (priority 5 gives DSCP 40).

These settings use the packet priority, not the ingress priority of the received VLAN or WMM packet. Without a rule that sets the priority, the DSCP becomes 0. First set the priority with an IP mangle or bridge filter or NAT rule (`new-priority=from-ingress` takes the ingress priority), then change the DSCP.

### Set DSCP from VLAN or WMM priority

In this example, the AP needs to set DSCP from the WMM priority when packets are routed. First add a rule that sets the priority, taken from the ingress priority; the DSCP rule needs it to change the DSCP value correctly. Then add the DSCP rule:

```ros
/ip/firewall/mangle
add action=set-priority chain=prerouting in-interface=wlan2 \
    new-priority=from-ingress
add action=change-dscp chain=prerouting in-interface=wlan2 \
    new-dscp=from-priority
```

:::info
Packets forwarded through a bridge pass the IP mangle rules when `use-ip-firewall=yes` is set in the bridge settings.
:::

## Combine priority setting and handling

Combine these building blocks to carry priority information through more complex networks, to ensure QoS and to use the resources well. Some suggestions:

- The fewer filter rules in the whole network, the better (faster). Classify packets only where necessary, preferably on fast routers, because classification most probably needs connection tracking.
- Use DSCP to carry priority information in IP packets forwarded in your network. It is then available wherever you need it.
- Use VLANs where necessary, as they also carry priority information. Make sure that the Ethernet bridges and switches on the way do not clear the priority in the VLAN header.
- QoS does not improve the throughput of links; it only treats packets differently. WMM traffic over a wireless link also takes airtime from regular traffic.

## See also

- [Packet Flow in RouterOS](./docs/firewall-and-quality-of-service/packet-flow-in-routeros.md)
- [IP mangle](./docs/firewall-and-quality-of-service/firewall/mangle.md)
- [Bridge firewall](./docs/bridging-and-switching.md#bridge-firewall)
- [Switch chip QoS](./docs/bridging-and-switching/quality-of-service.md) for hardware priority handling on Marvell Prestera switch chips
