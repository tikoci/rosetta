# radios

> Radios of the LoRa gateways.

-----------

## iot/lora/radios 
**Package:** iot
**Type:** Directory

Radios of the LoRa gateways.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The radio is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="center-freq" typ="num">Center frequency of the radio in Hz. The channels are set relative to it.</ArgTableRow>
<ArgTableRow arg="tx-freq-min" typ="num">Lowest transmit frequency in Hz.</ArgTableRow>
<ArgTableRow arg="tx-freq-max" typ="num">Highest transmit frequency in Hz.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Gateway that the radio belongs to.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (SX1255 | SX1257 | SX1272 | SX1276 | SX1280 | SX1250)">Model of the radio chip.</ArgTableRow>
<ArgTableRow arg="rssi-off" typ="num">Correction added to the measured signal strength.</ArgTableRow>
<ArgTableRow arg="tx-enabled" typ="bool">Whether the radio can transmit.</ArgTableRow>
</ArgTable>
