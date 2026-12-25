# monitor

> Shows the PoE status of the given ports; monitor [find] shows all ports. The voltage, current, power and power pair fields appear while the port powers a PD. See PoE.

-----------

## interface/ethernet/poe/monitor 
**Syscap:** (poe or poe-in)
**Type:** Command

Shows the PoE status of the given ports; `monitor [find]` shows all ports. The voltage, current, power and power pair fields appear while the port powers a PD. See [PoE](./docs/hardware/poe-out.md).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the interface.</ArgTableRow>
<ArgTableRow arg="port-type" typ="enum (poe-out | poe-in | poe-in/poe-out) { poe-out:0, poe-in:1, poe-in/poe-out:2 }" syscap="(poe or poe-in)">Whether the interface is capable of PoE out, PoE in, or both (`poe-out`, `poe-in`, `poe-in/poe-out`).</ArgTableRow>
<ArgTableRow arg="poe-out" typ="enum (off | auto-on | forced-on | forced-on-a | forced-on-bt) { off:0, auto-on:1, forced-on:2, forced-on-a:3, forced-on-bt:4 }" syscap="poe">The configured PoE out mode.</ArgTableRow>
<ArgTableRow arg="poe-voltage" typ="enum (auto | low | high) { auto:0, low:1, high:2 }" syscap="poe">PoE out voltage selection (`auto`, `low`, `high`). Shown only on PSEs with switchable voltage modes.</ArgTableRow>
<ArgTableRow arg="poe-out-status" typ="enum (disabled | waiting-for-load | powered-on | overload | short-circuit | voltage-too-low | current-too-low | power-cycle | voltage-too-high | controller-error | controller-upgrade | voltage-on-poe-in | no-valid-PSU | controller-init | low-voltage-too-low | lldp-power-off | low-voltage-pd-detected) { disabled:1, waiting-for-load:2, powered-on:3, overload:4, short-circuit:5, voltage-too-low:6, current-too-low:7, power-cycle:8, voltage-too-high:9, controller-error:10, controller-upgrade:11, voltage-on-poe-in:12, no-valid-PSU:13, controller-init:14, low-voltage-too-low:15, lldp-power-off:16, low-voltage-pd-detected:17 }">Current PoE out status of the port, for example `powered-on`, `waiting-for-load`, `short-circuit`, `disabled` (`poe-out=off`) or `power-cycle` (during a power cycle; the log calls it `power_reset`). Every status is explained in [PoE out statuses](./docs/hardware/poe-out.md#poe-out-statuses).</ArgTableRow>
<ArgTableRow arg="poe-out-voltage" typ="num">Voltage applied to the PD.</ArgTableRow>
<ArgTableRow arg="poe-out-current" typ="num">Current (mA) drawn by the PD.</ArgTableRow>
<ArgTableRow arg="poe-out-power" typ="num">Power consumption of the PD.</ArgTableRow>
<ArgTableRow arg="poe-out-power-pair" typ="enum (b | a | bt) { b:0, a:1, bt:2 }">
Pairs on which the PSE delivers power to the PD:
- `a` - 1,2 (+) 3,6 (-).
- `b` - 4,5 (+) 7,8 (-).
- `bt` - All 4 pairs.
</ArgTableRow>
<ArgTableRow arg="power-cycle-host-alive" typ="bool">Whether the monitored host is reachable. Shown when the power-cycle ping watchdog is enabled.</ArgTableRow>
<ArgTableRow arg="power-cycle-after" typ="time">Time after which the port will be power-cycled. Shown when the power-cycle ping watchdog is enabled.</ArgTableRow>
</ArgTable>
