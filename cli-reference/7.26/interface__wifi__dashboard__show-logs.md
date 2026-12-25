# show-logs

> Shows the log of client connections: when each client connected, disconnected or failed to connect, on which AP and with which signal. The newest event is first.

-----------

## interface/wifi/dashboard/show-logs 
**Type:** Command

Shows the log of client connections: when each client connected, disconnected or failed to connect, on which AP and with which signal. The newest event is first.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="multi { array-id, interface: iface_enum
 }" unset="1">Show only events of these Wi-Fi interfaces.</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr" unset="1">Show only the client with this MAC address.</ArgTableRow>
<ArgTableRow arg="bssid" typ="macAddr" unset="1">Show only events of the AP with this BSSID.</ArgTableRow>
<ArgTableRow arg="time" typ="time" unset="1">Show only events of the last period of this length, for example `6h`.</ArgTableRow>
<ArgTableRow arg="time-start" typ="date" unset="1">Show only events from this date and time on.</ArgTableRow>
<ArgTableRow arg="time-end" typ="date" unset="1">Show only events up to this date and time.</ArgTableRow>
<ArgTableRow arg="event" typ="enum (connected | disconnected | failed)" unset="1">Show only events of this type.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="time" typ="date">Date and time of the event.</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr">MAC address of the client.</ArgTableRow>
<ArgTableRow arg="event" typ="enum (connected | disconnected | failed)">What happened: the client connected, disconnected or failed to connect.</ArgTableRow>
<ArgTableRow arg="bssid" typ="macAddr">BSSID of the AP.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal strength of the client in dBm.</ArgTableRow>
<ArgTableRow arg="auth-type" typ="enum (wpa2-eap | wpa2-psk | ft-eap | ft-wpa2-psk | wpa3-eap | wpa2-psk-sha2 | wpa3-psk | wpa3-psk-gd | ft-wpa3-psk | ft-wpa3-psk-gd | wpa3-eap-192 | ft-wpa3-eap-192 | owe | wpa-eap | wpa-psk | dpp)">Authentication type that the client used.</ArgTableRow>
<ArgTableRow arg="tx-bytes" typ="num"></ArgTableRow>
<ArgTableRow arg="rx-bytes" typ="num"></ArgTableRow>
<ArgTableRow arg="reason" typ="string">Reason of the event.</ArgTableRow>
</ArgTable>
