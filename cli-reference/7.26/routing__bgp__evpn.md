# evpn

> EVPN instances. Each entry links a BGP instance to a VNI or a range of VNIs. RouterOS controls the VXLAN interfaces with these VNIs: it adds the VTEPs of the other leaves as dynamic entries and the MAC addresses...

-----------

## routing/bgp/evpn 
**Conditions:** !smips
**Type:** Directory

EVPN instances. Each entry links a BGP instance to a VNI or a range of VNIs. RouterOS controls the VXLAN interfaces with these VNIs: it adds the VTEPs of the other leaves as dynamic entries and the MAC addresses behind them to the bridge host table. See the [EVPN](./docs/user-guides/routing-and-networking-protocols/unicast/evpn/) page for examples.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The EVPN entry is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" unset="1">Name of the EVPN entry. Refer to the entry with `[find name=...]` in `set` and `remove`.</ArgTableRow>
<ArgTableRow arg="instance" typ="enum" mandatory="1">BGP instance this EVPN is assigned to. The automatic route distinguisher uses the instance's `router-id`, the automatic route target its AS number.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" unset="1">Name of the VRF table that this EVPN instance will use.</ArgTableRow>
<ArgTableRow arg="rd" typ="address (flags=R)" unset="1">Route distinguisher of the routes this entry originates. It keeps the routes of each leaf and each EVPN entry apart, so use a value that is unique per leaf and per entry. When not set, RouterOS uses `<router ID of the BGP instance>:<n>`, where `n` is the internal ID of the entry (`print show-ids`). Required when `vni` is a range: without it the entry shows `rd must be specified for bundled vlans`.</ArgTableRow>
<ArgTableRow arg="vni" typ="object { range: range
 }" unset="1">VNI, or a range of VNIs such as `1010-1020` (a VLAN-aware bundle), that this entry controls. EVPN controls the VXLAN interfaces with these VNIs. A VXLAN interface whose VNI is in no EVPN entry gets no VTEPs from EVPN. The routes of a range carry the VNI in the Ethernet tag field. A range needs `rd`, `import.route-targets` and `export.route-targets`.</ArgTableRow>
<ArgTableRow arg="import.route-targets" typ="object { route-target: address (flags=R)
 }" unset="1">List of route targets that will be used to import EVPN routes. Routes without a matching route target are not imported: their VTEPs and MAC addresses are not used. When not set on an entry with one VNI, the entry imports routes with any route target of the form `<AS>:<VNI>`, from any AS (`65002:1010` and `1010:1010` for VNI 1010). A route target with an IP address, such as `192.0.2.2:1010`, is not imported automatically. A VNI range needs explicit route targets: with only `rd` set, the leaves add no VTEPs of each other.</ArgTableRow>
<ArgTableRow arg="export.route-targets" typ="object { route-target: address (flags=R)
 }" unset="1">List of route targets that will be added to EVPN routes when exporting. When not set on an entry with one VNI, the route target is `<local AS>:<VNI>`. Routes of a VNI range get no route target when it is not set.</ArgTableRow>
</ArgTable>
