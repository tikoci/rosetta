# transceive

> Sends a function code command to a device over Modbus RTU and shows the reply. Without a reply the command ends with failure: Timeout. See Modbus.

-----------

## iot/modbus/transceive 
**Package:** iot
**Type:** Command

Sends a function code command to a device over Modbus RTU and shows the reply. Without a reply the command ends with `failure: Timeout`. See [Modbus](./docs/internet-of-things/modbus/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="address" typ="num">Device address or unit ID. Range: 0..255.</ArgTableRow>
<ArgTableRow arg="function" typ="num">Function code, for example `3` (Read Holding Registers) or `6` (Write Single Holding Register). Range: 0..255.</ArgTableRow>
<ArgTableRow arg="data" typ="string">Data to send as a hex string, usually the register address and the data, for example `20000001`. Maximum length: 504.</ArgTableRow>
<ArgTableRow arg="values" typ="multi { array-id, value: num
 }">The same data as a list of decimal byte values, for example `32,0,0,1` for `data=20000001`.</ArgTableRow>
<ArgTableRow arg="rx-switch-offset" typ="num"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="address" typ="num"></ArgTableRow>
<ArgTableRow arg="function" typ="num"></ArgTableRow>
<ArgTableRow arg="data" typ="string"></ArgTableRow>
<ArgTableRow arg="values" typ="multi { array-id, value: num
 }"></ArgTableRow>
<ArgTableRow arg="time" typ="date"></ArgTableRow>
<ArgTableRow arg="status" typ="enum (ok | error) { ok:0, error:1 }"></ArgTableRow>
<ArgTableRow arg="error" typ="num"></ArgTableRow>
<ArgTableRow arg="error-description" typ="string"></ArgTableRow>
</ArgTable>
