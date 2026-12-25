# lora

> LoRaWAN gateways of the router. See LoRa general properties.

-----------

## iot/lora 
**Package:** iot
**Type:** Directory

LoRaWAN gateways of the router. See [LoRa general properties](./docs/internet-of-things/lora/general-properties/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The gateway is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="gateway-id" typ="string">Gateway ID (EUI). Use it to register the gateway on the LoRaWAN server.</ArgTableRow>
<ArgTableRow arg="name" typ="string">Name of the gateway.</ArgTableRow>
<ArgTableRow arg="servers" typ="multi { server: enum
 }">[Servers](./docs/cli-reference/iot/lora/servers/) that the gateway forwards packets to.</ArgTableRow>
<ArgTableRow arg="tx-immediate-delay-us" typ="num"></ArgTableRow>
<ArgTableRow arg="channel-plan" typ="enum (custom | eu-868 | as-923 | kr-920 | in-865 | il-917 | us-915-1 | us-915-2 | us-915-3 | us-915-4 | us-915-5 | us-915-6 | us-915-7 | us-915-8 | au-915-1 | au-915-2 | ru-864 | ru-864-mid | 2.4-ghz)">Frequency plan of the region. `custom` lets you change the [channels](./docs/cli-reference/iot/lora/channels/). Default: `eu-868`.</ArgTableRow>
<ArgTableRow arg="antenna-gain" typ="num">Antenna gain in dBi, less the cable loss, -128..127. The gateway subtracts it from the transmit power that the server sets. Default: `0`.</ArgTableRow>
<ArgTableRow arg="forward" typ="ubit (crc-validation, dev-addr-validation, proprietary-traffic)">
Checks before a packet is forwarded to the server.
- `crc-validation` (default) - Drop packets with a wrong CRC.
- `dev-addr-validation` - Drop packets with a device address that does not belong to a known NetID.
- `proprietary-traffic` - Drop packets with the type `Proprietary`.
</ArgTableRow>
<ArgTableRow arg="network" typ="enum (public | private)">
Type of the network. It sets the sync word, so devices and the gateway must use the same type.
- `public` (default) - Public LoRaWAN network.
- `private` - Private network.
</ArgTableRow>
<ArgTableRow arg="lbt-enabled" typ="bool">Whether the gateway listens before it transmits (LBT). Default: `no`.</ArgTableRow>
<ArgTableRow arg="listen-time" typ="num">How long to listen before a transmission, in microseconds. Only with `lbt-enabled=yes`. Default: `5000`.</ArgTableRow>
<ArgTableRow arg="rssi-threshold" typ="num">The gateway transmits on a channel only if the signal on it is below this value in dBm. Only with `lbt-enabled=yes`. Default: `-65`.</ArgTableRow>
<ArgTableRow arg="ftime-mode" typ="enum (disabled | high-capacity | all-sf)"></ArgTableRow>
<ArgTableRow arg="spoof-gps" typ="bool">Whether to report the location set in `lat`, `long` and `alt`.</ArgTableRow>
<ArgTableRow arg="lat" typ="num">Latitude for `spoof-gps`.</ArgTableRow>
<ArgTableRow arg="long" typ="num">Longitude for `spoof-gps`.</ArgTableRow>
<ArgTableRow arg="alt" typ="num">Altitude for `spoof-gps`.</ArgTableRow>
<ArgTableRow arg="antenna" typ="enum (internal-antenna | external-antenna)">Antenna that the gateway uses.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="status" typ="string">State of the gateway.</ArgTableRow>
<ArgTableRow arg="firmware-id" typ="string"></ArgTableRow>
<ArgTableRow arg="version" typ="string"></ArgTableRow>
<ArgTableRow arg="rx-packets" typ="num">Number of received packets.</ArgTableRow>
<ArgTableRow arg="tx-packets" typ="num">Number of transmitted packets.</ArgTableRow>
<ArgTableRow arg="tx-toa" typ="num">Time on air of the transmitted packets.</ArgTableRow>
<ArgTableRow arg="band" typ="enum (unknown | 863-870 | 902-928 | 2.4-ghz)">Frequency band that the LoRa card supports.</ArgTableRow>
</ArgTable>
