# decode-ad

> Decodes one advertisement payload given in hex format and prints its content. MikroTik, iBeacon, Eddystone-UID and Eddystone-TLM payloads are decoded. Other data is refused with No viable ad structure in raw data....

-----------

## iot/bluetooth/decode-ad 
**Package:** iot
**Type:** Command

Decodes one advertisement payload given in hex format and prints its content. MikroTik, iBeacon, Eddystone-UID and Eddystone-TLM payloads are decoded. Other data is refused with `No viable ad structure in raw data`. Only the values of the decoded payload type are printed. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="data" typ="string">Advertisement data in hex format, as shown in the `data` property of an advertising report or in `last-data` of a peripheral device. Required.</ArgTableRow>
<ArgTableRow arg="key" typ="string">Encryption key of the tag, 32 hexadecimal characters, to decrypt an encrypted MikroTik payload. Without the key, an encrypted payload is shown with `encrypted: yes` and zero values.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="type" typ="enum (unknown | mikrotik | ibeacon | eddystone-uid | eddystone-url | eddystone-tlm | eddystone-eid) { unknown:0, mikrotik:1, ibeacon:2, eddystone-uid:3, eddystone-url:4, eddystone-tlm:5, eddystone-eid:6 }">Payload type that was decoded: `mikrotik`, `ibeacon`, `eddystone-uid`, `eddystone-url`, `eddystone-tlm` or `eddystone-eid`.</ArgTableRow>
<ArgTableRow arg="version" typ="num">Version of the MikroTik or Eddystone-TLM payload.</ArgTableRow>
<ArgTableRow arg="encrypted" typ="bool">Whether the MikroTik payload is encrypted.</ArgTableRow>
<ArgTableRow arg="acc-x" typ="num">Acceleration on the X axis, in g (MikroTik payload).</ArgTableRow>
<ArgTableRow arg="acc-y" typ="num">Acceleration on the Y axis, in g (MikroTik payload).</ArgTableRow>
<ArgTableRow arg="acc-z" typ="num">Acceleration on the Z axis, in g (MikroTik payload).</ArgTableRow>
<ArgTableRow arg="temperature" typ="num">Temperature in degrees Celsius (MikroTik and Eddystone-TLM payloads).</ArgTableRow>
<ArgTableRow arg="uptime" typ="num">Uptime of the device in seconds (MikroTik and Eddystone-TLM payloads).</ArgTableRow>
<ArgTableRow arg="flags" typ="multi { array-id, flags: enum (reed-switch | tilt | free-fall | impact-x | impact-y | impact-z) { reed-switch:0, tilt:1, free-fall:2, impact-x:3, impact-y:4, impact-z:5 }
 }">Triggers that were set in the MikroTik payload: `reed-switch`, `tilt`, `free-fall`, `impact-x`, `impact-y`, `impact-z`.</ArgTableRow>
<ArgTableRow arg="battery" typ="num">Battery level in percent (MikroTik payload).</ArgTableRow>
<ArgTableRow arg="uuid" typ="string">Proximity UUID (iBeacon payload).</ArgTableRow>
<ArgTableRow arg="major" typ="num">Major value (iBeacon payload).</ArgTableRow>
<ArgTableRow arg="minor" typ="num">Minor value (iBeacon payload).</ArgTableRow>
<ArgTableRow arg="rssi-at-1m" typ="num">Calibrated signal strength at 1 m, in dBm (iBeacon and Eddystone-UID payloads).</ArgTableRow>
<ArgTableRow arg="namespace" typ="string">Namespace (Eddystone-UID payload).</ArgTableRow>
<ArgTableRow arg="instance" typ="string">Instance (Eddystone-UID payload).</ArgTableRow>
<ArgTableRow arg="battery-voltage" typ="num">Battery voltage in volts (Eddystone-TLM payload).</ArgTableRow>
<ArgTableRow arg="packet-count" typ="num">Number of advertisements that the device has sent since it started (Eddystone-TLM payload).</ArgTableRow>
<ArgTableRow arg="tx-power" typ="num"></ArgTableRow>
<ArgTableRow arg="eid" typ="string"></ArgTableRow>
</ArgTable>
