# rpki-check

> Checks a prefix and an origin AS against the ROA data of an RPKI group (prefix origin validation) and prints the state. See RPKI.

-----------

## routing/rpki/rpki-check 
**Type:** Command

Checks a prefix and an origin AS against the ROA data of an RPKI group (prefix origin validation) and prints the state. See [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="prefix" typ="address (flags=46/)">IPv4 or IPv6 prefix to check.</ArgTableRow>
<ArgTableRow arg="group" typ="enum">RPKI group whose data is used.</ArgTableRow>
<ArgTableRow arg="origin-as" typ="num">Origin AS to check.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="result" typ="string">
- `valid` - A ROA covers the prefix with this origin AS and a maximum length that is not shorter than the prefix.
- `invalid` - ROAs cover the prefix, and none of them is valid for this origin AS and prefix length.
- `unknown` - No ROA covers the prefix.

When the group has no data, the command prints `rpki group not ready`.
</ArgTableRow>
</ArgTable>
