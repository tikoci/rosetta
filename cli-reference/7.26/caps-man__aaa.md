# aaa

> RADIUS settings of CAPsMAN for MAC authentication and accounting.

-----------

## caps-man/aaa 
**Package:** wireless-rep
**Type:** Settings Directory

RADIUS settings of CAPsMAN for MAC authentication and accounting.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="mac-format" typ="string">How the MAC address of a client is written in the User-Name of MAC authentication and MAC accounting requests. Default: XX:XX:XX:XX:XX:XX.</ArgTableRow>
<ArgTableRow arg="mac-mode" typ="enum (as-username | as-username-and-password) { as-username:0, as-username-and-password:1 }">
Password of MAC authentication requests.
- `as-username` (default) - an empty password.
- `as-username-and-password` - the same value as User-Name.
</ArgTableRow>
<ArgTableRow arg="mac-caching" typ="alt { mac-caching-disable: enum (disabled) { disabled:0 }
, mac-caching-time: time
 }">How long RADIUS MAC authentication answers are cached; `disabled` asks the RADIUS server every time. Default: disabled.</ArgTableRow>
<ArgTableRow arg="interim-update" typ="alt { interim-update-disable: enum (disabled) { disabled:0 }
, interim-update-time: time
 }">Default interval of RADIUS accounting updates; the RADIUS server can change it with Acct-Interim-Interval. Default: disabled.</ArgTableRow>
<ArgTableRow arg="called-format" typ="enum (mac:ssid | mac | ssid)">Format of the Called-Station-Id sent to RADIUS: `mac`, `mac:ssid` or `ssid`. Match it with `called-id` of the RADIUS client entries. Default: mac:ssid.</ArgTableRow>
</ArgTable>
