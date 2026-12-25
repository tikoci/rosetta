# gmp

> Multicast receivers (Group Management Protocol). Each entry makes its interfaces join the multicast groups, as a host does: IGMP for IPv4 groups, MLD for IPv6 groups. Use it to test multicast routing and IGMP/MLD...

-----------

## routing/gmp 
**Type:** Directory

Multicast receivers (Group Management Protocol). Each entry makes its interfaces join the multicast groups, as a host does: IGMP for IPv4 groups, MLD for IPv6 groups. Use it to test multicast routing and IGMP/MLD snooping. See the [Group Management Protocol](./docs/user-guides/routing-and-networking-protocols/multicast/group-management-protocol/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled. Disabling an entry makes its interfaces leave its groups.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }">Name of the interface, multiple interfaces and interface lists are supported.</ArgTableRow>
<ArgTableRow arg="groups" typ="object { group: address (flags=46)
 }">The multicast group address to be used by the interface, multiple group addresses are supported. The interfaces join IPv4 groups with IGMP (IGMPv3 reports by default) and IPv6 groups with MLD (MLDv2 reports by default).</ArgTableRow>
<ArgTableRow arg="exclude" typ="switch">
Filter mode of the IGMPv3 or MLDv2 report.
- Not set (default) - Include mode: the interfaces ask for the groups from the addresses in `sources` only. With an empty `sources`, the interfaces send an exclude-mode report with no sources, which asks for the groups from all sources.
- Set - Exclude mode: the interfaces ask for the groups from all sources except the addresses in `sources`.
</ArgTableRow>
<ArgTableRow arg="sources" typ="object { source: address (flags=46)
 }" unset="1">The source address list used by the interface, multiple source addresses are supported. This setting has an effect when IGMPv3 or MLDv2 protocols are active. With `sources`, a multicast router creates a source-specific (S,G) entry for each source.</ArgTableRow>
</ArgTable>
