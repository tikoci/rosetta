# repartition

> Reboot the router and reformat the NAND into the given number of partitions, leaving only the active partition. See Partitions for the size limits.

-----------

## partitions/repartition 
**Conditions:** !i386, !smips, !mmips
**Syscap:** partitions
**Type:** Command

Reboot the router and reformat the NAND into the given number of partitions, leaving only the active partition. See [Partitions](./docs/system-information-and-utilities/partitions/) for the size limits.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="partitions" typ="num">Number of partitions, `1..8`.</ArgTableRow>
</ArgTable>
