# radio

> Radios of this router (and of CAPs on a CAPsMAN) and their capabilities: bands, channels, chains, ciphers and limits. The applied country changes the channel lists. Use print detail to see them all. See WiFi.

-----------

## interface/wifi/radio 
**Type:** Directory

Radios of this router (and of CAPs on a CAPsMAN) and their capabilities: bands, channels, chains, ciphers and limits. The applied country changes the channel lists. Use `print detail` to see them all. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="L" typ="local">local</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="cap" typ="string">On a CAPsMAN, the CAP that the radio belongs to.</ArgTableRow>
<ArgTableRow arg="radio-mac" typ="macAddr">MAC address of the radio. Provisioning rules and interfaces use it to match the radio.</ArgTableRow>
<ArgTableRow arg="tx-chains" typ="ubit ()">Chains of the radio that can transmit.</ArgTableRow>
<ArgTableRow arg="rx-chains" typ="ubit ()">Chains of the radio that can receive.</ArgTableRow>
<ArgTableRow arg="bands" typ="object { band: composite { band-band: enum ()
, band-widths: ubit (20mhz, 20/40mhz, 20/40/80mhz, 20/40/80/160mhz, 20/40/80+80mhz, 20/40/80/160/320mhz, 1mhz, 1/2mhz, 1/2/4mhz, 1/2/4/8mhz, 1/2/4/8/16mhz, 1080mhz, 2160mhz)
 }
 }">Supported bands, wireless standards and channel widths.</ArgTableRow>
<ArgTableRow arg="ciphers" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256, cmac, gmac, cmac-256, gmac-256)">Supported encryption ciphers.</ArgTableRow>
<ArgTableRow arg="min-antenna-gain" typ="num" unset="1">Lowest antenna gain the radio permits.</ArgTableRow>
<ArgTableRow arg="countries" typ="multi { array-id, country: string
 }" unset="1">Regulatory domains the radio supports.</ArgTableRow>
<ArgTableRow arg="2g-channels" typ="multi { array-id, frequency: num
 }" unset="1">Frequencies the radio supports in the 2.4 GHz band.</ArgTableRow>
<ArgTableRow arg="5g-channels" typ="multi { array-id, frequency: num
 }" unset="1">Frequencies the radio supports in the 5 GHz band.</ArgTableRow>
<ArgTableRow arg="6g-channels" typ="multi { array-id, frequency: num
 }" unset="1">Frequencies the radio supports in the 6 GHz band.</ArgTableRow>
<ArgTableRow arg="60g-channels" typ="multi { array-id, frequency: num
 }" unset="1">Frequencies the radio supports in the 60 GHz band.</ArgTableRow>
<ArgTableRow arg="s1g-channels" typ="multi { array-id, frequency: num
 }" unset="1"></ArgTableRow>
<ArgTableRow arg="max-vlans" typ="num" unset="1">Maximum number of different per-client VLANs.</ArgTableRow>
<ArgTableRow arg="max-interfaces" typ="num" unset="1">Maximum number of interfaces on the radio.</ArgTableRow>
<ArgTableRow arg="max-station-interfaces" typ="num" unset="1">Maximum number of station-mode interfaces on the radio.</ArgTableRow>
<ArgTableRow arg="max-peers" typ="num" unset="1">Maximum number of associated clients.</ArgTableRow>
<ArgTableRow arg="hw-type" typ="string" unset="1">Model of the radio chip.</ArgTableRow>
<ArgTableRow arg="hw-caps" typ="multi { array-id, hw-cap: enum (sniffer | qos-classifier-dscp | spectral | channel-switch | mlo | hw-protection-mode | beacon-protection | mld-station)
 }" unset="1">
Features the radio firmware supports, for example:
- `channel-switch` - Switch the channel without dropping connections.
- `hw-protection-mode` - Use `hw-protection-mode` of the configuration.
- `qos-classifier-dscp` - Use `qos-classifier=dscp-high-3-bits`.
- `sniffer` - Capture 802.11 frames in monitor mode.
- `spectral` - Run `spectral-scan` and `spectral-history`.
</ArgTableRow>
<ArgTableRow arg="ml-group" typ="string" unset="1">Multi-link group of the radio: radios with the same group can be links of one MLD interface.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum" unset="1">Wi-Fi interface that uses the radio.</ArgTableRow>
<ArgTableRow arg="current-country" typ="enum" unset="1">Regulatory domain in use.</ArgTableRow>
<ArgTableRow arg="current-halow-regdom" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="current-channels" typ="multi { array-id, channel: string
 }" unset="1">Channels that the radio can use with the current country, with the standard and the position of the extension channels.</ArgTableRow>
<ArgTableRow arg="current-gopclasses" typ="multi { array-id, gopclass: num
 }" unset="1">Global operating classes of the current channels.</ArgTableRow>
<ArgTableRow arg="current-max-reg-power" typ="num" unset="1">Highest power (EIRP) in dBm that the current country permits on the channels of the radio.</ArgTableRow>
<ArgTableRow arg="afc-deployment" typ="string" unset="1"></ArgTableRow>
</ArgTable>
