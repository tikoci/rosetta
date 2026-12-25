# bss

> RouterOS directory reference for /interface/wifi/easymesh/bss.

-----------

## interface/wifi/easymesh/bss 
**Type:** Directory

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="active">The BSS is active.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="almac" typ="macAddr">AL MAC address (IEEE 1905.1) of the device that provides the BSS.</ArgTableRow>
<ArgTableRow arg="radio-mac" typ="macAddr">MAC address of the radio.</ArgTableRow>
<ArgTableRow arg="bssid" typ="macAddr">BSSID of the BSS.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID of the BSS.</ArgTableRow>
<ArgTableRow arg="fronthaul" typ="bool">Whether clients connect to this BSS.</ArgTableRow>
<ArgTableRow arg="backhaul" typ="bool">Whether agents connect to this BSS.</ArgTableRow>
<ArgTableRow arg="utilization" typ="num">Utilization of the channel.</ArgTableRow>
<ArgTableRow arg="branch-utilization" typ="num"></ArgTableRow>
<ArgTableRow arg="sta-count" typ="num">Number of connected clients and backhaul stations.</ArgTableRow>
<ArgTableRow arg="opclass" typ="num" unset="1">Global operating class of the channel, for example `128` for an 80 MHz channel in the 5 GHz band.</ArgTableRow>
<ArgTableRow arg="primary-chan" typ="num" unset="1">Number of the primary 20 MHz channel.</ArgTableRow>
<ArgTableRow arg="ieee-chan" typ="num" unset="1">Number of the whole channel, for example `138` for the 80 MHz channel with the primary channel 136.</ArgTableRow>
<ArgTableRow arg="width" typ="enum ()" unset="1">Channel width.</ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time since the BSS started.</ArgTableRow>
</ArgTable>
