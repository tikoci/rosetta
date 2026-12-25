# bsr

> The bootstrap router (BSR) that this router knows for each scope: itself when it is the elected BSR, or the BSR learned from bootstrap messages. Read-only. Configure candidates in candidate and rp-candidate. See the...

-----------

## routing/pimsm/bsr 
**Conditions:** !smips
**Type:** Directory

The bootstrap router (BSR) that this router knows for each scope: itself when it is the elected BSR, or the BSR learned from bootstrap messages. Read-only. Configure candidates in [`candidate`](./docs/cli-reference/routing/pimsm/bsr/candidate/) and [`rp-candidate`](./docs/cli-reference/routing/pimsm/bsr/rp-candidate/). See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="D" typ="dynamic">The entry is dynamic. All entries in this menu are dynamic.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">The PIM instance.</ArgTableRow>
<ArgTableRow arg="scope4" typ="address (flags=4/)" unset="1">The IPv4 multicast range the BSR serves, for example `224.0.0.0/4`.</ArgTableRow>
<ArgTableRow arg="scope6" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46)">The address of the BSR.</ArgTableRow>
<ArgTableRow arg="priority" typ="num">The BSR priority. Among the candidates, the one with the highest priority becomes the BSR.</ArgTableRow>
<ArgTableRow arg="hash-mask-length" typ="num">The hash mask length the BSR distributes. The routers use it to map groups to the RPs of the RP set.</ArgTableRow>
<ArgTableRow arg="state" typ="enum (accept-any | accept-preferred | candidate | pending | elected)">
State of the BSR election on this router.
- `elected` - This router is the BSR.
- `candidate` - This router is a candidate BSR, and another candidate is the BSR.
- `accept-preferred` - This router is not a candidate, and it accepts the bootstrap messages of the preferred BSR.
- `pending` - The Pending state of the candidate BSR state machine of RFC 5059.
- `accept-any` - The Accept Any state of the non-candidate BSR state machine of RFC 5059.
</ArgTableRow>
</ArgTable>
