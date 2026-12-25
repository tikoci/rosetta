# interworking-profiles

> IEEE 802.11u interworking and Hotspot 2.0 information that an access point advertises. See Interworking profiles.

-----------

## interface/wireless/interworking-profiles 
**Package:** wireless-rep
**Type:** Directory

IEEE 802.11u interworking and Hotspot 2.0 information that an access point advertises. See [Interworking profiles](./docs/wireless/abgn/interworking-profiles/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the Interworking profile.</ArgTableRow>
<ArgTableRow arg="network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard) { private:0, private-with-guest:1, public-chargeable:2, public-free:3, personal-device:4, emergency-only:5, test:14, wildcard:15 }">
Information about network access type. A client sends a probe request frame with network-type set to a value it is interested in. It will receive replies only from access points with the same value (except the case of wildcard).
- `emergency-only` - A network dedicated and limited to accessing emergency services;.
- `personal-device` - A network of personal devices. An example of this type of network is a camera that is attached to a printer, thereby forming a network for the purpose of printing pictures;.
- `private` - Network for users with user accounts. Usually used in enterprises for employees, not guests;.
- `private-with-guest` - Same as private, but guest accounts are available;.
- `public-chargeable` - A network that is available to anyone willing to pay. For example, a subscription to Hotspot 2.0 service or in-room internet access in a hotel;.
- `public-free` - A network is available to anyone without any fee. For example, municipal network in city or airport Hotspot;.
- `test` - A network used for testing and experimental uses. Not used in production;.
- `wildcard` (default) - It is used on Wireless clients. Sending a probe request with a wildcard as a network type value will make all Interworking Access Points respond despite their actual network-type setting.
</ArgTableRow>
<ArgTableRow arg="internet" typ="bool">Whether the internet is available through this connection or not. This information is included in the Interworking element. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="asra" typ="bool">Additional Steps Required for Access. Set to `yes`, if a user should take additional steps to access the internet, like the walled garden. Default: `no`.</ArgTableRow>
<ArgTableRow arg="esr" typ="bool">Emergency services reachable (ESR). Set to `yes` in order to indicate that emergency services are reachable through the access point. Default: `no`.</ArgTableRow>
<ArgTableRow arg="uesa" typ="bool">
Unauthenticated emergency service accessible (UESA).
- `no` (default) - Indicates that no unauthenticated emergency services are reachable through this Access Point;.
- `yes` - Indicates that higher layer unauthenticated emergency services are reachable through this Access Point.
</ArgTableRow>
<ArgTableRow arg="venue" typ="enum (unspecified | disabled) { unspecified:0, disabled:0xffffffff }"></ArgTableRow>
<ArgTableRow arg="hessid" typ="macAddr">Homogenous extended service set identifier (HESSID). Devices that provide access to the same external networks are in one homogenous extended service set. This service set can be identified by the HESSID that is the same on all access points in this set. The 6-byte value of HESSID is represented as a MAC address. It should be globally unique, therefore it is advised to use one of the MAC addresses of the access points in the service set. Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="hotspot20" typ="bool">Indicates Hotspot 2.0 capability of the Access Point. Default: `yes`.</ArgTableRow>
<ArgTableRow arg="hotspot20-dgaf" typ="bool">
Downstream Group-Addressed Forwarding (DGAF). Sets value of DGAF bit to indicate whether multicast and broadcast frames to clients are disabled or enabled. To disable multicast and broadcast frames set `multicast-helper=full`.
- `yes` (default) - Multicast and broadcast frames to clients are enabled;.
- `no` - Multicast and broadcast frames to clients are disabled.
</ArgTableRow>
<ArgTableRow arg="roaming-ois" typ="multi { array-id, roaming-oi: string
 }"></ArgTableRow>
<ArgTableRow arg="venue-names" typ="object { venue-name: composite { venue-name-name: string
, venue-name-lang: string
 }
 }">Venue name can be used to provide additional info on the venue. It can help the client to choose a proper Access Point. The Venue-names parameter consists of zero or more duples that contain Venue Name and Language Code: `venue-names=CoffeeShop:eng,TiendaDeCafe:es` The Language Code field value is a two or three-character language code selected from ISO-639.</ArgTableRow>
<ArgTableRow arg="authentication-types" typ="object { authentication-type: composite { authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
, authentication-type-url: string
 }
 }">This property is only effective when asra is set to `yes`. Value of `url` is optional and not needed if `dns-redirection` or `online-enrollment` is selected. To set the value of `url` to empty string use double quotes. For example: `authentication-types=online-enrollment:""`.</ArgTableRow>
<ArgTableRow arg="ipv4-availability" typ="enum (not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }">
Information about what IPv4 address and access is available.
- `not-available` (default) - Address type not available;.
- `public` - Public IPv4 address available;.
- `port-restricted` - Port-restricted IPv4 address available;.
- `single-nated` - Single NATed private IPv4 address available;.
- `double-nated` - Double NATed private IPv4 address available;.
- `port-restricted-single-nated` -port-restricted IPv4 address and single NATed IPv4 address available;
- `port-restricted-double-nated` - Port-restricted IPv4 address and double NATed IPv4 address available;.
- `unknown` - Availability of the address type is not known.
</ArgTableRow>
<ArgTableRow arg="ipv6-availability" typ="enum (not-available | available | unknown) { not-available:0, available:1, unknown:2 }">
Information about what IPv6 address and access is available.
- `not-available` (default) - Address type not available;.
- `available` - Address type available;.
- `unknown` - Availability of the address type is not known.
</ArgTableRow>
<ArgTableRow arg="realms" typ="object { realm: composite { realm-name: string
, realm-authentication: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }">Information about supported realms and the corresponding EAP method. `realms=example.com:eap-tls,foo.ba:not-specified`.</ArgTableRow>
<ArgTableRow arg="realms-raw" typ="multi { array-id, realm-raw: string
 }">Set NAI Realm ANQP-element manually. Default: `""`.</ArgTableRow>
