# channels

> Channels of the LoRa gateways. To change them, set channel-plan=custom on the gateway.

-----------

## iot/lora/channels 
**Package:** iot
**Type:** Directory

Channels of the LoRa gateways. To change them, set `channel-plan=custom` on the [gateway](./docs/cli-reference/iot/lora/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The channel is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="radio" typ="enum (radio0 | radio1 | radio2 | radio3) { radio0:0, radio1:1, radio2:2, radio3:3 }">Radio that uses the channel.</ArgTableRow>
<ArgTableRow arg="freq-off" typ="num">Offset of the channel from `center-freq` of the [radio](./docs/cli-reference/iot/lora/radios/) in Hz, -400000..400000.</ArgTableRow>
<ArgTableRow arg="bandwidth" typ="enum (7.8_kHz | 15.6_kHz | 31.2_kHz | 62.5_kHz | 125_kHz | 250_kHz | 500_kHz | 200_kHz | 400_kHz | 800_kHz | 1600_kHz)">Bandwidth of the channel. Default: `125_kHz`.</ArgTableRow>
<ArgTableRow arg="spread-factor" typ="enum (SF7 | SF8 | SF9 | SF10 | SF11 | SF12 | SF5 | SF6)">Spreading factor of a channel with the type `LoRa`. A lower value gives a higher data rate and a shorter range.</ArgTableRow>
<ArgTableRow arg="datarate" typ="num">Data rate of a channel with the type `FSK`, in bits per second.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Gateway that the channel belongs to.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (MSF | LoRa | FSK)">
Modulation of the channel.
- `MSF` - LoRa with several spreading factors at the same time.
- `LoRa` - LoRa with one spreading factor.
- `FSK` - Frequency-shift keying.
</ArgTableRow>
<ArgTableRow arg="freq" typ="num">Frequency of the channel in MHz: `center-freq` of the radio plus `freq-off`.</ArgTableRow>
</ArgTable>
