# unsubscribe

> Unsubscribes from the value of a characteristic of a connected device. See Bluetooth.

-----------

## iot/bluetooth/connections/unsubscribe 
**Package:** iot
**Type:** Command

Unsubscribes from the value of a characteristic of a connected device. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="uuid" typ="enum ()">UUID of the characteristic, as listed in [`characteristics`](./docs/cli-reference/iot/bluetooth/connections/characteristics/).</ArgTableRow>
<ArgTableRow arg="type" typ="enum (notification | indication) { notification:0x01, indication:0x02 }"></ArgTableRow>
<ArgTableRow arg="pdev" typ="enum ()">Connected device: its address or its name in [`peripheral-devices`](./docs/cli-reference/iot/bluetooth/peripheral-devices/).</ArgTableRow>
</ArgTable>
