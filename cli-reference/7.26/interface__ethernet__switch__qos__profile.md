# profile

> QoS profiles determine priority field values (PCP, DSCP) for the forwarded/routed packets. Congestion avoidance/resolution is based on QoS profiles. Each packet gets a QoS profile assigned based on the ingress switch...

-----------

## interface/ethernet/switch/qos/profile 
**Syscap:** rbswitch and crs_prestera
**Type:** Directory

QoS profiles determine priority field values (PCP, DSCP) for the forwarded/routed packets. Congestion avoidance/resolution is based on QoS profiles. Each packet gets a QoS profile assigned based on the ingress switch port QoS settings (see `/in/eth/sw/port`).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default">Built-in default entry.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">The entry was created automatically.</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The entry is inactive.</ArgTableRow>
<ArgTableRow arg="H" typ="hw-offloaded">The entry is offloaded to the switch chip.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">The user-defined name of the QoS profile.</ArgTableRow>
<ArgTableRow arg="pcp" typ="num">VLAN priority value (IEEE 802.1q PCP - Priority Code Point). Used only if the egress packets assigned to the QoS profile are VLAN-tagged (have the 802.1q header). The value can be further altered via the QoS Egress Map.</ArgTableRow>
<ArgTableRow arg="dscp" typ="num">IPv4/IPv6 DSCP field value for the egress packets assigned to the QoS profile.</ArgTableRow>
<ArgTableRow arg="traffic-class" typ="num">The traffic class determines the packet priority and the egress queue. On switch ports, the queue number is usually the same as the traffic class (packets with tc0 go into queue0, tc1 - queue1, ... tc7 - queue7). Traffic sent toward the switch CPU uses a separate queue mapping. Use `cpu-high-priority=yes` on a switch rule that also sets `redirect-to-cpu=yes` or `copy-to-cpu=yes` to send that traffic through the CPU high-priority queue. See [To CPU QoS](./docs/bridging-and-switching/quality-of-service.md#to-cpu-qos).</ArgTableRow>
<ArgTableRow arg="automap" typ="bool">Automatically maps packets with the profile's PCP and DSCP values to this QoS profile on **trusted** ports. RouterOS adds dynamic entries (`D` flag) for the values to [map/ip](./docs/cli-reference/interface/ethernet/switch/qos/map/ip.md) and [map/vlan](./docs/cli-reference/interface/ethernet/switch/qos/map/vlan.md); a static map entry for the same value replaces the dynamic one. Default: yes.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="hw-id" typ="num">ID of the entry in the switch chip.</ArgTableRow>
</ArgTable>
