# default

> RouterOS settings reference for /ipv6/nd/prefix/default.

-----------

## ipv6/nd/prefix/default 
**Type:** Settings Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="autonomous" typ="bool">Whether dynamic prefixes set the autonomous address-configuration flag. Default: yes.</ArgTableRow>
<ArgTableRow arg="dhcp6-pd-preferred" typ="bool">Whether dynamic prefixes set the DHCPv6 Prefix Delegation preferred flag according to [RFC 9762](https://datatracker.ietf.org/doc/rfc9762/). Default: no.</ArgTableRow>
<ArgTableRow arg="valid-lifetime" typ="alt { special: enum (infinity) { infinity:0xffffffff }
, value: time
 }">Valid lifetime of dynamic prefixes. Default: 4w2d.</ArgTableRow>
<ArgTableRow arg="preferred-lifetime" typ="alt { special: enum (infinity) { infinity:0xffffffff }
, value: time
 }">Preferred lifetime of dynamic prefixes. Default: 1w.</ArgTableRow>
</ArgTable>
