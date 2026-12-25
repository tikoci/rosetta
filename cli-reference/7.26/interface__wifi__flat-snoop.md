# flat-snoop

> Surveys APs and stations: monitors frequency usage and shows which devices use each frequency. It gives more detail about nearby APs than scan, and an overview of station and AP counts per frequency. Takes the...

-----------

## interface/wifi/flat-snoop 
**Type:** Command

Surveys APs and stations: monitors frequency usage and shows which devices use each frequency. It gives more detail about nearby APs than `scan`, and an overview of station and AP counts per frequency. Takes the interface as the first argument, and `duration` and `freeze-frame-interval` (default 1s). See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="M" typ="mikrotik-oui">The MAC address belongs to a MikroTik device.</ArgTableRow>
<ArgTableRow arg="L" typ="locally-administered-address">The MAC address is locally administered.</ArgTableRow>
<ArgTableRow arg="B" typ="multicast-address">The MAC address is a multicast address.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="filter-type" typ="ubit (frequency, bsss, stas)" unset="1">
Which lists the command shows. Without it, it shows all of them.
- `bsss` - Active APs and their parameters.
- `frequency` - Station and AP count per scanned frequency.
- `stas` - Stations on each scanned frequency, in detail.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="num" typ="num"></ArgTableRow>
<ArgTableRow arg="type" typ="enum (freq | bss | sta)">Type of the line: a frequency (`freq`), an AP (`bss`) or a station (`sta`).</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr">MAC address of the AP or the station.</ArgTableRow>
<ArgTableRow arg="bss-address" typ="macAddr">BSSID of the AP that the station uses.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">SSID of the AP.</ArgTableRow>
<ArgTableRow arg="frequency" typ="num">Frequency in MHz.</ArgTableRow>
<ArgTableRow arg="beacon-interval" typ="num">Beacon interval of the AP.</ArgTableRow>
<ArgTableRow arg="rate-mbps" typ="string"></ArgTableRow>
<ArgTableRow arg="basic-rates-mbps" typ="string">Basic rates of the AP in Mbps.</ArgTableRow>
<ArgTableRow arg="supported-rates-mbps" typ="string">Supported rates of the AP in Mbps.</ArgTableRow>
<ArgTableRow arg="signal" typ="num">Signal strength in dBm.</ArgTableRow>
<ArgTableRow arg="snr" typ="num">Signal-to-noise ratio in dB.</ArgTableRow>
<ArgTableRow arg="noise" typ="num">Noise level in dBm.</ArgTableRow>
<ArgTableRow arg="seen-frame-count" typ="num">Number of frames seen.</ArgTableRow>
<ArgTableRow arg="beacon-size" typ="num">Size of the beacon.</ArgTableRow>
<ArgTableRow arg="first-beacon" typ="date">When the first beacon was received.</ArgTableRow>
<ArgTableRow arg="last-seen" typ="time">Time since the last received frame.</ArgTableRow>
<ArgTableRow arg="country" typ="string">Country that the AP announces.</ArgTableRow>
<ArgTableRow arg="erp-info" typ="ubit (non-erp-present, use-protection, barker-preamble-mode)">ERP information that the AP announces: protection for 802.11b devices on the channel.</ArgTableRow>
<ArgTableRow arg="rsn-capab" typ="ubit (preauth, no-pairwise, ptksa-rcntr-0, ptksa-rcntr-1, gtksa-rcntr-0, gtksa-rcntr-1, mfpr, mfpc, joint-multiband-assoc, peerkey, spp-amsdu-c, spp-amsdu-req, pbac, ext-keyid-unicast-frames, ocvc)">Security (RSN) capabilities that the AP announces.</ArgTableRow>
<ArgTableRow arg="group-data-cipher" typ="enum (use-gcs | group-traffic-disallowed | wep40 | tkip | ccmp | wep104 | aes-cmac | gcmp | gcmp-256 | ccmp-256 | bip-gmac_128 | bip-gmac_256 | bip-cmac_256)">Cipher for broadcast and multicast traffic.</ArgTableRow>
<ArgTableRow arg="group-mgmt-cipher" typ="enum ()">Cipher that protects broadcast and multicast management frames.</ArgTableRow>
<ArgTableRow arg="pairwise-ciphers" typ="multi { array-id, cipher: enum ()
 }">Ciphers for unicast traffic.</ArgTableRow>
<ArgTableRow arg="rsn-akms" typ="multi { array-id, akm: enum (802.1x | psk | ft-802.1x | ft-psk | 802.1x-256 | psk-sha256 | tdls | sae | sae | ft-sae | ft-sae | ap-peerkey | 802.1x-b-256 | 802.1x-b-192 | ft-802.1x-sha384 | fils-sha256 | fils-sha384 | ft-fils-sha256 | ft-fils-sha384 | owe | ft-psk-sha384 | psk-sha384) { 802.1x:0xfac01, psk:0xfac02, ft-802.1x:0xfac03, ft-psk:0xfac04, 802.1x-256:0xfac05, psk-sha256:0xfac06, tdls:0xfac07, sae:0xfac08, sae:0xfac18, ft-sae:0xfac09, ft-sae:0xfac19, ap-peerkey:0xfac0a, 802.1x-b-256:0xfac0b, 802.1x-b-192:0xfac0c, ft-802.1x-sha384:0xfac0d, fils-sha256:0xfac0e, fils-sha384:0xfac0f, ft-fils-sha256:0xfac10, ft-fils-sha384:0xfac11, owe:0xfac12, ft-psk-sha384:0xfac13, psk-sha384:0xfac14 }
 }">Authentication types that the AP accepts.</ArgTableRow>
<ArgTableRow arg="pmkids" typ="multi { array-id, pmkid: string
 }">PMKIDs in the frames of the device.</ArgTableRow>
<ArgTableRow arg="rsn" typ="string"></ArgTableRow>
<ArgTableRow arg="bss-on-time" typ="time"></ArgTableRow>
<ArgTableRow arg="sta-count" typ="num">Number of stations.</ArgTableRow>
<ArgTableRow arg="bss-count" typ="num">Number of APs on the frequency.</ArgTableRow>
</ArgTable>
