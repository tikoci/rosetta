# advertise-filter

> Ordered list of rules that decide which label bindings the router advertises to LDP neighbors. A binding that matches no rule is advertised. Changes apply to the mappings that neighbors already have only after the...

-----------

## mpls/ldp/advertise-filter 
**Conditions:** !smips
**Type:** Directory

Ordered list of rules that decide which label bindings the router advertises to LDP neighbors. A binding that matches no rule is advertised. Changes apply to the mappings that neighbors already have only after the LDP instance restarts. See [LDP](./docs/user-guides/routing-and-networking-protocols/mpls/ldp/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="vrf" typ="enum (any) { any:0xffffffff }" unset="1"></ArgTableRow>
<ArgTableRow arg="prefix" typ="address (flags=46/)" unset="1">Prefix to match. A rule matches a binding whose prefix it includes.</ArgTableRow>
<ArgTableRow arg="neighbor" typ="address (flags=46/)" unset="1">Neighbor to which this filter applies.</ArgTableRow>
<ArgTableRow arg="advertise" typ="bool" unset="1">Whether to advertise label bindings to the neighbors for the specified prefix. If parameter is unset then matching prefix is not advertised.</ArgTableRow>
</ArgTable>
