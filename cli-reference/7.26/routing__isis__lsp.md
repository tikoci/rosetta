# lsp

> The IS-IS link-state database: the LSPs of all routers at each level. Read-only.

-----------

## routing/isis/lsp 
**Type:** Directory

The IS-IS link-state database: the LSPs of all routers at each level. Read-only.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum">Instance that holds the LSP.</ArgTableRow>
<ArgTableRow arg="level" typ="enum (l1 | l2)">Level of the LSP: `l1` or `l2`.</ArgTableRow>
<ArgTableRow arg="lsp-id" typ="string">LSP ID: the system ID of the originating router, the pseudonode byte (`00` for the router itself, another value for the pseudonode LSP of a broadcast link it is DIS for) and the fragment number.</ArgTableRow>
<ArgTableRow arg="age" typ="num">Remaining lifetime of the LSP, in seconds. LSPs are sent with 1200 seconds.</ArgTableRow>
<ArgTableRow arg="checksum" typ="num">Checksum of the LSP.</ArgTableRow>
<ArgTableRow arg="sequence" typ="num">Sequence number. The originating router increases it with each new version of its LSP.</ArgTableRow>
<ArgTableRow arg="body" typ="string" unset="1">Contents of the LSP: `areas`, `nlpid`, IS neighbors (`is-reach`, `is-reach-ext`) and prefixes with metrics (`ip-reach`, `ip-reach-ext`, `ip6-reach`).</ArgTableRow>
</ArgTable>
