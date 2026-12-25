# show-clients

> Shows one line for each client in the connection log, with the number of times it connected, disconnected and failed to connect. show-logs lists the events.

-----------

## interface/wifi/dashboard/show-clients 
**Type:** Command

Shows one line for each client in the connection log, with the number of times it connected, disconnected and failed to connect. [`show-logs`](./docs/cli-reference/interface/wifi/dashboard/show-logs/) lists the events.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="active">The client is connected.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="multi { array-id, interface: iface_enum
 }" unset="1">Show only events of these Wi-Fi interfaces.</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr" unset="1">Show only the client with this MAC address.</ArgTableRow>
<ArgTableRow arg="bssid" typ="macAddr" unset="1">Show only events of the AP with this BSSID.</ArgTableRow>
<ArgTableRow arg="time" typ="time" unset="1">Show only events of the last period of this length, for example `6h`.</ArgTableRow>
<ArgTableRow arg="time-start" typ="date" unset="1">Show only events from this date and time on.</ArgTableRow>
<ArgTableRow arg="time-end" typ="date" unset="1">Show only events up to this date and time.</ArgTableRow>
<ArgTableRow arg="event" typ="enum (connected | disconnected | failed)" unset="1">Count only events of this type.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="address" typ="macAddr">MAC address of the client.</ArgTableRow>
<ArgTableRow arg="dhcp-address" typ="address">IP address that the client got from DHCP.</ArgTableRow>
<ArgTableRow arg="dhcp-hostname" typ="string">Host name that the client sent in its DHCP request.</ArgTableRow>
<ArgTableRow arg="last-ap" typ="macAddr">BSSID of the last AP that the client connected to.</ArgTableRow>
<ArgTableRow arg="conn" typ="num">Number of times the client connected.</ArgTableRow>
<ArgTableRow arg="disconn" typ="num">Number of times the client disconnected.</ArgTableRow>
<ArgTableRow arg="fail" typ="num">Number of failed connection attempts.</ArgTableRow>
</ArgTable>
