# instance

> IS-IS instances. An instance holds the router's area and system ID and the settings for both levels. Interfaces join an instance through /routing/isis/interface-template. Changing a property of an instance restarts...

-----------

## routing/isis/instance 
**Type:** Directory

IS-IS instances. An instance holds the router's area and system ID and the settings for both levels. Interfaces join an instance through [`/routing/isis/interface-template`](./docs/cli-reference/routing/isis/interface-template/). Changing a property of an instance restarts it: its adjacencies come up again and its routes are calculated again. See [IS-IS](./docs/user-guides/routing-and-networking-protocols/unicast/is-is/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the instance. Interface templates refer to it.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum"></ArgTableRow>
<ArgTableRow arg="afi" typ="ubit (ip, ipv6)">Address families the instance routes: `ip`, `ipv6`, or both (`afi=ip,ipv6`). Both families use the same adjacencies. IPv6 routes use the neighbor's link-local address as the gateway.</ArgTableRow>
<ArgTableRow arg="system-id" typ="string">System ID of the router: six bytes written as three groups of four hexadecimal digits, for example `0000.0000.0001`.</ArgTableRow>
<ArgTableRow arg="areas" typ="multi { area: string
 }">Area address: the AFI byte and the two-byte area ID, for example `49.0001`. L1 adjacencies form only between routers with the same area.</ArgTableRow>
<ArgTableRow arg="areas-max" typ="num"></ArgTableRow>
<ArgTableRow arg="in-filter-chain" typ="enum" unset="1">Routing filter chain for the IS-IS routes before the router installs them. Rejected routes stay in `/routing/route` with the `F` flag. The LSPs are still flooded, so the filter changes only this router's routing table.</ArgTableRow>
<ArgTableRow arg="metric-type" typ="enum (old | wide | both)" unset="1">
TLVs that carry the metrics in the LSPs.
- `old` - narrow metrics only (TLVs 2 and 128).
- `wide` - wide metrics only (TLVs 22 and 135).
- `both` - both.

When not set, the router sends both.
</ArgTableRow>
<ArgTableRow arg="l1.redistribute" typ="ubit (connected, static, rip, ospf, bgp, vpn, dhcp, fantasy, modem, bgp-mpls-vpn, slaac)" unset="1">Route sources whose routes the router advertises at Level 1.</ArgTableRow>
<ArgTableRow arg="l1.out-filter-select" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="l1.out-filter-chain" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="l1.originate-default" typ="enum (never | always | if-installed)" unset="1">
Whether the router advertises a default route at Level 1.

- `always` - always.
- `if-installed` - only while the router has an active default route of its own.
- `never` - never.

When not set, the router does not advertise a default route.
</ArgTableRow>
<ArgTableRow arg="l1.lsp-max-size" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l1.lsp-max-age" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l1.lsp-update-interval" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l1.lsp-refresh-interval" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.redistribute" typ="ubit (connected, static, rip, ospf, bgp, vpn, dhcp, fantasy, modem, bgp-mpls-vpn, slaac)" unset="1">Route sources whose routes the router advertises at Level 2.</ArgTableRow>
<ArgTableRow arg="l2.out-filter-select" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.out-filter-chain" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.originate-default" typ="enum (never | always | if-installed)" unset="1">
Whether the router advertises a default route at Level 2.

- `always` - always.
- `if-installed` - only while the router has an active default route of its own.
- `never` - never.

When not set, the router does not advertise a default route.
</ArgTableRow>
<ArgTableRow arg="l2.lsp-max-size" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.lsp-max-age" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.lsp-update-interval" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="l2.lsp-refresh-interval" typ="num" unset="1"></ArgTableRow>
</ArgTable>
