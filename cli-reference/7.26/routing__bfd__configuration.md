# configuration

> Entries that allow or forbid BFD sessions and set their timers. A session that BGP, OSPF, RIP or a static route starts runs only when an entry allows it. The entries are checked in order and the first matching entry...

-----------

## routing/bfd/configuration 
**Type:** Directory

Entries that allow or forbid BFD sessions and set their timers. A session that BGP, OSPF, RIP or a static route starts runs only when an entry allows it. The entries are checked in order and the first matching entry decides. A session that no entry matches is inactive. See [BFD](./docs/user-guides/routing-and-networking-protocols/unicast/bfd/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="vrf" typ="enum" unset="1">VRF of the sessions the entry matches. An entry without `vrf` matches sessions in every VRF.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" unset="1">Interfaces or interface lists of the single-hop sessions the entry matches, for example `ether2` or the built-in `static` list. Multihop sessions have no interface and do not match.</ArgTableRow>
<ArgTableRow arg="addresses" typ="object { address: alt { ipv6: ip6Prefix
, ip: ipPrefix
 }
 }" unset="1">Neighbor addresses or prefixes of the sessions the entry matches. Matches single-hop and multihop sessions.</ArgTableRow>
<ArgTableRow arg="address-list" typ="enum" unset="1">Firewall address list with the neighbor addresses of the sessions the entry matches. Matches single-hop and multihop sessions.</ArgTableRow>
<ArgTableRow arg="min-tx" typ="time" unset="1">Desired transmit interval: how often this router wants to send control packets. The interval used is the larger of this value and the neighbor's `min-rx`. Up to 4294 seconds. Default: 200ms.</ArgTableRow>
<ArgTableRow arg="min-rx" typ="time" unset="1">Required minimum receive interval: the shortest interval at which this router accepts control packets from the neighbor. The neighbor sends no faster than this. Up to 4294 seconds. Default: 200ms.</ArgTableRow>
<ArgTableRow arg="multiplier" typ="num" unset="1">Detection multiplier sent to the neighbor. The neighbor declares the session down when it receives no packet for `multiplier` times its receive interval (its `hold-time`). This router's own detection time uses the neighbor's multiplier. 1 to 255. Default: 5.</ArgTableRow>
<ArgTableRow arg="forbid-bfd" typ="bool" unset="1">With `yes`, the sessions the entry matches are forbidden: they stay inactive with the comment `BFD forbidden for interface` or `BFD forbidden for destination address`. Default: no.</ArgTableRow>
<ArgTableRow arg="keyring" typ="enum" mandatory="1"></ArgTableRow>
</ArgTable>
