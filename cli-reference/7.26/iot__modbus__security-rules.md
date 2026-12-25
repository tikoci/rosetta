# security-rules

> Rules that limit which addresses can send which function codes over Modbus TCP. See Modbus.

-----------

## iot/modbus/security-rules 
**Package:** iot
**Type:** Directory

Rules that limit which addresses can send which function codes over Modbus TCP. See [Modbus](./docs/internet-of-things/modbus/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ip-range" typ="ipRange" mandatory="1">IP addresses or networks that are allowed to send the function codes of this rule.</ArgTableRow>
<ArgTableRow arg="allowed-function-codes" typ="multi { array-id, value: num
 }" mandatory="1">Function codes that the addresses in `ip-range` can send.</ArgTableRow>
</ArgTable>
