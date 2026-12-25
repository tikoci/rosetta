# interface

> Interfaces RIP runs on, created from the interface templates. Read-only. See RIP.

-----------

## routing/rip/interface 
**Type:** Directory

Interfaces RIP runs on, created from the interface templates. Read-only. See [RIP](./docs/user-guides/routing-and-networking-protocols/unicast/rip/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">RIP instance of the interface.</ArgTableRow>
<ArgTableRow arg="interface" typ="iface_enum">Name of the interface.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46)">Address RIP uses on the interface: the IPv4 address, or the link-local address for RIPng.</ArgTableRow>
<ArgTableRow arg="bfd" typ="bool">Whether BFD is used for the neighbors on the interface (`use-bfd` of the template).</ArgTableRow>
</ArgTable>
