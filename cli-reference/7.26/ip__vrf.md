# vrf

> Virtual Routing and Forwarding instances. Each VRF has a dynamic routing table and a virtual interface of type vrf with the VRF's name. The connected routes of its interfaces go to that table. An interface belongs to...

-----------

## ip/vrf 
**Type:** Directory

Virtual Routing and Forwarding instances. Each VRF has a dynamic routing table and a virtual interface of type `vrf` with the VRF's name. The connected routes of its interfaces go to that table. An interface belongs to the first entry, from the top, that lists it. New entries are added at the top, and the built-in `main` entry is always the last one. See [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The VRF is disabled. Its routing table is removed, and its interfaces belong to the next entry that lists them.</ArgTableRow>
<ArgTableRow arg="*" typ="builtin">The built-in `main` VRF, with `interfaces=all`. It cannot be moved.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the VRF. It is also the name of the VRF's routing table and of its `vrf` interface, and the name used after `@` in gateways and addresses (`192.168.1.1@cust-a`).</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" mandatory="1">Interfaces of the VRF. When several entries list the same interface, the upper entry gets it. A firewall filter rule cannot use a member port in `in-interface` or `out-interface` (the rule is invalid): use the VRF interface there. Interface lists (`in-interface-list`) do match the member port.</ArgTableRow>
</ArgTable>
