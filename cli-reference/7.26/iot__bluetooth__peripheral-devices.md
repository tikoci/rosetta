# peripheral-devices

> Bluetooth devices whose advertisements the scanner has received, with the decoded content of MikroTik, iBeacon and Eddystone payloads. The entries are created by the scanner, so the list follows its filter-policy:...

-----------

## iot/bluetooth/peripheral-devices 
**Package:** iot
**Type:** Directory

Bluetooth devices whose advertisements the scanner has received, with the decoded content of MikroTik, iBeacon and Eddystone payloads. The entries are created by the scanner, so the list follows its `filter-policy`: with the whitelist policy only whitelisted devices are listed. An entry is removed when no advertisement has arrived from the device for more than a minute, unless `persist=yes`. The properties that start with `mtik-`, `ibeacon-` and `eddy-` are shown only for devices that send that payload type. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="address-type" typ="enum (public | random) { public:0, random:1 }" mandatory="1">Address type of the device: `public` or `random`.</ArgTableRow>
<ArgTableRow arg="address" typ="macAddr" mandatory="1">Bluetooth address of the device.</ArgTableRow>
<ArgTableRow arg="name" typ="string">Name of the entry, to find the device in the list. The name can be used in place of the address in `find` and in the `pdev` argument of the [`connections`](./docs/cli-reference/iot/bluetooth/connections/) commands. Default: the address of the device.</ArgTableRow>
<ArgTableRow arg="persist" typ="bool">
Whether the entry stays in the list after the device stops advertising.
- `no` (default) - Remove the entry when no advertisement has arrived for more than a minute.
- `yes` - Keep the entry. After the timeout the entry keeps `name`, `rssi`, `last-data` and `last-seen`, and the decoded values are cleared until the next advertisement arrives. The entry and its name are kept over a reboot.
</ArgTableRow>
<ArgTableRow arg="mtik-key" typ="string">Encryption key of the tag for its encrypted MikroTik payloads, 32 hexadecimal characters. Other values are refused with `Key not valid`. Default: empty.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="rssi" typ="num">Signal strength of the last received advertisement, in dBm.</ArgTableRow>
<ArgTableRow arg="last-data" typ="string">Advertisement data of the last received advertisement, in hex format.</ArgTableRow>
<ArgTableRow arg="last-seen" typ="date">Date and time of the last received advertisement.</ArgTableRow>
<ArgTableRow arg="beacon-types" typ="multi { array-id, beacon-types: enum (unknown | mikrotik | ibeacon | eddystone-uid | eddystone-url | eddystone-tlm | eddystone-eid) { unknown:0, mikrotik:1, ibeacon:2, eddystone-uid:3, eddystone-url:4, eddystone-tlm:5, eddystone-eid:6 }
 }">Payload types that were decoded from the advertisements of the device: `mikrotik`, `ibeacon`, `eddystone-uid`, `eddystone-url`, `eddystone-tlm`, `eddystone-eid`. Empty for a device that sends none of these.</ArgTableRow>
<ArgTableRow arg="mtik-version" typ="num">Version of the MikroTik payload.</ArgTableRow>
<ArgTableRow arg="mtik-encrypted" typ="bool">Whether the MikroTik payload is encrypted.</ArgTableRow>
<ArgTableRow arg="mtik-acc-x" typ="num">Acceleration on the X axis from the MikroTik payload, in g.</ArgTableRow>
<ArgTableRow arg="mtik-acc-y" typ="num">Acceleration on the Y axis from the MikroTik payload, in g.</ArgTableRow>
<ArgTableRow arg="mtik-acc-z" typ="num">Acceleration on the Z axis from the MikroTik payload, in g.</ArgTableRow>
<ArgTableRow arg="mtik-temperature" typ="num">Temperature from the MikroTik payload, in degrees Celsius. A script reads the value in thousandths of a degree: `23937` for 23.937C.</ArgTableRow>
<ArgTableRow arg="mtik-battery" typ="num">Battery level from the MikroTik payload, in percent.</ArgTableRow>
<ArgTableRow arg="mtik-uptime" typ="num">Uptime of the tag from the MikroTik payload, in seconds.</ArgTableRow>
<ArgTableRow arg="mtik-flags" typ="multi { array-id, flags: enum (reed-switch | tilt | free-fall | impact-x | impact-y | impact-z) { reed-switch:0, tilt:1, free-fall:2, impact-x:3, impact-y:4, impact-z:5 }
 }">Triggers that were set in the MikroTik payload: `reed-switch`, `tilt`, `free-fall`, `impact-x`, `impact-y`, `impact-z`.</ArgTableRow>
<ArgTableRow arg="ibeacon-uuid" typ="string">Proximity UUID from the iBeacon payload.</ArgTableRow>
<ArgTableRow arg="ibeacon-major" typ="num">Major value from the iBeacon payload.</ArgTableRow>
<ArgTableRow arg="ibeacon-minor" typ="num">Minor value from the iBeacon payload.</ArgTableRow>
<ArgTableRow arg="ibeacon-rssi-at-1m" typ="num">Calibrated signal strength at 1 m from the iBeacon payload, in dBm.</ArgTableRow>
<ArgTableRow arg="eddy-rssi-at-1m" typ="num">Calibrated signal strength at 1 m from the Eddystone-UID payload, in dBm.</ArgTableRow>
<ArgTableRow arg="eddy-namespace" typ="string">Namespace from the Eddystone-UID payload.</ArgTableRow>
<ArgTableRow arg="eddy-instance" typ="string">Instance from the Eddystone-UID payload.</ArgTableRow>
<ArgTableRow arg="eddy-version" typ="num">Version from the Eddystone-TLM payload.</ArgTableRow>
<ArgTableRow arg="eddy-battery-voltage" typ="num">Battery voltage from the Eddystone-TLM payload, in volts.</ArgTableRow>
<ArgTableRow arg="eddy-temperature" typ="num">Temperature from the Eddystone-TLM payload, in degrees Celsius.</ArgTableRow>
<ArgTableRow arg="eddy-packet-count" typ="num">Number of advertisements that the device has sent since it started, from the Eddystone-TLM payload.</ArgTableRow>
<ArgTableRow arg="eddy-uptime" typ="num">Uptime of the device from the Eddystone-TLM payload, in seconds.</ArgTableRow>
<ArgTableRow arg="eddy-tx-power" typ="num"></ArgTableRow>
<ArgTableRow arg="eddy-eid" typ="string"></ArgTableRow>
</ArgTable>
