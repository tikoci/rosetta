# power-reset

> Turns off the power of the USB port for duration, for example to restart a 3G/LTE modem without physical access. The command prints nothing. Some boards do not support USB power reset; see USB features.

-----------

## system/routerboard/usb/power-reset 
**Conditions:** !i386, !i386, !powerpc
**Type:** Command

Turns off the power of the USB port for `duration`, for example to restart a 3G/LTE modem without physical access. The command prints nothing. Some boards do not support USB power reset; see [USB features](./docs/hardware/usb-features.md#restart-a-usb-device-with-a-power-reset).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="duration" typ="time">Time during which the USB power stays off. Default: `3s`.</ArgTableRow>
<ArgTableRow arg="bus" typ="num">USB bus on which the power reset is done, on boards with several USB buses. Range: `0..3`. Default: `1`.</ArgTableRow>
</ArgTable>
