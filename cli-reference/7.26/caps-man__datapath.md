# datapath

> Datapath profiles: how the client traffic of CAP interfaces is forwarded.

-----------

## caps-man/datapath 
**Package:** wireless-rep
**Type:** Directory

Datapath profiles: how the client traffic of CAP interfaces is forwarded.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num">MTU of the interface.</ArgTableRow>
<ArgTableRow arg="l2mtu" typ="num">Layer 2 MTU of the interface.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp) { disabled:0, enabled:1, proxy-arp:2, reply-only:3, local-proxy-arp:4 }">ARP mode of the interface.</ArgTableRow>
<ArgTableRow arg="client-to-client-forwarding" typ="bool" unset="1">Whether clients of the same interface can reach each other; on the CAP in local forwarding, on CAPsMAN in manager forwarding. Default: no.</ArgTableRow>
<ArgTableRow arg="bridge" typ="iface_enum" unset="1">Bridge to add the interface to on CAPsMAN, in manager forwarding.</ArgTableRow>
<ArgTableRow arg="bridge-cost" typ="num" unset="1">Bridge port cost of the interface.</ArgTableRow>
<ArgTableRow arg="bridge-horizon" typ="num" unset="1">Bridge horizon of the interface.</ArgTableRow>
<ArgTableRow arg="openflow-switch" typ="enum" unset="1">OpenFlow switch to add the interface to as a port.</ArgTableRow>
<ArgTableRow arg="local-forwarding" typ="bool" unset="1">
Where the client traffic is forwarded.
- `no` (default) - manager forwarding: the CAP sends all client traffic to CAPsMAN (UDP port 5247, unencrypted), which adds the interface to `bridge`.
- `yes` - local forwarding: the CAP forwards the traffic in its own bridge.
</ArgTableRow>
<ArgTableRow arg="vlan-mode" typ="enum (no-tag | use-tag | use-service-tag)" unset="1">
VLAN tagging of the client traffic.
- `use-tag` - the traffic of the clients is tagged with `vlan-id` (on the CAP in local forwarding, as the bridge port VLAN on CAPsMAN in manager forwarding).
- `use-service-tag` - with a service tag.
- `no-tag` - no VLAN.
</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" unset="1">VLAN of the client traffic, with `vlan-mode=use-tag`.</ArgTableRow>
<ArgTableRow arg="interface-list" typ="enum" unset="1">Interface list to add the interface to.</ArgTableRow>
</ArgTable>
