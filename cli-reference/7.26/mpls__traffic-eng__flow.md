# flow

> RSVP-TE sessions that start, pass through or end on the router. See Traffic engineering.

-----------

## mpls/traffic-eng/flow 
**Conditions:** !smips
**Type:** Directory

RSVP-TE sessions that start, pass through or end on the router. See [Traffic engineering](./docs/user-guides/routing-and-networking-protocols/mpls/traffic-eng/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="N" typ="ingress">The router is the head end of the session.</ArgTableRow>
<ArgTableRow arg="E" typ="egress">The router is the tail end of the session.</ArgTableRow>
<ArgTableRow arg="F" typ="forwarding"></ArgTableRow>
<ArgTableRow arg="R" typ="reservation">The session has a reservation.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="vrf" typ="enum"></ArgTableRow>
<ArgTableRow arg="session" typ="string">RSVP session: destination, tunnel ID and source.</ArgTableRow>
<ArgTableRow arg="sender" typ="string">Sender of the session and its LSP ID.</ArgTableRow>
<ArgTableRow arg="label" typ="num"></ArgTableRow>
<ArgTableRow arg="out-labels" typ="multi { array-id, out-label: num
 }"></ArgTableRow>
<ArgTableRow arg="out-nexthop" typ="address (flags=46i)"></ArgTableRow>
<ArgTableRow arg="bw" typ="num">Reserved bandwidth.</ArgTableRow>
<ArgTableRow arg="style" typ="enum (unknown | shared | fixed) { unknown:0, shared:1, fixed:2 }"></ArgTableRow>
<ArgTableRow arg="psb" typ="string"></ArgTableRow>
<ArgTableRow arg="blockade" typ="string"></ArgTableRow>
<ArgTableRow arg="resv" typ="string"></ArgTableRow>
<ArgTableRow arg="rsb" typ="string"></ArgTableRow>
</ArgTable>
