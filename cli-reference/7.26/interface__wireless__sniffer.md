# sniffer

> RouterOS settings reference for /interface/wireless/sniffer.

-----------

## interface/wireless/sniffer 
**Package:** wireless-rep
**Type:** Settings Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="multiple-channels" typ="bool">Whether to sniff multiple channels or a single channel. **No** means that all channel settings will be taken from **/interface/wireless**. **Yes** means that all channel settings will be taken from **scan-list** under **/interface/wireless**. Default: `no`.</ArgTableRow>
<ArgTableRow arg="channel-time" typ="time">How long to sniff each channel. Used only if **multiple-channels=yes**. Default: `200ms`.</ArgTableRow>
<ArgTableRow arg="only-headers" typ="bool">If set to yes, then the sniffer will capture only information stored in frame headers. Default: `no`.</ArgTableRow>
<ArgTableRow arg="receive-errors" typ="bool">Whether to process packets which have been received with errors as judged by their FCS. Default: `no`.</ArgTableRow>
<ArgTableRow arg="memory-limit" typ="num">Allocated memory buffer in kilobytes used to store captured data. Default: `10`.</ArgTableRow>
<ArgTableRow arg="file-name" typ="string">Name of the file where to store captured data. Default: `""`.</ArgTableRow>
<ArgTableRow arg="file-limit" typ="num">Allocated file size in bytes which will be used to store captured data. Applicable if **file-name** is specified. Default: `10`.</ArgTableRow>
<ArgTableRow arg="streaming-enabled" typ="bool">Whether to stream captured data to the specified streaming server. Default: `no`.</ArgTableRow>
<ArgTableRow arg="streaming-server" typ="super { ip: ipAddr
, [port] [ :num [1 .. 65535]]
 }">IP address of the streaming server. Default: `0.0.0.0`.</ArgTableRow>
<ArgTableRow arg="streaming-max-rate" typ="num">Maximum packets per second allowed. **0** equals unlimited. Default: `0`.</ArgTableRow>
</ArgTable>
