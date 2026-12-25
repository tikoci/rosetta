# gps

> Settings of the GPS receiver. See GPS.

-----------

## system/gps 
**Package:** gps
**Type:** Settings Directory

Settings of the GPS receiver. See [GPS](./docs/mobile-networking/gps/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="bool">Whether GPS is enabled. Default: no.</ArgTableRow>
<ArgTableRow arg="port" typ="alt { serial: enum (none)
, interface: iface_enum
 }">Port from `/port`, or interface, that the GPS receiver is connected to. On devices with a built-in receiver, such as the LtAP, the port is named `gps`.</ArgTableRow>
<ArgTableRow arg="channel" typ="num">Port channel used by the device. Range: 0..4294967295. Default: 0.</ArgTableRow>
<ArgTableRow arg="init-channel" typ="num">Channel on which `init-string` is sent.</ArgTableRow>
<ArgTableRow arg="init-string" typ="multi { array-id, string: string
 }">AT init string for GPS initialization.</ArgTableRow>
<ArgTableRow arg="set-system-time" typ="bool">Whether to set the router's date and time to the one received from GPS.</ArgTableRow>
<ArgTableRow arg="coordinate-format" typ="enum (dms | dd | ddmm)">
Format of `latitude` and `longitude` in `monitor`:
- `dd` - Decimal degrees.
- `dms` - Degrees, minutes, seconds.
- `ddmm` (default) - NMEA format DDDMM.MM[MM].
</ArgTableRow>
<ArgTableRow arg="gps-antenna-select" typ="enum (internal | external) { internal:0, external:1 }" syscap="rb-gps">Which GPS antenna to use on a device that has an internal antenna and a connector for an external one. Default: internal.</ArgTableRow>
</ArgTable>
