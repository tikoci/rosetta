# neighbor

> Routers from which this router receives RIP updates. Read-only. To send updates as unicast to a router, add it in /routing/rip/static-neighbor. See RIP.

-----------

## routing/rip/neighbor 
**Type:** Directory

Routers from which this router receives RIP updates. Read-only. To send updates as unicast to a router, add it in `/routing/rip/static-neighbor`. See [RIP](./docs/user-guides/routing-and-networking-protocols/unicast/rip/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="D" typ="dynamic">Neighbors are dynamic: a router appears when its updates arrive.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">RIP instance that receives the neighbor's updates.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46i)">Address of the neighbor with the interface, for example `10.0.12.2%ether2`.</ArgTableRow>
<ArgTableRow arg="routes" typ="num">Number of routes received from the neighbor. Can be 0, for example when the neighbor has no routes to advertise.</ArgTableRow>
<ArgTableRow arg="packets-total" typ="num">Number of RIP packets received from the neighbor.</ArgTableRow>
<ArgTableRow arg="packets-bad" typ="num"></ArgTableRow>
<ArgTableRow arg="entries-bad" typ="num"></ArgTableRow>
<ArgTableRow arg="last-update" typ="time">Time from last update.</ArgTableRow>
</ArgTable>
