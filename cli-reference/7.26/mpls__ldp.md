# ldp

> LDP instances. An instance sets the LSR ID, the transport addresses and the address families. See LDP.

-----------

## mpls/ldp 
**Conditions:** !smips
**Type:** Directory

LDP instances. An instance sets the LSR ID, the transport addresses and the address families. See [LDP](./docs/user-guides/routing-and-networking-protocols/mpls/ldp/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="lsr-id" typ="ipAddr" unset="1">Unique label switching router's ID.</ArgTableRow>
<ArgTableRow arg="path-vector-limit" typ="num" unset="1">Max path vector limit used for loop detection. Works in combination with the `loop-detect` property.</ArgTableRow>
<ArgTableRow arg="hop-limit" typ="num" unset="1">Max hop limit used for loop detection. Works in combination with the `loop-detect` property.</ArgTableRow>
<ArgTableRow arg="loop-detect" typ="bool" unset="1">Defines whether to run LSP loop detection. Will not work correctly if not enabled on all LSRs. Should be used only on non-TTL networks such as ATMs.</ArgTableRow>
<ArgTableRow arg="use-explicit-null" typ="bool" unset="1">Whether to distribute explicit null label bindings for the router's own networks instead of implicit null: label 0 (`expl-null`) for IPv4 networks and label 2 (`expl-null6`) for IPv6 networks. With `yes`, the previous router keeps the label up to this router (no penultimate hop popping). Restart the LDP instance after a change.</ArgTableRow>
<ArgTableRow arg="distribute-for-default" typ="bool" unset="1">Defines whether to map label for the default route.</ArgTableRow>
<ArgTableRow arg="transport-addresses" typ="multi { array-id, transport-address: address (flags=46)
 }" unset="1">Specifies LDP session connection origin addresses and also advertises these addresses as transport addresses to LDP neighbors.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" unset="1">Name of the VRF table this instance will operate on.</ArgTableRow>
<ArgTableRow arg="afi" typ="ubit (ip, ipv6)" unset="1">Address families the instance supports. With `ip,ipv6` and an IPv6 transport address, two neighbors that both prefer IPv6 use an IPv6 session and exchange IPv4 and IPv6 labels.</ArgTableRow>
<ArgTableRow arg="preferred-afi" typ="enum (ip | ipv6)" unset="1">Determines which address family connection is preferred. Value is also set in dual-stack element (if used).</ArgTableRow>
<ArgTableRow arg="tcp-md5-key" typ="string" unset="1">Key used to authenticate the TCP connection of all LDP sessions of the instance with a TCP MD5 signature as described in [RFC 2385](https://www.rfc-editor.org/rfc/rfc2385). A key set on a [`/mpls/ldp/neighbor`](./docs/cli-reference/mpls/ldp/neighbor/) entry takes precedence for that neighbor. Both ends of a session must use the same key. Leave empty to disable authentication. At most 80 characters. Changing the key restarts the LDP instance. The key is sensitive: `print` hides it and `/export` leaves it out unless `show-sensitive` is given.</ArgTableRow>
</ArgTable>
