# aaa

> AAA profiles: how an access point talks to RADIUS servers for MAC address authentication and accounting. Assign a profile with aaa= on an interface or a configuration profile, or set its parameters inline as aaa.. In...

-----------

## interface/wifi/aaa 
**Type:** Directory

AAA profiles: how an access point talks to RADIUS servers for MAC address authentication and accounting. Assign a profile with `aaa=` on an interface or a configuration profile, or set its parameters inline as `aaa.<parameter>`. In the format parameters, `a` and `A` stand for one hex digit of the client MAC address in lower and upper case, `i` and `I` for one hex digit of the AP interface MAC address, `N` for the interface name and `S` for the SSID. All other characters are used as they are. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="username-format" typ="string" unset="1">Format of the User-Name attribute that the AP sends to the RADIUS server for MAC address authentication. Default: `AA:AA:AA:AA:AA:AA`.</ArgTableRow>
<ArgTableRow arg="password-format" typ="string" unset="1">Format of the value from which the AP calculates the User-Password attribute for MAC address authentication. Default: empty.</ArgTableRow>
<ArgTableRow arg="called-format" typ="string" unset="1">Format of the Called-Station-Id attribute in the AP's messages to RADIUS servers. Default: `II-II-II-II-II-II:S`.</ArgTableRow>
<ArgTableRow arg="calling-format" typ="string" unset="1">Format of the Calling-Station-Id attribute in the AP's messages to RADIUS servers. Default: `AA:AA:AA:AA:AA:AA`.</ArgTableRow>
<ArgTableRow arg="mac-caching" typ="alt { mac-caching-disable: enum (disabled) { disabled:0 }
, mac-caching-time: time
 }" unset="1">How long the AP caches RADIUS server replies for MAC address authentication: `disabled` or a time. Caching prevents client authentication from timing out when the RADIUS server replies slowly. Default: disabled.</ArgTableRow>
<ArgTableRow arg="interim-update" typ="alt { interim-update-disable: enum (disabled) { disabled:0 }
, interim-update-time: time [1 .. ]
 }" unset="1">Interval of interim accounting updates to the RADIUS server: `disabled` or a time of 1s or longer. Default: 5m.</ArgTableRow>
<ArgTableRow arg="nas-identifier" typ="string" unset="1">Value of the NAS-Identifier attribute in the AP's messages to RADIUS servers. Default: the router identity (`/system/identity`).</ArgTableRow>
</ArgTable>
