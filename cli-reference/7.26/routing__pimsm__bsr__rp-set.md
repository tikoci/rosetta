# rp-set

> The RP set: the candidate RPs that the bootstrap router (BSR) distributes, per group range. Read-only. See the PIM-SM page.

-----------

## routing/pimsm/bsr/rp-set 
**Conditions:** !smips
**Type:** Directory

The RP set: the candidate RPs that the bootstrap router (BSR) distributes, per group range. Read-only. See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">The PIM instance.</ArgTableRow>
<ArgTableRow arg="group" typ="address (flags=46/v)">The multicast group range.</ArgTableRow>
<ArgTableRow arg="rp.address" typ="object { address: address (flags=46)
 }">The addresses of the candidate RPs for the group range.</ArgTableRow>
<ArgTableRow arg="rp.priority" typ="object { priority: num
 }">The priority of each candidate RP, in the order of `rp.address`. The lowest value is preferred.</ArgTableRow>
<ArgTableRow arg="rp.timeout" typ="object { timeout: time
 }">The time left until each candidate RP is removed from the set, unless the BSR receives a new announcement from it.</ArgTableRow>
</ArgTable>
