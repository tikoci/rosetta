# servers

> LoRaWAN servers that the gateways can forward packets to. The Things servers are predefined. See LoRa general properties.

-----------

## iot/lora/servers 
**Package:** iot
**Type:** Directory

LoRaWAN servers that the gateways can forward packets to. The Things servers are predefined. See [LoRa general properties](./docs/internet-of-things/lora/general-properties/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the server.</ArgTableRow>
<ArgTableRow arg="address" typ="string" mandatory="1">Domain name or IP address of the LoRaWAN server.</ArgTableRow>
<ArgTableRow arg="up-port" typ="num">Port for packets from the gateway to the server. Only with `protocol=UDP`. Default: `1700`.</ArgTableRow>
<ArgTableRow arg="down-port" typ="num">Port for packets from the server to the gateway. Only with `protocol=UDP`. Default: `1700`.</ArgTableRow>
<ArgTableRow arg="key" typ="string">LNS authentication key or CUPS API key, generated on the server. Only with `protocol=LNS` and `protocol=CUPS`.</ArgTableRow>
<ArgTableRow arg="port" typ="num">Port of the server: WebSocket for LNS, HTTPS for CUPS. Default: `8887`.</ArgTableRow>
<ArgTableRow arg="interval" typ="num">Interval between the queries for configuration changes. Only with `protocol=CUPS`.</ArgTableRow>
<ArgTableRow arg="ssl" typ="bool">Whether to use TLS. Import the root certificate of the server first. Only with `protocol=LNS` and `protocol=CUPS`. Default: `no`.</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (none)">Client certificate, if the server requires one. Only with `protocol=LNS` and `protocol=CUPS`. Default: `none`.</ArgTableRow>
<ArgTableRow arg="protocol" typ="enum (UDP | LNS | CUPS)" mandatory="1">
Protocol of the connection to the server.
- `UDP` - Semtech UDP packet forwarder.
- `LNS` - LoRa Basics Station, LoRaWAN network server.
- `CUPS` - LoRa Basics Station, configuration and update server.
</ArgTableRow>
<ArgTableRow arg="netid" typ="multi { netid: enum
 }">[NetID filters](./docs/cli-reference/iot/lora/netid/) for the packets sent to this server. Only with `protocol=UDP`.</ArgTableRow>
<ArgTableRow arg="joineui" typ="multi { joineui: enum
 }">[Join EUI filters](./docs/cli-reference/iot/lora/joineui/) for the packets sent to this server. Only with `protocol=UDP`.</ArgTableRow>
</ArgTable>
