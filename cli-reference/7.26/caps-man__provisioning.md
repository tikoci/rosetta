# provisioning

> Rules that give the radios of CAPs their interfaces. CAPsMAN uses the first rule that matches a radio. When no rule matches, it creates enabled static interfaces without a configuration.

-----------

## caps-man/provisioning 
**Package:** wireless-rep
**Type:** Directory

Rules that give the radios of CAPs their interfaces. CAPsMAN uses the first rule that matches a radio. When no rule matches, it creates enabled static interfaces without a configuration.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="radio-mac" typ="macAddr">Matches the radio with this MAC address; `00:00:00:00:00:00` matches all radios. Default: 00:00:00:00:00:00.</ArgTableRow>
<ArgTableRow arg="hw-supported-modes" typ="multi { array-id, hw-supported-mode: enum (a | a-turbo | an | ac | b | g | g-turbo | gn) { a:1, a-turbo:2, an:3, ac:5, b:0x11, g:0x12, g-turbo:0x13, gn:0x14 }
 }">Matches radios that support these wireless modes, for example `ac` for 802.11ac radios or `gn` for 2.4 GHz 802.11n radios.</ArgTableRow>
<ArgTableRow arg="identity-regexp" typ="string">Matches radios of CAPs whose system identity matches this regular expression.</ArgTableRow>
<ArgTableRow arg="common-name-regexp" typ="string">Matches radios of CAPs whose certificate common name (or base MAC address without a certificate) matches this regular expression.</ArgTableRow>
<ArgTableRow arg="ip-address-ranges" typ="multi { ip-address-range: ipRange
 }">Matches radios of CAPs with an IP address in these ranges.</ArgTableRow>
<ArgTableRow arg="action" typ="enum (none | create-enabled | create-disabled | create-dynamic-enabled)">
What to do with a matching radio.
- `create-dynamic-enabled` - create enabled dynamic interfaces.
- `create-enabled` - create enabled static interfaces.
- `create-disabled` - create disabled static interfaces.
- `none` (default) - leave the radio unprovisioned.
</ArgTableRow>
<ArgTableRow arg="master-configuration" typ="enum">Configuration profile of the master interface created for the radio.</ArgTableRow>
<ArgTableRow arg="slave-configurations" typ="multi { array-id, slave-configuration: enum
 }">Configuration profiles of the slave interfaces (virtual access points); one slave interface for each.</ArgTableRow>
<ArgTableRow arg="name-format" typ="enum (cap | prefix | identity | prefix-identity)">
Name of the created interfaces.
- `cap` (default) - `cap1`, `cap2` and so on.
- `identity` - the CAP's identity.
- `prefix` - `name-prefix`.
- `prefix-identity` - `name-prefix`, a dash and the identity, for example `5g-ap-reception-1`.
A number is added; slave interfaces get the master's name and a number.
</ArgTableRow>
<ArgTableRow arg="name-prefix" typ="string">Prefix for `name-format=prefix` and `prefix-identity`.</ArgTableRow>
</ArgTable>
