# interface

> MPLS settings of interfaces. An entry sets the MPLS MTU of an interface, the largest labeled packet the router sends on it. See Control word for an example.

-----------

## mpls/interface 
**Conditions:** !smips
**Type:** Directory

MPLS settings of interfaces. An entry sets the MPLS MTU of an interface, the largest labeled packet the router sends on it. See [Control word](./docs/user-guides/routing-and-networking-protocols/mpls/vpls/control-word/) for an example.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">Disabled.</ArgTableRow>
<ArgTableRow arg="*" typ="builtin"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="enum ()" mandatory="1">Interface or interface list the entry applies to.</ArgTableRow>
<ArgTableRow arg="mpls-mtu" typ="num" unset="1">Largest MPLS packet, labels included, that the router sends on the interface. VPLS frames that do not fit are fragmented when the pseudowire uses the control word, and dropped when it does not.</ArgTableRow>
<ArgTableRow arg="input" typ="bool" unset="1"></ArgTableRow>
</ArgTable>
