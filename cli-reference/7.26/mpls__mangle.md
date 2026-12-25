# mangle

> Rules that match MPLS packets by their EXP bits, add a packet mark for a queue tree and change the EXP bits. For an EXP value and chain, all matching rules apply at once, based on the EXP value the packet arrived...

-----------

## mpls/mangle 
**Type:** Directory

Rules that match MPLS packets by their EXP bits, add a packet mark for a queue tree and change the EXP bits. For an EXP value and chain, all matching rules apply at once, based on the EXP value the packet arrived with, and each action can be set by one rule only. See [EXP bit and MPLS queuing](./docs/user-guides/routing-and-networking-protocols/mpls/exp-bit-and-mpls-queuing/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="chain" typ="ubit (forward, output)" unset="1">
- `forward` - Packets the router label-switches.
- `output` - Packets the router sends after it added the label.
</ArgTableRow>
<ArgTableRow arg="exp" typ="ubit (0, 1, 2, 3, 4, 5, 6, 7)" unset="1">EXP values (0 to 7) the rule matches, in the top label as the packet arrived.</ArgTableRow>
<ArgTableRow arg="set-exp" typ="enum (0 | 1 | 2 | 3 | 4 | 5 | 6 | 7) { 0:0, 1:1, 2:2, 3:3, 4:4, 5:5, 6:6, 7:7 }" unset="1">New EXP value of the label.</ArgTableRow>
<ArgTableRow arg="set-mark" typ="enum" unset="1">Packet mark to add. A queue tree with an interface as the parent can queue the marked packets.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="packets" typ="num">Number of packets the rule matched.</ArgTableRow>
</ArgTable>
