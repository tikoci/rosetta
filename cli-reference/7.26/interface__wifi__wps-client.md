# wps-client

> Gets authentication information from a WPS-enabled AP and connects to it. Takes the interface as the first argument, duration (time out when no AP is found, unlimited by default) and interval (output update interval,...

-----------

## interface/wifi/wps-client 
**Type:** Command

Gets authentication information from a WPS-enabled AP and connects to it. Takes the interface as the first argument, `duration` (time out when no AP is found, unlimited by default) and `interval` (output update interval, default 1s). See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ssid" typ="string">Connect only to APs with this SSID. Default: none.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">Connect only to the AP with this MAC address (BSSID). Default: none.</ArgTableRow>
<ArgTableRow arg="create-profile" typ="string"></ArgTableRow>
<ArgTableRow arg="dpp-uri" typ="string"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="status" typ="string">State of the WPS exchange.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID that the AP sent.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address of the AP.</ArgTableRow>
<ArgTableRow arg="manufacturer" typ="string">Manufacturer that the AP reports.</ArgTableRow>
<ArgTableRow arg="model" typ="string">Model that the AP reports.</ArgTableRow>
<ArgTableRow arg="passphrase" typ="string">Passphrase that the AP sent.</ArgTableRow>
<ArgTableRow arg="authentication" typ="string">Authentication type that the AP sent.</ArgTableRow>
<ArgTableRow arg="encryption" typ="string">Cipher that the AP sent.</ArgTableRow>
</ArgTable>
