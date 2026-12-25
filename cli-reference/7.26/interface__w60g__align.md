# align

> Shows the state of the link while you align the devices. The devices exchange frames more often than in normal operation, and the values are refreshed faster. The link is lost for a few seconds when the devices enter...

-----------

## interface/w60g/align 
**Syscap:** 60ghz
**Package:** wireless-rep
**Type:** Command

Shows the state of the link while you align the devices. The devices exchange frames more often than in normal operation, and the values are refreshed faster. The link is lost for a few seconds when the devices enter this mode.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="connected" typ="bool">Whether the link is up.</ArgTableRow>
<ArgTableRow arg="frequency" typ="num">Frequency of the link in MHz.</ArgTableRow>
<ArgTableRow arg="remote-address" typ="multi { array-id, remote-address: macAddr
 }">MAC address of the device at the other end. An access point shows one value for each connected station.</ArgTableRow>
<ArgTableRow arg="tx-mcs" typ="multi { array-id, tx-mcs: num
 }">Modulation and coding scheme used for transmission.</ArgTableRow>
<ArgTableRow arg="tx-phy-rate" typ="multi { array-id, tx-phy-rate: num
 }">Data rate of the radio link for transmission.</ArgTableRow>
<ArgTableRow arg="signal" typ="multi { array-id, signal: num
 }">Signal quality index. A higher value is better.</ArgTableRow>
<ArgTableRow arg="rssi" typ="multi { array-id, rssi: num
 }">Received signal strength in dBm.</ArgTableRow>
<ArgTableRow arg="10s-average-rssi" typ="multi { array-id, 10s-average-rssi: num
 }">Average received signal strength over the last 10 seconds in dBm.</ArgTableRow>
<ArgTableRow arg="tx-sector" typ="multi { array-id, tx-sector: num
 }">Radiation pattern that beamforming selected.</ArgTableRow>
<ArgTableRow arg="tx-sector-info" typ="multi { array-id, tx-sector-info: string
 }">Information about the selected radiation pattern. Shows the direction to the center, the point with the highest theoretical output power.</ArgTableRow>
<ArgTableRow arg="distance" typ="multi { array-id, distance: num
 }">Measured distance to the other device.</ArgTableRow>
<ArgTableRow arg="baseband-temperature" typ="num">Temperature of the baseband chip in degrees Celsius.</ArgTableRow>
<ArgTableRow arg="rf-temperature" typ="multi { array-id, rf-temperature: num
 }">Temperature of the radio module in degrees Celsius.</ArgTableRow>
<ArgTableRow arg="tx-packet-error-rate" typ="num">Share of transmitted packets with errors.</ArgTableRow>
</ArgTable>
