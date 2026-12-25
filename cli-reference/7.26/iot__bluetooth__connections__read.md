# read

> Reads the value of a characteristic of a connected device. See Bluetooth.

-----------

## iot/bluetooth/connections/read 
**Package:** iot
**Type:** Command

Reads the value of a characteristic of a connected device. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="uuid" typ="enum ()">UUID of the characteristic to read, as listed in [`characteristics`](./docs/cli-reference/iot/bluetooth/connections/characteristics/).</ArgTableRow>
<ArgTableRow arg="pdev" typ="enum ()">Connected device: its address or its name in [`peripheral-devices`](./docs/cli-reference/iot/bluetooth/peripheral-devices/).</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="value" typ="string"></ArgTableRow>
<ArgTableRow arg="hex" typ="string"></ArgTableRow>
<ArgTableRow arg="bytes" typ="multi { array-id, value: num
 }"></ArgTableRow>
</ArgTable>
