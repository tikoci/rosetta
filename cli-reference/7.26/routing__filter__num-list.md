# num-list

> Lists of numbers. AS path regexps use a list as [[:list:]], for example ^[[:list:]], and numeric matchers as in list, for example if (bgp-input-remote-as in list). See Route Selection and Filtering.

-----------

## routing/filter/num-list 
**Type:** Directory

Lists of numbers. AS path regexps use a list as `[[:list:]]`, for example `^[[:list:]]`, and numeric matchers as `in list`, for example `if (bgp-input-remote-as in list)`. See [Route Selection and Filtering](./docs/user-guides/routing-and-networking-protocols/route-selection-and-filtering/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="list" typ="enum" mandatory="1">Name of the list. Entries with the same name form one list.</ArgTableRow>
<ArgTableRow arg="range" typ="range">Number or range of numbers, for example `100-1500`.</ArgTableRow>
</ArgTable>
