# monitor

> Shows the current state of the link to one station.

-----------

## interface/w60g/station/monitor 
**Syscap:** 60ghz
**Package:** wireless-rep
**Type:** Command

Shows the current state of the link to one station.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="connected" typ="bool">Whether the link is up.</ArgTableRow>
<ArgTableRow arg="remote" typ="macAddr">MAC address of the station.</ArgTableRow>
<ArgTableRow arg="tx-mode" typ="enum (dmg | edmg-cb1 | edmg-cb2 | edmg-cb1-long-ldpc | edmg-cb2-long-ldpc) { dmg:0, edmg-cb1:1, edmg-cb2:2, edmg-cb1-long-ldpc:3, edmg-cb2-long-ldpc:4 }"></ArgTableRow>
<ArgTableRow arg="tx-mcs" typ="num">Modulation and coding scheme used for transmission.</ArgTableRow>
<ArgTableRow arg="tx-phy-rate" typ="num">Data rate of the radio link for transmission.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal quality index. A higher value is better.</ArgTableRow>
<ArgTableRow arg="rssi" typ="num">Received signal strength in dBm.</ArgTableRow>
<ArgTableRow arg="tx-sector" typ="num">Radiation pattern that beamforming selected.</ArgTableRow>
<ArgTableRow arg="tx-sector-info" typ="string">Information about the selected radiation pattern. Shows the direction to the center, the point with the highest theoretical output power.</ArgTableRow>
<ArgTableRow arg="distance" typ="num">Measured distance to the other device.</ArgTableRow>
</ArgTable>
