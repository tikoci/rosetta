# vpn

> L3VPN VPNv4/VPNv6 instance configuration. Each entry exports the routes of a VRF as VPN routes with a route distinguisher and export route targets, and imports the VPN routes whose route targets are in its import...

-----------

## routing/bgp/vpn 
**Conditions:** !smips
**Type:** Directory

L3VPN VPNv4/VPNv6 instance configuration. Each entry exports the routes of a VRF as VPN routes with a route distinguisher and export route targets, and imports the VPN routes whose route targets are in its import list into the VRF. The VPN routes are exchanged with BGP connections that carry the VPN address family (`afi=vpnv4`), and between VRFs on the same router without a BGP session. See [VRF](./docs/user-guides/routing-and-networking-protocols/vrf/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The entry is inactive, for example because its VRF is disabled (the entry then shows the comment `vrf not active`).</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" unset="1">Name of the VPN entry. It appears in the `belongs-to` value of the routes it exports and imports.</ArgTableRow>
<ArgTableRow arg="instance" typ="enum" mandatory="1">Name of the instance this VPN is assigned to.</ArgTableRow>
<ArgTableRow arg="route-distinguisher" typ="string" mandatory="1">Route distinguisher added to the exported routes, as `<AS>:<number>`, `<AS>L:<number>` or `<IPv4 address>:<number>` (for example `65000:1`, `4200000001:1` or `1.1.1.1:111`). An AS number up to 65535 gives a type 0 RD with a 4-byte number. An AS number above 65535, or one written with `L`, gives a type 2 RD with a 2-byte number. The route distinguisher makes routes with the same prefix from different VPNs separate VPN routes, so tenants can use overlapping IP ranges. With the same value on two PEs, BGP selects one best route for a prefix that both export, and each PE prefers its own export. With a different value on each PE (per site), both routes are kept and imported into the VRF, where the other site's route waits as a candidate. RDs from MLAG pairs should be unique, too. See [Route Distinguisher and Route Target](./docs/user-guides/routing-and-networking-protocols/route-distinguisher-and-route-target/).</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" mandatory="1">Name of the VRF table that this VPN instance will use.</ArgTableRow>
<ArgTableRow arg="label-allocation-policy" typ="enum (per-vrf | per-prefix)" mandatory="1">
How MPLS labels are allocated to the exported routes.
- `per-vrf` - One label for all routes of the VRF.
- `per-prefix` - A separate label for each route.
</ArgTableRow>
<ArgTableRow arg="import.route-targets" typ="object { route-target: address (flags=R)
 }" unset="1">Route targets of the VPN routes that are imported into the VRF. A route target is `<AS>:<number>` (2-byte or 4-byte AS, with a number of 0-65535 for a 4-byte AS), `<AS>L:<number>` or `<IPv4 address>:<number>`, for example `65000:1`, `4200000001:1` or `10.0.0.1:1`. See [Route Distinguisher and Route Target](./docs/user-guides/routing-and-networking-protocols/route-distinguisher-and-route-target/).</ArgTableRow>
<ArgTableRow arg="export.route-targets" typ="object { route-target: address (flags=R)
 }" unset="1">Route targets added to the exported VPN routes, in the same format as `import.route-targets`.</ArgTableRow>
<ArgTableRow arg="import.filter-chain" typ="enum" unset="1">Name of the `routing/filter/rule` chain that filters or changes the VPN routes before they are imported into the VRF, for example to set their distance.</ArgTableRow>
<ArgTableRow arg="export.filter-select" typ="enum" unset="1">The name of the `routing/filter/select-chain` that is used to select prefixes to be exported.</ArgTableRow>
<ArgTableRow arg="export.filter-chain" typ="enum" unset="1">The name of the `routing/filter/chain` that is used to filter prefixes before exporting.</ArgTableRow>
<ArgTableRow arg="export.redistribute" typ="ubit (connected, static, rip, ospf, isis, bgp, vpn, dhcp, fantasy, modem, slaac)" unset="1">Route types of the VRF that are exported as VPN routes. Routes of other types stay in the VRF.</ArgTableRow>
</ArgTable>
