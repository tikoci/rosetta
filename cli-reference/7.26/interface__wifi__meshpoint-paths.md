# meshpoint-paths

> Shows the HWMP path table of a MeshPoint interface: the next hop and the metric for each mesh node. See Configuring MeshPoint.

-----------

## interface/wifi/meshpoint-paths 
**Type:** Command

Shows the HWMP path table of a MeshPoint interface: the next hop and the metric for each mesh node. See [Configuring MeshPoint](./docs/wireless/wifi/configuring-meshpoint/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="active">The path is active and can be used.</ArgTableRow>
<ArgTableRow arg="P" typ="resolving">Path discovery is in progress.</ArgTableRow>
<ArgTableRow arg="V" typ="sn-valid">The sequence number of the destination is valid.</ArgTableRow>
<ArgTableRow arg="F" typ="fixed">The path was set manually.</ArgTableRow>
<ArgTableRow arg="R" typ="resolved">Path discovery found the path.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="destination" typ="macAddr">MAC address of the destination mesh node.</ArgTableRow>
<ArgTableRow arg="next-hop" typ="macAddr">MAC address of the neighbor that forwards frames to the destination.</ArgTableRow>
<ArgTableRow arg="hops" typ="num">Number of hops to the destination.</ArgTableRow>
<ArgTableRow arg="metric" typ="num">Metric of the path. A path with a lower metric is preferred.</ArgTableRow>
<ArgTableRow arg="packets-queued" typ="num">Number of frames that wait for the path.</ArgTableRow>
<ArgTableRow arg="sn" typ="num">HWMP sequence number of the destination.</ArgTableRow>
<ArgTableRow arg="expiration" typ="num">Time in milliseconds until the path expires.</ArgTableRow>
<ArgTableRow arg="discovery-timeout" typ="num">Timeout of the path discovery in milliseconds.</ArgTableRow>
<ArgTableRow arg="discovery-retries" typ="num">Number of path discovery retries.</ArgTableRow>
<ArgTableRow arg="path-changes" typ="num">Number of times the path changed.</ArgTableRow>
</ArgTable>
