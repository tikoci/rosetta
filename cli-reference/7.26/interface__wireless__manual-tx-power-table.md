# manual-tx-power-table

> RouterOS directory reference for /interface/wireless/manual-tx-power-table.

-----------

## interface/wireless/manual-tx-power-table 
**Package:** wireless-rep
**Type:** Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="manual-tx-powers" typ="multi { array-id, array-id, manual-tx-power: composite { rate: enum ()
, tx-power: num [-30 .. 40]
 }
 }"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the wireless interface to which tx powers will be applied.</ArgTableRow>
</ArgTable>
