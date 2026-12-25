# candidate

> Candidate bootstrap router (BSR) settings. The candidate with the highest priority becomes the BSR and distributes the RP set to all PIM routers. See the PIM-SM page.

-----------

## routing/pimsm/bsr/candidate 
**Conditions:** !smips
**Type:** Directory

Candidate bootstrap router (BSR) settings. The candidate with the highest priority becomes the BSR and distributes the RP set to all PIM routers. See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The candidate is disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The candidate is inactive.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">The PIM instance.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46i)">Address of the candidate BSR, with its interface, for example `10.0.0.1%lo`. The address must name the interface: without it, `add` fails with `address interface must be specified`.</ArgTableRow>
<ArgTableRow arg="scope4" typ="address (flags=4/)" unset="1">The IPv4 multicast range the candidate serves as BSR. Default: `224.0.0.0/4`.</ArgTableRow>
<ArgTableRow arg="scope6" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="priority" typ="num">BSR priority. The candidate with the highest priority becomes the BSR. Default: 64.</ArgTableRow>
<ArgTableRow arg="hash-mask-length" typ="num">The hash mask length that the BSR distributes with the RP set. Default: 30.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="enum (candidate | pending | elected)">State of the candidate in the candidate BSR state machine of RFC 5059: `elected` (the BSR), `candidate` or `pending`.</ArgTableRow>
</ArgTable>
