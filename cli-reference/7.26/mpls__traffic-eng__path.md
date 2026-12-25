# path

> Paths for TE tunnels: a dynamic path that the head end calculates with CSPF, or a list of explicit hops. See Traffic engineering.

-----------

## mpls/traffic-eng/path 
**Conditions:** !smips
**Type:** Directory

Paths for TE tunnels: a dynamic path that the head end calculates with CSPF, or a list of explicit hops. See [Traffic engineering](./docs/user-guides/routing-and-networking-protocols/mpls/traffic-eng/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the path, used in the tunnel's `primary-path` and `secondary-paths`.</ArgTableRow>
<ArgTableRow arg="use-cspf" typ="bool" unset="1">Whether the head end calculates the path with CSPF from the TE information of OSPF.</ArgTableRow>
<ArgTableRow arg="setup-priority" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="holding-priority" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="record-route" typ="bool" unset="1">Whether the tunnel records the route and the labels of each hop (`RecRoute` in the tunnel's `primary` field).</ArgTableRow>
<ArgTableRow arg="affinity-include-all" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="affinity-include-any" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="affinity-exclude" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="reoptimize-interval" typ="time" unset="1">How often the head end recalculates a CSPF path and moves the tunnel to a better path. If not set, a tunnel that is up stays on its path.</ArgTableRow>
<ArgTableRow arg="hops" typ="multi { array-id, array-id, hop: super { address: address (flags=46)
, [strict] /enum (loose | strict)
 }
 }" unset="1">Explicit hops, each an address followed by `/strict` (the next hop must be this directly connected address) or `/loose`, for example `10.0.12.1/strict,10.0.14.2/strict`.</ArgTableRow>
</ArgTable>
