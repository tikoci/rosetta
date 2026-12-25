# registration-table

> Clients associated with the Wi-Fi interfaces, with signal, rates and counters. Removing an entry de-authenticates the client, which then reassociates. See WiFi.

-----------

## interface/wifi/registration-table 
**Type:** Directory

Clients associated with the Wi-Fi interfaces, with signal, rates and counters. Removing an entry de-authenticates the client, which then reassociates. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="authorized">The client has authenticated successfully.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum">Interface the client is associated with.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID the client is connected to.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the client.</ArgTableRow>
<ArgTableRow arg="dhcp-address" typ="address">IP address that the client got from DHCP.</ArgTableRow>
<ArgTableRow arg="dhcp-hostname" typ="string">Host name that the client sent in its DHCP request.</ArgTableRow>
<ArgTableRow arg="uptime" typ="time">Time since association.</ArgTableRow>
<ArgTableRow arg="last-activity" typ="time">Time since the last data the interface sent to or received from the client.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal strength (dBm) received from the client.</ArgTableRow>
<ArgTableRow arg="signal-per-link" typ="multi { array-id, signal-l: num
 }">Signal strength (dBm) on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="auth-type" typ="enum (wpa2-eap | wpa2-psk | ft-eap | ft-wpa2-psk | wpa3-eap | wpa2-psk-sha2 | wpa3-psk | wpa3-psk-gd | ft-wpa3-psk | ft-wpa3-psk-gd | wpa3-eap-192 | ft-wpa3-eap-192 | owe | wpa-eap | wpa-psk | dpp)">Authentication type the client uses.</ArgTableRow>
<ArgTableRow arg="mfp" typ="bool">Whether the connection uses management frame protection.</ArgTableRow>
<ArgTableRow arg="band" typ="multi { array-id, band: enum ()
 }">Band of each link of the client, for example `6ghz-be,2ghz-be,5ghz-be` for a Multi-Link Operation client on three bands.</ArgTableRow>
<ArgTableRow arg="mld-interfaces" typ="multi { array-id, iface: iface_enum
 }">Radio interfaces of the links of a Multi-Link Operation client; its `interface` is then the MLD interface.</ArgTableRow>
<ArgTableRow arg="mld-link-addresses" typ="multi { array-id, addr: macAddr
 }">MAC address of a Multi-Link Operation client on each of its links.</ArgTableRow>
<ArgTableRow arg="tx-rate" typ="num">Bitrate for transmitting to the client.</ArgTableRow>
<ArgTableRow arg="rx-rate" typ="num">Bitrate of transmissions received from the client.</ArgTableRow>
<ArgTableRow arg="tx-rate-per-link" typ="multi { array-id, tx-l-rate: num
 }">Bitrate for transmitting to the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="rx-rate-per-link" typ="multi { array-id, rx-l-rate: num
 }">Bitrate of transmissions received from the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="packets" typ="composite { tx: num
, rx: num
 }">Packets transmitted to and received from the client.</ArgTableRow>
<ArgTableRow arg="tx-packets-per-link" typ="multi { array-id, tx-l-packets: num
 }">Packets transmitted to the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="rx-packets-per-link" typ="multi { array-id, rx-l-packets: num
 }">Packets received from the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="bytes" typ="composite { tx: num
, rx: num
 }">Bytes transmitted to and received from the client.</ArgTableRow>
<ArgTableRow arg="tx-bytes-per-link" typ="multi { array-id, tx-l-bytes: num
 }">Bytes transmitted to the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="rx-bytes-per-link" typ="multi { array-id, rx-l-bytes: num
 }">Bytes received from the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="tx-bits-per-second" typ="num">Current rate of data sent to the client.</ArgTableRow>
<ArgTableRow arg="rx-bits-per-second" typ="num">Current rate of data received from the client.</ArgTableRow>
<ArgTableRow arg="tx-bits-per-second-per-link" typ="multi { array-id, tx-l-bps: num
 }">Current rate of data sent to the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="rx-bits-per-second-per-link" typ="multi { array-id, rx-l-bps: num
 }">Current rate of data received from the client on each link. Only for clients that use Multi-Link Operation (MLO).</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num">VLAN of the client's traffic, assigned by the AP or by RADIUS.</ArgTableRow>
<ArgTableRow arg="eap-identity" typ="string">EAP identity of the client.</ArgTableRow>
<ArgTableRow arg="eap-username" typ="string"></ArgTableRow>
</ArgTable>
