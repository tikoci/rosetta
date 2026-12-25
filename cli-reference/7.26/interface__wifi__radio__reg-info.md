# reg-info

> RouterOS command reference for /interface/wifi/radio/reg-info.

-----------

## interface/wifi/radio/reg-info 
**Type:** Command

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="country" typ="enum">Country to show the limits of.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="ranges" typ="multi { array-id, range: string
 }">Frequency ranges with the maximum power (EIRP), the widest channel, and the limits `indoor` (only indoors) and `dfs` (radar check required).</ArgTableRow>
</ArgTable>
