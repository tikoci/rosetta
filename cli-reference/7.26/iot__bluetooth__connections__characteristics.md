# characteristics

> Characteristics that the connected devices support. See Bluetooth.

-----------

## iot/bluetooth/connections/characteristics 
**Package:** iot
**Type:** Directory

Characteristics that the connected devices support. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the characteristic, for example `Device Name`.</ArgTableRow>
<ArgTableRow arg="uuid" typ="string">UUID of the characteristic, for example `2a00`. The `read`, `write`, `subscribe` and `unsubscribe` commands take this value.</ArgTableRow>
<ArgTableRow arg="handle" typ="num"></ArgTableRow>
<ArgTableRow arg="service-name" typ="string"></ArgTableRow>
<ArgTableRow arg="service-uuid" typ="string"></ArgTableRow>
<ArgTableRow arg="props" typ="multi { array-id, props: enum (bcast | read | write-no-resp | write | notify | indicate | write-signed | ext) { bcast:0x01, read:0x02, write-no-resp:0x04, write:0x08, notify:0x10, indicate:0x20, write-signed:0x40, ext:0x80 }
 }"></ArgTableRow>
<ArgTableRow arg="pdev" typ="enum">Connected device that the characteristic belongs to.</ArgTableRow>
</ArgTable>
