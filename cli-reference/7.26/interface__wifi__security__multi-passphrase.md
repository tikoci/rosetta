# multi-passphrase

> Private pre-shared keys (PPSK): passphrases in named groups, each with its own VLAN, isolation and expiry. Use a group with multi-passphrase-group in a security profile or an access list rule. All interfaces share a...

-----------

## interface/wifi/security/multi-passphrase 
**Type:** Directory

Private pre-shared keys (PPSK): passphrases in named groups, each with its own VLAN, isolation and expiry. Use a group with `multi-passphrase-group` in a security profile or an access list rule. All interfaces share a limit of 10000 passphrases. An interface caches the passphrases of its group, and authentication is slower until caching completes, which can take minutes for thousands of entries. With an access list rule, caching starts at the first match of the group. Multi-passphrase does not work with WPA3-PSK. See [WiFi](./docs/wireless/wifi/) and [Per-device passphrases and VLANs on one SSID](./docs/wireless/wifi/configuring-ppsk/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled.</ArgTableRow>
<ArgTableRow arg="E" typ="expired">The passphrase has passed its `expires` time.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="group" typ="string" mandatory="1">Group of the entry. Assigning the group to a security profile or an access list rule allows all passphrases of the group.</ArgTableRow>
<ArgTableRow arg="passphrase" typ="string" mandatory="1">Passphrase for PSK authentication, up to 63 characters. Several clients can use the same passphrase. It does not work with WPA3-PSK.</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" unset="1">VLAN ID of the clients that use this passphrase, 0..4095. Devices without VLAN offloading (such as HaLow or wifi-qcom-ac APs) refuse clients that get a VLAN ID. Default: none.</ArgTableRow>
<ArgTableRow arg="expires" typ="date" unset="1">Date and time (`YYYY-MM-DD HH:MM:SS`) after which this passphrase stops working. Clients that use it are disconnected, and new clients cannot connect with it. Other passphrases of the group are not affected. When unset, the passphrase does not expire.</ArgTableRow>
<ArgTableRow arg="isolation" typ="bool" unset="1">Whether clients that use this passphrase are isolated from other clients of the AP. The AP does not forward traffic from an isolated client to other clients, nor unicast traffic from other clients to it. Default: no.</ArgTableRow>
</ArgTable>
