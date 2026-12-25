# async-data

> Data received from the characteristics that the router is subscribed to with subscribe. clear empties the list. See Bluetooth.

-----------

## iot/bluetooth/connections/async-data 
**Package:** iot
**Type:** Directory

Data received from the characteristics that the router is subscribed to with [`subscribe`](./docs/cli-reference/iot/bluetooth/connections/subscribe/). [`clear`](./docs/cli-reference/iot/bluetooth/connections/async-data/clear/) empties the list. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="pdev" typ="string"></ArgTableRow>
<ArgTableRow arg="uuid" typ="string"></ArgTableRow>
<ArgTableRow arg="data-text" typ="string"></ArgTableRow>
<ArgTableRow arg="data-hex" typ="string"></ArgTableRow>
<ArgTableRow arg="data-bytes" typ="multi { array-id, value: num
 }"></ArgTableRow>
<ArgTableRow arg="type" typ="enum (notification | indication) { notification:0x01, indication:0x02 }"></ArgTableRow>
<ArgTableRow arg="time" typ="date"></ArgTableRow>
</ArgTable>
