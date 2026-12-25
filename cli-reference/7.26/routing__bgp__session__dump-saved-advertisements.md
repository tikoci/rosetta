# dump-saved-advertisements

> Dump saved advertisements from specified BGP session in the \.pcap file. Requires output.keep-sent-attributes=yes on the connection. Without it, the command fails with output.keep-sent-attributes not enabled.

-----------

## routing/bgp/session/dump-saved-advertisements 
**Conditions:** !smips
**Type:** Command

Dump saved advertisements from specified BGP session in the \*.pcap file. Requires `output.keep-sent-attributes=yes` on the connection. Without it, the command fails with `output.keep-sent-attributes not enabled`.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="save-to" typ="string">The filename where to store the PCAP data.</ArgTableRow>
</ArgTable>
