# show

> Shows a summary of the Wi-Fi interfaces of the router and their clients: the number of APs and clients by band, standard and security, the total traffic and the used frequencies. Values that do not apply are left out.

-----------

## interface/wifi/dashboard/show 
**Type:** Command

Shows a summary of the Wi-Fi interfaces of the router and their clients: the number of APs and clients by band, standard and security, the total traffic and the used frequencies. Values that do not apply are left out.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="multi { array-id, interface: iface_enum
 }" unset="1">Interfaces to include in the summary. Default: all Wi-Fi interfaces.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="ifaces" typ="num">Number of Wi-Fi interfaces.</ArgTableRow>
<ArgTableRow arg="aps-total" typ="num">Number of interfaces in AP mode.</ArgTableRow>
<ArgTableRow arg="aps-run" typ="num">Number of AP interfaces that are running.</ArgTableRow>
<ArgTableRow arg="slaveaps-total" typ="num"></ArgTableRow>
<ArgTableRow arg="aps-2g" typ="num">Number of AP interfaces in the 2.4 GHz band.</ArgTableRow>
<ArgTableRow arg="aps-5g" typ="num">Number of AP interfaces in the 5 GHz band.</ArgTableRow>
<ArgTableRow arg="aps-6g" typ="num">Number of AP interfaces in the 6 GHz band.</ArgTableRow>
<ArgTableRow arg="aps-be" typ="num">Number of AP interfaces that use 802.11be (Wi-Fi 7).</ArgTableRow>
<ArgTableRow arg="aps-ax" typ="num">Number of AP interfaces that use 802.11ax (Wi-Fi 6).</ArgTableRow>
<ArgTableRow arg="aps-ac" typ="num">Number of AP interfaces that use 802.11ac (Wi-Fi 5).</ArgTableRow>
<ArgTableRow arg="aps-n" typ="num">Number of AP interfaces that use 802.11n (Wi-Fi 4).</ArgTableRow>
<ArgTableRow arg="aps-ofdm" typ="num"></ArgTableRow>
<ArgTableRow arg="stas-total" typ="num">Number of connected clients.</ArgTableRow>
<ArgTableRow arg="stas-2ghz" typ="num">Number of clients in the 2.4 GHz band.</ArgTableRow>
<ArgTableRow arg="stas-5ghz" typ="num">Number of clients in the 5 GHz band.</ArgTableRow>
<ArgTableRow arg="stas-6ghz" typ="num">Number of clients in the 6 GHz band.</ArgTableRow>
<ArgTableRow arg="stas-open" typ="num">Number of clients on open networks.</ArgTableRow>
<ArgTableRow arg="stas-wpa" typ="num">Number of clients that use WPA.</ArgTableRow>
<ArgTableRow arg="stas-wpa2" typ="num">Number of clients that use WPA2.</ArgTableRow>
<ArgTableRow arg="stas-wpa3" typ="num">Number of clients that use WPA3.</ArgTableRow>
<ArgTableRow arg="stas-eap" typ="num">Number of clients that use EAP authentication.</ArgTableRow>
<ArgTableRow arg="stas-ft" typ="num">Number of clients that use fast transition (802.11r). They are also counted by their WPA version.</ArgTableRow>
<ArgTableRow arg="stas-be" typ="num">Number of clients that use 802.11be (Wi-Fi 7).</ArgTableRow>
<ArgTableRow arg="stas-ax" typ="num">Number of clients that use 802.11ax (Wi-Fi 6).</ArgTableRow>
<ArgTableRow arg="stas-ac" typ="num">Number of clients that use 802.11ac (Wi-Fi 5).</ArgTableRow>
<ArgTableRow arg="stas-n" typ="num">Number of clients that use 802.11n (Wi-Fi 4).</ArgTableRow>
<ArgTableRow arg="stas-ofdm" typ="num"></ArgTableRow>
<ArgTableRow arg="bw-total-down" typ="num">Total download rate of the clients.</ArgTableRow>
<ArgTableRow arg="bw-total-up" typ="num">Total upload rate of the clients.</ArgTableRow>
<ArgTableRow arg="ap-freqs" typ="multi { array-id, array-id, array-id, range: super { start: num
, [end] -num
, [value] :num
 }
 }">Frequency ranges (MHz) that the AP interfaces use, with the number of AP interfaces on each. For example, `5490-5570:1`.</ArgTableRow>
<ArgTableRow arg="sta-freqs" typ="multi { array-id, array-id, array-id, range: super { start: num
, [end] -num
, [value] :num
 }
 }">Frequency ranges (MHz) that the connected clients use, with the number of clients on each. For example, `5490-5570:1`.</ArgTableRow>
</ArgTable>
