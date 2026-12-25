# interface

> Interfaces on which CAPsMAN accepts CAP connections. The default entry all applies to all interfaces; with forbid=yes on it, only the interfaces with their own entry are allowed.

-----------

## caps-man/manager/interface 
**Package:** wireless-rep
**Type:** Directory

Interfaces on which CAPsMAN accepts CAP connections. The default entry `all` applies to all interfaces; with `forbid=yes` on it, only the interfaces with their own entry are allowed.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default">The default entry (`all`).</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">Whether the entry is disabled. A new entry is created disabled; set `disabled=no`.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum { all }" mandatory="1">Interface, interface list or `all`.</ArgTableRow>
<ArgTableRow arg="forbid" typ="bool">Whether CAPsMAN refuses CAP connections on the interface. Default: no.</ArgTableRow>
</ArgTable>
