# traffic

> LoRa packets that the gateways received and transmitted.

-----------

## iot/lora/traffic 
**Package:** iot
**Type:** Directory

LoRa packets that the gateways received and transmitted.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="time" typ="date">Date and time of the packet.</ArgTableRow>
<ArgTableRow arg="gwid" typ="string">ID of the gateway.</ArgTableRow>
<ArgTableRow arg="msgtype" typ="string">Type of the LoRaWAN message, for example `Join-request` or `Unconfirmed Data Up`.</ArgTableRow>
<ArgTableRow arg="devaddr" typ="string">Address of the device in the network.</ArgTableRow>
<ArgTableRow arg="mver" typ="string">Major version of LoRaWAN in the message.</ArgTableRow>
<ArgTableRow arg="fcnt" typ="num">Frame counter.</ArgTableRow>
<ArgTableRow arg="type" typ="string">Whether the packet was received (`Rx`) or transmitted.</ArgTableRow>
<ArgTableRow arg="netid" typ="string">ID of the network.</ArgTableRow>
<ArgTableRow arg="joineui" typ="string">Join EUI in a join request.</ArgTableRow>
<ArgTableRow arg="deveui" typ="string">EUI of the device in a join request.</ArgTableRow>
<ArgTableRow arg="devnonce" typ="string">Random number of the device in a join request.</ArgTableRow>
<ArgTableRow arg="joinnonce" typ="string">Random number of the server in a join accept.</ArgTableRow>
<ArgTableRow arg="freqhz" typ="num">Frequency of the received packet in kHz.</ArgTableRow>
<ArgTableRow arg="mod" typ="string">Modulation.</ArgTableRow>
<ArgTableRow arg="band" typ="string">Bandwidth.</ArgTableRow>
<ArgTableRow arg="datarate" typ="string">Spreading factor of a LoRa packet, for example `SF 7`.</ArgTableRow>
<ArgTableRow arg="coderate" typ="string">Error correction coding rate.</ArgTableRow>
<ArgTableRow arg="ifchain" typ="string">Channel of the concentrator that received the packet.</ArgTableRow>
<ArgTableRow arg="crc" typ="string">Result of the CRC check.</ArgTableRow>
<ArgTableRow arg="txmode" typ="string">When the packet is transmitted.</ArgTableRow>
<ArgTableRow arg="counter" typ="string">Value of the internal microsecond counter of the concentrator when the packet was received.</ArgTableRow>
<ArgTableRow arg="rfchain" typ="string">Radio that the packet used.</ArgTableRow>
<ArgTableRow arg="rssi" typ="string">Signal strength in dBm.</ArgTableRow>
<ArgTableRow arg="snr" typ="string">Average signal-to-noise ratio in dB.</ArgTableRow>
<ArgTableRow arg="snrmin" typ="string">Lowest signal-to-noise ratio in dB during the packet.</ArgTableRow>
<ArgTableRow arg="snrmax" typ="string">Highest signal-to-noise ratio in dB during the packet.</ArgTableRow>
<ArgTableRow arg="rxcrc" typ="string">CRC of the received packet.</ArgTableRow>
<ArgTableRow arg="rfpow" typ="string">Transmit power.</ArgTableRow>
<ArgTableRow arg="invertpol" typ="string">Whether a transmitted packet has inverted polarity, as LoRaWAN downlinks do.</ArgTableRow>
<ArgTableRow arg="freq" typ="string">Frequency of the transmitted packet.</ArgTableRow>
<ArgTableRow arg="preamblen" typ="string">Length of the preamble.</ArgTableRow>
<ArgTableRow arg="nocrc" typ="string">Whether the packet is transmitted without a CRC.</ArgTableRow>
<ArgTableRow arg="noheader" typ="string">Whether the packet is transmitted without a header.</ArgTableRow>
<ArgTableRow arg="size" typ="string">Size of the packet in bytes.</ArgTableRow>
<ArgTableRow arg="data" typ="string">Content of the packet.</ArgTableRow>
</ArgTable>
