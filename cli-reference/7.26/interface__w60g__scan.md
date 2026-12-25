# scan

> Searches for access points on the frequencies that the interface supports. The link of the interface is down during the scan.

-----------

## interface/w60g/scan 
**Syscap:** 60ghz
**Package:** wireless-rep
**Type:** Command

Searches for access points on the frequencies that the interface supports. The link of the interface is down during the scan.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="R" typ="routeros">The access point runs RouterOS.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="address" typ="macAddr">MAC address of the access point.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">Name of the wireless network.</ArgTableRow>
<ArgTableRow arg="frequency" typ="string">Frequency of the access point in MHz.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal quality index. A higher value is better.</ArgTableRow>
<ArgTableRow arg="rssi" typ="num">Received signal strength in dBm.</ArgTableRow>
</ArgTable>
