# power-cycle

> Turns off PoE out power on the given PoE out port for duration, then turns it on again. During the power cycle, the monitor shows poe-out-status: power-cycle and the log a powerreset warning. See PoE.

-----------

## interface/ethernet/poe/power-cycle 
**Syscap:** (poe or poe-in)
**Type:** Command

Turns off PoE out power on the given PoE out port for `duration`, then turns it on again. During the power cycle, the monitor shows `poe-out-status: power-cycle` and the log a `power_reset` warning. See [PoE](./docs/hardware/poe-out.md).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="duration" typ="time">How long the power stays off. Range: `0s..1m`. Default: `5s`.</ArgTableRow>
</ArgTable>
