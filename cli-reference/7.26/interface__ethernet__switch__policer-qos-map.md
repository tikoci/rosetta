# policer-qos-map

> RouterOS directory reference for /interface/ethernet/switch/policer-qos-map.

-----------

## interface/ethernet/switch/policer-qos-map 
**Syscap:** musicswitch
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="invalid">Invalid: the entry is not used by the switch chip.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="dscp-for-yellow" typ="num">Policer DSCP remapping value for yellow packets.</ArgTableRow>
<ArgTableRow arg="pcp-for-yellow" typ="num">Policer PCP remapping value for yellow packets.</ArgTableRow>
<ArgTableRow arg="dei-for-yellow" typ="num">Policer DEI remapping value for yellow packets.</ArgTableRow>
<ArgTableRow arg="dscp-for-red" typ="num">Policer DSCP remapping value for red packets.</ArgTableRow>
<ArgTableRow arg="pcp-for-red" typ="num">Policer PCP remapping value for red packets.</ArgTableRow>
<ArgTableRow arg="dei-for-red" typ="num">Policer DEI remapping value for red packets.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="priority" typ="num"></ArgTableRow>
</ArgTable>
