# rule

> Routing filter rules. A protocol uses a chain of rules by its name, for example input.filter and output.filter-chain of a BGP connection. The rule syntax, the properties and the operators are described in Route...

-----------

## routing/filter/rule 
**Type:** Directory

Routing filter rules. A protocol uses a chain of rules by its name, for example `input.filter` and `output.filter-chain` of a BGP connection. The rule syntax, the properties and the operators are described in [Route Selection and Filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="chain" typ="enum" mandatory="1">Name of the chain the rule belongs to. The rules of a chain run in order. A route that reaches the end of the chain without `accept` is rejected.</ArgTableRow>
<ArgTableRow arg="rule" typ="remote">The rule in the routing filter syntax, for example `if (dst-len > 24) { reject }`. A rule with a syntax error is not added: the command prints the error.</ArgTableRow>
</ArgTable>
