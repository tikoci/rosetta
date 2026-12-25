# modbus

> Settings of the Modbus service. See Modbus.

-----------

## iot/modbus 
**Package:** iot
**Type:** Settings Directory

Settings of the Modbus service. See [Modbus](./docs/internet-of-things/modbus/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="disabled" typ="bool">Whether the Modbus service is disabled. Default: yes.</ArgTableRow>
<ArgTableRow arg="hardware-port" typ="enum">Port from `/port` that the service uses. Default: modbus.</ArgTableRow>
<ArgTableRow arg="tcp-port" typ="num">TCP port that the device uses for Modbus TCP communication. Range: 1..65535. Default: 502.</ArgTableRow>
<ArgTableRow arg="timeout" typ="num">Maximum time, in milliseconds, between sending a Modbus request and receiving the reply. If the reply takes longer, the request fails. Range: 10..10000. Default: 1000.</ArgTableRow>
<ArgTableRow arg="rx-switch-offset" typ="num">How fast the Modbus window switches (the pin's direction) from Tx to Rx, in microseconds. Default: 0.</ArgTableRow>
<ArgTableRow arg="interframe-gap" typ="num">Silence interval after transmitting, in milliseconds, for slave devices that do not keep the 3.5-character interval of the standard and answer sooner or later. `0` stands for the 3.5-character gap of about 4 ms. Default: 0.</ArgTableRow>
<ArgTableRow arg="disable-security-rules" typ="bool">Whether the security rules of `/iot/modbus/security-rules` are disabled. Default: yes.</ArgTableRow>
</ArgTable>