<ArgTableRow arg="3gpp-raw" typ="string">Cellular network advertisement information - country and network codes. This helps Hotspot 2.0 clients in the selection of an Access Point to access 3GPP network. Please see 3GPP TS 24.302. (Annex H) for a format of this field. This value is sent in an ANQP response if queried. Default: `""`.</ArgTableRow>
<ArgTableRow arg="3gpp-info" typ="object { 3gpp: composite { 3gpp-mcc: string
, 3gpp-mnc: string
 }
 }">Cellular network advertisement information - country and network codes. This helps Hotspot 2.0 clients in the selection of an Access Point to access 3GPP network. Written as "mcc/mnc". Usage is identical to "3gpp-raw", but without using hex. Multiple mcc/mnc pairs can be defined, by separating them with a comma.</ArgTableRow>
<ArgTableRow arg="domain-names" typ="multi { array-id, domain-name: string
 }">None or more fully qualified domain names (FQDN) that indicate the entity operating the Hotspot. A station that is connecting to the Access Point can request this ANQP property and check if there is a suffix match with any of the domain names it has credentials to. Default: `""`.</ArgTableRow>
<ArgTableRow arg="operator-names" typ="object { operator-name: composite { operator-name-name: string
, operator-name-lang: string
 }
 }">Sets operator name. Language must be specified for each operator name entry. Operator-names parameter consists of zero or more duples that contain Operator Name and Language Code: `operator-names=BestOperator:eng,MejorOperador:es` The Language Code field value is a two or three-character language code selected from ISO-639.</ArgTableRow>
<ArgTableRow arg="wan-status" typ="enum (reserved | up | down | test) { reserved:0, up:1, down:2, test:3 }">Information about the status of the Access Point's WAN connection. The value `reserved` indicates status is not advertised. Default: `reserved`.</ArgTableRow>
<ArgTableRow arg="wan-symmetric" typ="bool">Whether the WAN link is symmetric (upload and download speeds are the same) or not. Default: `no`.</ArgTableRow>
<ArgTableRow arg="wan-at-capacity" typ="bool">Whether the Access Point or the network is at its max capacity. If set to `yes` no additional mobile devices will be permitted to associate to the AP. Default: `no`.</ArgTableRow>
<ArgTableRow arg="wan-downlink" typ="num">The downlink speed of the WAN connection set in kbps. If the downlink speed is not known, set to 0. Default: `0`.</ArgTableRow>
<ArgTableRow arg="wan-uplink" typ="num">The uplink speed of the WAN connection set in kbps. If the uplink speed is not known set to 0. Default: `0`.</ArgTableRow>
<ArgTableRow arg="wan-downlink-load" typ="num">
The downlink load of the WAN connection measured over `wan-measurement-duration`. Values from 0 to 255.
- `0` (default) - Unknown;.
- `255` - 100%.
</ArgTableRow>
<ArgTableRow arg="wan-uplink-load" typ="num">
The uplink load of the WAN connection measured over wan-measurement-duration. Values from 0 to 255.
- `0` (default) - Unknown;.
- `255` - 100%.
</ArgTableRow>
<ArgTableRow arg="wan-measurement-duration" typ="num">
Duration during which wan-downlink-load and `wan-uplink-load` are measured. Value is a numeric value from 0 to 65535 representing tenths of seconds.
- `0` (default) - Not measured;.
- `10` - 1 second;.
- `65535` - 1 hour 49 minutes or more.
</ArgTableRow>
<ArgTableRow arg="connection-capabilities" typ="object { connection-cap: composite { protocol: num
, connection-cap2: composite { port: num
, status: enum (closed | open | unknown) { closed:0, open:1, unknown:2 }
 }
 }
 }">
This option allows providing information about the allowed IP protocols and ports. This information can be provided in ANQP response. The first number represents the IP protocol number, the second number represents a port number. Example: `connection-capabilities=6:80:open,17:5060:closed` Setting such a value on an Access Point informs the Wireless client, which is connecting to the Access Point, that HTTP (6 - TCP, 80 - HTTP) is allowed and VoIP (17 - UDP; 5060 - VoIP) is not allowed. This property does not restrict or allow usage of these protocols and ports, it only gives information to station device which is connecting to Access Point.
- `closed` - Set if protocol and port combination is not allowed;.
- `open` - Set if protocol and port combination is allowed;.
- `unknown` - Set if protocol and port combination is either open or closed.
</ArgTableRow>
<ArgTableRow arg="operational-classes" typ="multi { array-id, operational-class: num
 }">Information about other available bands of the same ESS. Default: `""`.</ArgTableRow>
</ArgTable>
