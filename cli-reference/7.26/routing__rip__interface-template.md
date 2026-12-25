# interface-template

> Interface templates select the interfaces a RIP instance runs on and set how RIP uses them. /routing/rip/interface lists the interfaces that match. See RIP.

-----------

## routing/rip/interface-template 
**Type:** Directory

Interface templates select the interfaces a RIP instance runs on and set how RIP uses them. `/routing/rip/interface` lists the interfaces that match. See [RIP](./docs/user-guides/routing-and-networking-protocols/unicast/rip/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum" mandatory="1">RIP instance the template belongs to.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" unset="1">Interfaces or interface lists RIP runs on.</ArgTableRow>
<ArgTableRow arg="source-addresses" typ="object { address: address (flags=46)
 }" unset="1"></ArgTableRow>
<ArgTableRow arg="cost" typ="num">Added to the metric of every route received on the interface. Default: 1.</ArgTableRow>
<ArgTableRow arg="split-horizon" typ="bool"></ArgTableRow>
<ArgTableRow arg="poison-reverse" typ="bool">With poison reverse (the default), routes learned on the interface are advertised back on it with metric 16. With `poison-reverse=no`, they are not advertised on that interface at all. Default: yes.</ArgTableRow>
<ArgTableRow arg="key-chain" typ="enum" unset="1">Key chain from `/routing/rip/keys` for MD5 authentication. Both ends of a link need the same key ID and key. Updates without the key or with a wrong key are logged as `route,rip,warning` messages and their routes are not accepted. The chain names at the two ends do not need to match. When `password` is set too, the key chain is used.</ArgTableRow>
<ArgTableRow arg="password" typ="string" unset="1">Password for plain-text authentication. It is sent unencrypted in every update. Should be set only when plain-text authentication is needed.</ArgTableRow>
<ArgTableRow arg="mode" typ="enum (passive | strict)" unset="1">
How RIP uses the interface:
- `passive` - Do not send updates on the interface, receive them.
- `strict` - Send updates only as unicast to the static neighbors and ignore multicast updates.
Without `mode`, updates are sent to 224.0.0.9 and received from every router on the interface.
</ArgTableRow>
<ArgTableRow arg="use-bfd" typ="bool" unset="1">Whether to use BFD for the neighbors on this interface. BFD needs a `/routing/bfd/configuration` entry that allows the interface. When the BFD session goes down, the routes learned from that neighbor are removed.</ArgTableRow>
</ArgTable>
