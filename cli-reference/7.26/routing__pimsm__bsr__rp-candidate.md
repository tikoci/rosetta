# rp-candidate

> Candidate rendezvous point (RP) settings. A candidate RP announces itself to the bootstrap router (BSR), which puts it into the RP set it sends to all PIM routers. See the PIM-SM page.

-----------

## routing/pimsm/bsr/rp-candidate 
**Conditions:** !smips
**Type:** Directory

Candidate rendezvous point (RP) settings. A candidate RP announces itself to the bootstrap router (BSR), which puts it into the RP set it sends to all PIM routers. See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The candidate is disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The candidate is inactive.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">The PIM instance.</ArgTableRow>
<ArgTableRow arg="group" typ="address (flags=46/)">The multicast group range the candidate serves as RP. Default: `224.0.0.0/4`.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46i)">Address of the candidate RP, with its interface, for example `10.0.0.1%lo`. The address must name the interface.</ArgTableRow>
<ArgTableRow arg="priority" typ="num">RP priority. For the same group range, the routers use the candidate with the lowest priority value. Default: 192.</ArgTableRow>
<ArgTableRow arg="holdtime" typ="num">How long the BSR keeps the candidate in the RP set without a new announcement, in seconds. The `rp.timeout` in [`rp-set`](./docs/cli-reference/routing/pimsm/bsr/rp-set/) counts it down. Range: 150..65535.</ArgTableRow>
</ArgTable>
