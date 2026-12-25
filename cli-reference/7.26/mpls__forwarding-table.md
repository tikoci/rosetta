# forwarding-table

> Label switching entries the router uses for received labeled packets. See LDP.

-----------

## mpls/forwarding-table 
**Conditions:** !smips
**Type:** Directory

Label switching entries the router uses for received labeled packets. See [LDP](./docs/user-guides/routing-and-networking-protocols/mpls/ldp/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="L" typ="ldp">The entry comes from LDP.</ArgTableRow>
<ArgTableRow arg="P" typ="vpn"></ArgTableRow>
<ArgTableRow arg="T" typ="traffic-eng"></ArgTableRow>
<ArgTableRow arg="V" typ="vpls">The entry is the pseudowire label of a VPLS interface.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="label" typ="enum (expl-null | alert | expl-null6 | impl-null) { expl-null:0, alert:1, expl-null6:2, impl-null:3 }">Incoming label of the entry.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (ldp | vpn | traffic-eng | vpls)"></ArgTableRow>
<ArgTableRow arg="vrf" typ="enum">VRF of the prefix.</ArgTableRow>
<ArgTableRow arg="prefix" typ="address (flags=46/)">Destination prefix the label belongs to.</ArgTableRow>
<ArgTableRow arg="nexthops" typ="object { label: enum (expl-null | alert | expl-null6 | impl-null) { expl-null:0, alert:1, expl-null6:2, impl-null:3 }
, nh: address
, interface: iface_enum
 }">Next hops for the label: the outgoing label (`impl-null` means that the router removes the label and sends the packet without it), the next-hop address and the interface.</ArgTableRow>
<ArgTableRow arg="te-sender" typ="string"></ArgTableRow>
<ArgTableRow arg="te-session" typ="string"></ArgTableRow>
<ArgTableRow arg="vpls" typ="iface_enum">VPLS interface that receives packets with this label.</ArgTableRow>
</ArgTable>
