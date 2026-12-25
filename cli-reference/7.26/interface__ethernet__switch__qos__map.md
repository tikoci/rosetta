# map

> Priority-to-profile mapping tables for trusted packets. All switch chips have one built-in map, default. Some models also allow user-defined maps, assigned to switch ports with the map property of QoS port:

-----------

## interface/ethernet/switch/qos/map 
**Syscap:** rbswitch and crs_prestera
**Type:** Directory

Priority-to-profile mapping tables for trusted packets. All switch chips have one built-in map, **default**. Some models also allow user-defined maps, assigned to switch ports with the `map` property of [QoS port](./docs/cli-reference/interface/ethernet/switch/qos/port.md):

- Devices based on the **Marvell Prestera 98DX224S**, **98DX226S** or **98DX3236** switch chips support only the default map. On 98DX3236, a user-defined map stays inactive (`I` flag).
- Devices based on the **Marvell Prestera 98DX8xxx** and **98DX4xxx** switch chips, and **98DX325x** devices, support up to 12 maps (the default and 11 user-defined).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default">Built-in default entry.</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="H" typ="hw-offloaded">The entry is offloaded to the switch chip.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The entry is inactive.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">The user-defined name of the mapping table.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="hw-id" typ="num">ID of the entry in the switch chip.</ArgTableRow>
</ArgTable>
