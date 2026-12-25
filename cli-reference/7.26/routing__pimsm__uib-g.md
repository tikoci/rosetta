# uib-g

> The upstream information base: the (\,G) entries, one for each group that receivers joined, with the Rendezvous Point (RP) of the group. The (S,G) entries are in uib-sg. These menus contain only read-only entries....

-----------

## routing/pimsm/uib-g 
**Conditions:** !smips
**Type:** Directory

The upstream information base: the (\*,G) entries, one for each group that receivers joined, with the Rendezvous Point (RP) of the group. The (S,G) entries are in [`uib-sg`](./docs/cli-reference/routing/pimsm/uib-sg/). These menus contain only read-only entries. See the [PIM-SM](./docs/user-guides/routing-and-networking-protocols/multicast/pim-sm/) page.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="R" typ="rp-local">The router itself is the Rendezvous Point (RP) for this group.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">Name of the PIM instance the multicast group is created on.</ArgTableRow>
<ArgTableRow arg="group" typ="address (flags=46i)">The multicast group address.</ArgTableRow>
<ArgTableRow arg="rp" typ="address (flags=46i)">The address of the Rendezvous Point for this group.</ArgTableRow>
<ArgTableRow arg="rpf" typ="address (flags=46i)">The Reverse Path Forwarding (RPF) neighbor towards the RP, as `address%interface`: the router that this router sends its Join messages for the group to, and the interface that leads to it.</ArgTableRow>
</ArgTable>
