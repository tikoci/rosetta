# sta

> RouterOS directory reference for /interface/wifi/easymesh/sta.

-----------

## interface/wifi/easymesh/sta 
**Type:** Directory

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="almac" typ="macAddr">AL MAC address (IEEE 1905.1) of the device that the station is connected to.</ArgTableRow>
<ArgTableRow arg="bssid" typ="macAddr">BSSID that the station is connected to.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID that the station is connected to.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the station.</ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time since association.</ArgTableRow>
<ArgTableRow arg="last-activity" typ="time">Time since the last data exchange with the station.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal strength of the station in dBm.</ArgTableRow>
<ArgTableRow arg="backhaul" typ="bool">Whether the station is the backhaul link of an agent.</ArgTableRow>
<ArgTableRow arg="tx-rate" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-rate" typ="num"></ArgTableRow>
<ArgTableRow arg="tx-bits-per-second" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-bits-per-second" typ="num"></ArgTableRow>
</ArgTable>
