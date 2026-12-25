# provisioning

> Rules that give the radios of CAPs their interfaces. CAPsMAN uses the first rule that matches a radio. See Provisioning in WiFi CAPsMAN.

-----------

## interface/wifi/provisioning 
**Type:** Directory

Rules that give the radios of CAPs their interfaces. CAPsMAN uses the first rule that matches a radio. See [Provisioning in WiFi CAPsMAN](./docs/wireless/wifi/capsman/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="radio-mac" typ="macAddr" unset="1">Matches the radio with this MAC address, as shown in `/interface/wifi/radio`.</ArgTableRow>
<ArgTableRow arg="identity-regexp" typ="string" unset="1">Matches radios of CAPs whose system identity matches this regular expression.</ArgTableRow>
<ArgTableRow arg="common-name-regexp" typ="string" unset="1">Matches radios of CAPs whose certificate common name matches this regular expression. `/interface/wifi/capsman/remote-cap` shows the common names.</ArgTableRow>
<ArgTableRow arg="address-ranges" typ="object { address-range: super { address-range-start: address (flags=46)
, [address-range-end] -address (flags=46)
 }
 }" unset="1">Matches radios of CAPs whose IP address is in these ranges. CAPs that connected by MAC address do not match.</ArgTableRow>
<ArgTableRow arg="supported-bands" typ="multi { array-id, supported-band: enum ()
 }" unset="1">Matches radios that support all the listed bands, for example `5ghz-ax`. An `ax` radio also supports the older bands of its frequency (`5ghz-ac`, `2ghz-n` and so on), so a rule for older radios also matches it; put the rules for newer radios first.</ArgTableRow>
<ArgTableRow arg="supported-hw-caps" typ="multi { array-id, supported-hw-cap: enum ()
 }" unset="1">Matches radios that have all the listed capabilities, as shown in `hw-caps` in `/interface/wifi/radio`.</ArgTableRow>
<ArgTableRow arg="action" typ="enum (none | create-enabled | create-disabled | create-dynamic-enabled | use-network-config)" mandatory="1">
What to do with a matching radio.
- `create-dynamic-enabled` - create enabled dynamic interfaces; they cannot be edited or referenced in other menus, and are created again when the CAP reconnects.
- `create-enabled` - create enabled static interfaces.
- `create-disabled` - create disabled static interfaces.
- `use-network-config` - give the radio the settings of `/interface/wifi/network`.
- `none` - leave the radio unprovisioned.
</ArgTableRow>
<ArgTableRow arg="master-configuration" typ="enum" unset="1">Configuration profile of the master interface created for the radio.</ArgTableRow>
<ArgTableRow arg="slave-configurations" typ="multi { array-id, slave-configuration: enum
 }" unset="1">Configuration profiles of the slave interfaces (more SSIDs on the same radio); one slave interface for each.</ArgTableRow>
<ArgTableRow arg="multi-link-mode" typ="enum (auto | disabled | master | all)" unset="1">
Multi-Link Operation (MLO) for Wi-Fi 7 radios.
- `disabled` (default) - no MLD interface.
- `auto`, `all` - master and slave interfaces become links of MLD interfaces; CAPsMAN creates the MLD interface if it does not exist.
- `master` - only the master interface becomes an MLD link.
</ArgTableRow>
<ArgTableRow arg="name-format" typ="string">Name of the master interface. `%I` is the CAP's identity, `%C` the common name of its certificate, `%R` the radio MAC address (`%r` in lower case). A number is added when the name is not unique. Slave interfaces get the same name with a number added, for example `ap-meeting-5g2`. Default: `cap-wifi`.</ArgTableRow>
<ArgTableRow arg="slave-name-format" typ="string">Name of the slave interfaces. `%v` is replaced with `virtual`, `%m` with the master interface name, and `%I`, `%C`, `%R`, `%r` as in `name-format`. Without `name-format` and `slave-name-format`, slaves are named `<master>-virtual1` and so on.</ArgTableRow>
</ArgTable>
