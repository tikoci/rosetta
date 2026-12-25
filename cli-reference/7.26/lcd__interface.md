# interface

> Interfaces that the LCD screens show, with their slideshow time and graph scale. See LCD touchscreen.

-----------

## lcd/interface 
**Conditions:** !smips
**Syscap:** lcd
**Type:** Directory

Interfaces that the LCD screens show, with their slideshow time and graph scale. See [LCD touchscreen](./docs/hardware/lcd-touchscreen/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default">Built-in entry of a physical interface. It cannot be removed.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">The interface of the entry is not present, for example the wireless interface when its package is not installed.</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The interface is left out of the Stat Slideshow.</ArgTableRow>
<ArgTableRow arg="D" typ="displayed">The interface that the Stats screen shows. Set it with `/lcd/interface/display`.</ArgTableRow>
<ArgTableRow arg="W" typ="default-wireless">The default wireless interface. Set it with `/lcd/interface/default-wireless`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Interface that the entry is for. Physical interfaces have built-in entries; up to 10 other interfaces can be added.</ArgTableRow>
<ArgTableRow arg="timeout" typ="time">How long the interface is shown in the Stat Slideshow. Range: 1s..1m. Default: 10s.</ArgTableRow>
<ArgTableRow arg="max-speed" typ="num" mandatory="1">Speed used to calculate bandwidth usage in the All Interface graphs and Interface screens. Required when you add an interface. Default for the built-in entries: auto.</ArgTableRow>
</ArgTable>
