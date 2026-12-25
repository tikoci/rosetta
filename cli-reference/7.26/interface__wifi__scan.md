# scan

> Scans for access points and lists the ones it finds, with SSID, channel, security and signal. Takes the same parameters as frequency-scan: the interface, duration and freeze-frame-interval. See WiFi.

-----------

## interface/wifi/scan 
**Type:** Command

Scans for access points and lists the ones it finds, with SSID, channel, security and signal. Takes the same parameters as `frequency-scan`: the interface, `duration` and `freeze-frame-interval`. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="active">Beacons from the AP arrived in the last 30 seconds.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="rounds" typ="num">Number of passes over the scanned frequencies before the command exits.</ArgTableRow>
<ArgTableRow arg="save-file" typ="string">Name of a file to save the output to.</ArgTableRow>
<ArgTableRow arg="frequency" typ="object" unset="1">Frequencies to scan, in the same format as `frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/). Default: all supported frequencies.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="address" typ="macAddr">MAC address (BSSID) of the AP.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID of the AP.</ArgTableRow>
<ArgTableRow arg="channel" typ="string">Control channel frequency of the AP, its wireless standards and its control and extension channel layout.</ArgTableRow>
<ArgTableRow arg="security" typ="multi { array-id, auth-type: enum (wpa2-eap | wpa2-psk | ft-eap | ft-wpa2-psk | wpa3-eap | wpa2-psk-sha2 | wpa3-psk | wpa3-psk-gd | ft-wpa3-psk | ft-wpa3-psk-gd | wpa3-eap-192 | ft-wpa3-eap-192 | owe | wpa-eap | wpa-psk | dpp)
 }">Authentication types the AP offers.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal strength of the AP's beacons in dBm.</ArgTableRow>
<ArgTableRow arg="nf" typ="num">Noise floor of the channel in dBm.</ArgTableRow>
<ArgTableRow arg="sta-count" typ="num">Number of clients associated with the AP. Shown only when the AP includes it in its beacons.</ArgTableRow>
</ArgTable>
