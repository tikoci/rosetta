# remote-cap

> CAPs connected to this CAPsMAN.

-----------

## caps-man/remote-cap 
**Package:** wireless-rep
**Type:** Directory

CAPs connected to this CAPsMAN.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="state" typ="string">State of the connection; `Run` for a connected CAP.</ArgTableRow>
<ArgTableRow arg="name" typ="string">Identifier of the CAP: the common name of its certificate, or its base MAC address in brackets without a certificate.</ArgTableRow>
<ArgTableRow arg="radios" typ="num">Number of radios of the CAP.</ArgTableRow>
<ArgTableRow arg="address" typ="super { address: alt { ip-address: ip6Addr
, mac-address: macAddr
 }
, [port] /num
 }">Address and port the CAP connected from.</ArgTableRow>
<ArgTableRow arg="board" typ="string">Model of the CAP.</ArgTableRow>
<ArgTableRow arg="serial" typ="string">Serial number of the CAP.</ArgTableRow>
<ArgTableRow arg="base-mac" typ="string">Base MAC address of the CAP.</ArgTableRow>
<ArgTableRow arg="version" typ="string">RouterOS version of the CAP.</ArgTableRow>
<ArgTableRow arg="identity" typ="string">System identity of the CAP.</ArgTableRow>
</ArgTable>
