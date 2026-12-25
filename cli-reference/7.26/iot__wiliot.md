# wiliot

> General settings and status of the Wiliot gateway. Change the settings while Wiliot is disabled. See Wiliot.

-----------

## iot/wiliot 
**Package:** iot
**Type:** Settings Directory

General settings and status of the Wiliot gateway. Change the settings while Wiliot is disabled. See [Wiliot](./docs/internet-of-things/wiliot/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="spoof-gps" typ="bool">Whether to send the coordinates from `lat` and `long` to the server. Default: no.</ArgTableRow>
<ArgTableRow arg="lat" typ="num">GPS latitude that is sent to the server when `spoof-gps=yes`.</ArgTableRow>
<ArgTableRow arg="long" typ="num">GPS longitude that is sent to the server when `spoof-gps=yes`.</ArgTableRow>
<ArgTableRow arg="server" typ="enum (none)">Server from `/iot/wiliot/servers` for the MQTT connection. Default: none.</ArgTableRow>
<ArgTableRow arg="scanner" typ="enum (none)">Bluetooth device that captures the IoT Pixel payloads, for example `bt1`. Default: none.</ArgTableRow>
<ArgTableRow arg="advertiser" typ="enum (none)">Bluetooth device that advertises the commands received from the MQTT server, for example `bt1`. Default: none.</ArgTableRow>
<ArgTableRow arg="wi-fi" typ="iface_enum { none }"></ArgTableRow>
<ArgTableRow arg="features" typ="ubit (gateway, bridge)">
Role of the device. Default: gateway.
- `gateway` - The device connects to the MQTT server and forwards the IoT Pixel beacons that the scanner captures. It also advertises the commands received from the subscribed topic to the nearby bridges.
- `bridge` - The device energizes the surrounding IoT Pixels. Not implemented yet.
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="status" typ="string">State of the gateway: `inactive` while Wiliot is disabled, `active` when the device is authorized and connected to the MQTT server.</ArgTableRow>
<ArgTableRow arg="gateway-id" typ="string">Identifier to enter when you register the gateway on the Wiliot portal.</ArgTableRow>
<ArgTableRow arg="type" typ="string">Gateway type that the device reports, for example `mikrotik-knot`.</ArgTableRow>
<ArgTableRow arg="owner" typ="string">Owner ID that the Wiliot platform assigned to the gateway.</ArgTableRow>
</ArgTable>
