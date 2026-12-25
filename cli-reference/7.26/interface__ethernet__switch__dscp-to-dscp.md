# dscp-to-dscp

> The global DSCP to DSCP mapping table is used for mapping from the packet's original DSCP to the new DSCP value configured in the table.

-----------

## interface/ethernet/switch/dscp-to-dscp 
**Syscap:** musicswitch
**Type:** Directory

The global DSCP to DSCP mapping table is used for mapping from the packet's original DSCP to the new DSCP value configured in the table.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="invalid">Invalid: the entry is not used by the switch chip.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="new-dscp" typ="num">The new value of DSCP for the DSCP to DSCP mapping entry.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="original-dscp" typ="num">Original DSCP value of the packet.</ArgTableRow>
<ArgTableRow arg="hex" typ="num">The same DSCP value in hexadecimal.</ArgTableRow>
</ArgTable>
