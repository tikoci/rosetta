# session

> BFD sessions started by BGP (use-bfd), OSPF (use-bfd), RIP (use-bfd) and static routes (check-gateway=bfd). Each user runs its own session, also to the same neighbor. The list is read-only. See BFD.

-----------

## routing/bfd/session 
**Type:** Directory

BFD sessions started by BGP (`use-bfd`), OSPF (`use-bfd`), RIP (`use-bfd`) and static routes (`check-gateway=bfd`). Each user runs its own session, also to the same neighbor. The list is read-only. See [BFD](./docs/user-guides/routing-and-networking-protocols/unicast/bfd/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="U" typ="up">The session is up.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The session is not allowed by `/routing/bfd/configuration`. The comment says why: `BFD forbidden for interface` (single-hop) or `BFD forbidden for destination address` (multihop).</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="multihop" typ="bool">`yes` for a multihop session (UDP port 4784), `no` for a single-hop session (UDP port 3784).</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum">VRF of the session.</ArgTableRow>
<ArgTableRow arg="remote-address" typ="address (flags=46i)">Address of the neighbor, with the interface for a single-hop session (`10.0.12.2%ether2`).</ArgTableRow>
<ArgTableRow arg="local-address" typ="address (flags=46i)">Local address of the session.</ArgTableRow>
<ArgTableRow arg="state" typ="enum (admin-down | down | init | up)">
BFD state of the session:
- `up` - Both routers receive each other's packets.
- `init` - This router receives packets, but the neighbor does not see this router's packets.
- `down` - The session is not up, for example because no packets arrive from the neighbor.
- `admin-down` - The AdminDown state of RFC 5880.
</ArgTableRow>
<ArgTableRow arg="state-changes" typ="num">Number of state changes of the session.</ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time since the session came up.</ArgTableRow>
<ArgTableRow arg="desired-tx-interval" typ="time">This router's desired transmit interval, from `min-tx` of the configuration entry.</ArgTableRow>
<ArgTableRow arg="actual-tx-interval" typ="time">Interval at which this router sends control packets: the larger of `desired-tx-interval` and `remote-min-rx` while the session is up, 1 second while it is not.</ArgTableRow>
<ArgTableRow arg="required-min-rx" typ="time">This router's required minimum receive interval, from `min-rx` of the configuration entry.</ArgTableRow>
<ArgTableRow arg="remote-min-rx" typ="time">The neighbor's required minimum receive interval.</ArgTableRow>
<ArgTableRow arg="remote-min-tx" typ="time">The neighbor's desired transmit interval (its `min-tx`).</ArgTableRow>
<ArgTableRow arg="multiplier" typ="num">This router's detection multiplier, from the configuration entry. The neighbor uses it for its detection time.</ArgTableRow>
<ArgTableRow arg="hold-time" typ="time">Detection time of this router: the neighbor's multiplier times the larger of `required-min-rx` and `remote-min-tx`. When no packet arrives for this time, the session goes down.</ArgTableRow>
<ArgTableRow arg="packets-rx" typ="num">Number of control packets received from the neighbor.</ArgTableRow>
<ArgTableRow arg="packets-tx" typ="num">Number of control packets sent to the neighbor.</ArgTableRow>
</ArgTable>
