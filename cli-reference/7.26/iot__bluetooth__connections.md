# connections

> Bluetooth connections of the router. The router connects to other devices in the central role: the peripheral role, pairing and encryption are not supported. Open a connection with connect and close it with...

-----------

## iot/bluetooth/connections 
**Package:** iot
**Type:** Directory

Bluetooth connections of the router. The router connects to other devices in the central role: the peripheral role, pairing and encryption are not supported. Open a connection with [`connect`](./docs/cli-reference/iot/bluetooth/connections/connect/) and close it with [`disconnect`](./docs/cli-reference/iot/bluetooth/connections/disconnect/). [`characteristics`](./docs/cli-reference/iot/bluetooth/connections/characteristics/) lists the characteristics of the connected devices, [`read`](./docs/cli-reference/iot/bluetooth/connections/read/), [`write`](./docs/cli-reference/iot/bluetooth/connections/write/) and [`write-no-resp`](./docs/cli-reference/iot/bluetooth/connections/write-no-resp/) access their values, and [`subscribe`](./docs/cli-reference/iot/bluetooth/connections/subscribe/) and [`unsubscribe`](./docs/cli-reference/iot/bluetooth/connections/unsubscribe/) control the notifications that arrive in [`async-data`](./docs/cli-reference/iot/bluetooth/connections/async-data/). See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the peripheral device that the connection belongs to, as shown in [`peripheral-devices`](./docs/cli-reference/iot/bluetooth/peripheral-devices/).</ArgTableRow>
<ArgTableRow arg="direction" typ="enum (incoming | outgoing) { incoming:0x01, outgoing:0x02 }">Who opened the connection: `outgoing` for a connection that the router opened with `connect`, or `incoming`.</ArgTableRow>
</ArgTable>
