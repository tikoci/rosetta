# interworking

> Interworking profiles: IEEE 802.11u Interworking and Hotspot 2.0 (Release 1) information that the AP advertises. Beacons and probe responses carry the Interworking element (network-type, internet, esr, uesa, venue,...

-----------

## interface/wifi/interworking 
**Type:** Directory

Interworking profiles: IEEE 802.11u Interworking and Hotspot 2.0 (Release 1) information that the AP advertises. Beacons and probe responses carry the Interworking element (`network-type`, `internet`, `esr`, `uesa`, `venue`, `hessid`), the Roaming Consortium element and the Hotspot 2.0 Indication. The other parameters are ANQP elements, which clients query before they associate. Assign a profile with `interworking=` on an interface or a configuration profile, or set its parameters inline as `interworking.<parameter>`. See [Interworking for WiFi6](./docs/wireless/wifi/interworking-for-wifi6/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard) { private:0, private-with-guest:1, public-chargeable:2, public-free:3, personal-device:4, emergency-only:5, test:14, wildcard:15 }" unset="1">
Access network type that the AP advertises in the Interworking element. A client sends probe requests with the type it wants and gets answers only from APs with that type, unless it asks for `wildcard`.
- `private` - Network for users with accounts, such as company employees.
- `private-with-guest` - The same, with guest accounts.
- `public-chargeable` - Open to anyone who pays, such as a Hotspot 2.0 subscription or hotel internet access.
- `public-free` - Open to anyone without a fee, such as a city or airport hotspot.
- `personal-device` - Network of personal devices, such as a camera connected to a printer.
- `emergency-only` - Limited to emergency services.
- `test` - Testing and experiments, not production.
- `wildcard` (default) - For clients: probe requests with `wildcard` get answers from all interworking APs.
</ArgTableRow>
<ArgTableRow arg="internet" typ="bool" unset="1">Whether internet access is available through the AP. The Interworking element carries it. Default: yes.</ArgTableRow>
<ArgTableRow arg="esr" typ="bool" unset="1">Emergency services reachable (ESR): whether emergency services are reachable through the AP. `esr=yes` sets the ESR bit in the Interworking element. Default: no.</ArgTableRow>
<ArgTableRow arg="uesa" typ="bool" unset="1">
Unauthenticated emergency service accessible (UESA).
- `yes` - Higher-layer unauthenticated emergency services are reachable through the AP.
- `no` (default) - No unauthenticated emergency services are reachable through the AP.
</ArgTableRow>
<ArgTableRow arg="venue" typ="enum (unspecified | disabled) { unspecified:0, disabled:0xffffffff }" unset="1">Venue of the AP, as a group and type in the Interworking element, for example `business-bank`, `mercantile-shopping-mall` or `educational-university-or-college` (group 3, type 3). Default: unspecified.</ArgTableRow>
<ArgTableRow arg="hessid" typ="macAddr" unset="1">Homogeneous extended service set identifier (HESSID), written as a MAC address. All APs that give access to the same external networks share it. It should be globally unique, so use a MAC address of one of the APs. When set, the Interworking element carries it.</ArgTableRow>
<ArgTableRow arg="hotspot20" typ="bool" unset="1">Whether the AP advertises Hotspot 2.0 capability. `no` removes the Hotspot 2.0 Indication element from beacons. Default: yes.</ArgTableRow>
<ArgTableRow arg="hotspot20-dgaf" typ="bool" unset="1">
Downstream group-addressed forwarding (DGAF).
- `yes` (default) - The AP advertises that multicast and broadcast frames to clients are enabled.
- `no` - The AP advertises that multicast and broadcast frames to clients are disabled. The Hotspot 2.0 Indication shows "DGAF Disabled: 1".
</ArgTableRow>
<ArgTableRow arg="roaming-ois" typ="multi { array-id, roaming-oi: string
 }" unset="1">Organization identifiers (OI) of the subscription service providers whose networks are reachable through the AP, as comma-separated hex strings, for example `roaming-ois=f4f5e8f5f4,baa2D00100,baa2d00000`. An OI is usually a 24-bit OUI or company identifier, sometimes longer (OUI-36). Beacons carry them in the Roaming Consortium element.</ArgTableRow>
<ArgTableRow arg="venue-names" typ="object { venue-name: composite { venue-name-name: string
, venue-name-lang: string
 }
 }" unset="1">Venue names with a two- or three-letter ISO-639 language code, as `name:lang` pairs, for example `venue-names=CoffeeShop:eng,TiendaDeCafe:es`. Clients can use them to choose an AP. An ANQP element.</ArgTableRow>
<ArgTableRow arg="authentication-types" typ="object { authentication-type: composite { authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
, authentication-type-url: string
 }
 }" unset="1">Network authentication types, as `type:url` pairs: `terms-and-conditions`, `online-enrollment`, `https-redirection` or `dns-redirection`. The URL is optional and not needed for `dns-redirection` or `online-enrollment`. An empty URL is written with double quotes: `authentication-types=online-enrollment:""`.</ArgTableRow>
<ArgTableRow arg="ipv4-availability" typ="enum (not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }" unset="1">
IPv4 address type available through the AP. An ANQP element.
- `not-available` (default) - No IPv4 address.
- `public` - Public IPv4 address.
- `port-restricted` - Port-restricted IPv4 address.
- `single-nated` - Private IPv4 address behind one NAT.
- `double-nated` - Private IPv4 address behind two NATs.
- `port-restricted-single-nated` - Port-restricted and single-NATed IPv4 address.
- `port-restricted-double-nated` - Port-restricted and double-NATed IPv4 address.
- `unknown` - Not known.
</ArgTableRow>
<ArgTableRow arg="ipv6-availability" typ="enum (not-available | available | unknown) { not-available:0, available:1, unknown:2 }" unset="1">
IPv6 address type available through the AP. An ANQP element.
- `not-available` (default) - No IPv6 address.
- `available` - IPv6 address available.
- `unknown` - Not known.
</ArgTableRow>
<ArgTableRow arg="realms" typ="object { realm: composite { realm-name: string
, realm-auth: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }" unset="1">NAI realms and their EAP methods, as `realm:method` pairs with `eap-sim`, `eap-aka`, `eap-tls` or `not-specified`, for example `realms=example.com:eap-tls,foo.ba:not-specified`. An ANQP element.</ArgTableRow>
<ArgTableRow arg="realms-raw" typ="multi { array-id, realm-raw: string
 }" unset="1">NAI Realm ANQP element set by hand, as hex strings. Each string is one NAI Realm Tuple without its NAI Realm Data Field Length: NAI Realm Encoding (1 byte), NAI Realm Length (1 byte), NAI Realm, EAP Method Count (1 byte) and EAP Method Tuples. `realms-raw=00045465737401020d00` advertises the same as `realms=Test:eap-tls`. See 802.11-2016, section 9.4.5.10.</ArgTableRow>
<ArgTableRow arg="3gpp-info" typ="object { 3gpp: composite { 3gpp-mcc: string
, 3gpp-mnc: string
 }
 }" unset="1">Cellular network information, as `mcc/mnc` pairs (country and network codes) separated by commas. It helps Hotspot 2.0 clients choose an AP to reach a 3GPP network. An ANQP element.</ArgTableRow>
<ArgTableRow arg="3gpp-info-raw" typ="string" unset="1">Cellular network information as a hex octet string, in the format of 3GPP TS 24.302 Annex H. The AP sends it in ANQP answers.</ArgTableRow>
<ArgTableRow arg="domain-names" typ="multi { array-id, domain-name: string
 }" unset="1">Fully qualified domain names of the operator of the hotspot. A client can check them for a suffix match with the domains it has credentials for. An ANQP element.</ArgTableRow>
<ArgTableRow arg="operator-names" typ="object { operator-name: composite { operator-name-name: string
, operator-name-lang: string
 }
 }" unset="1">Operator names with a two- or three-letter ISO-639 language code, as `name:lang` pairs, for example `operator-names=BestOperator:eng,MejorOperador:es`. A Hotspot 2.0 ANQP element.</ArgTableRow>
<ArgTableRow arg="wan-status" typ="enum (reserved | up | down | test) { reserved:0, up:1, down:2, test:3 }" unset="1">
Status of the WAN connection of the AP, in the Hotspot 2.0 WAN Metrics element.
- `reserved` (default) - Not used.
- `up` - The WAN link is up.
- `down` - The WAN link is down.
- `test` - The WAN link is in test state.
</ArgTableRow>
<ArgTableRow arg="wan-symmetric" typ="bool" unset="1">Whether the WAN link has the same upload and download speed. Default: no.</ArgTableRow>
<ArgTableRow arg="wan-at-capacity" typ="bool" unset="1">Whether the AP or the network is at full capacity. With `yes` no more mobile devices can associate with the AP. Default: no.</ArgTableRow>
<ArgTableRow arg="wan-downlink" typ="num" unset="1">Downlink speed of the WAN connection in kbps. Use 0 when it is not known. Default: 0.</ArgTableRow>
<ArgTableRow arg="wan-uplink" typ="num" unset="1">Uplink speed of the WAN connection in kbps. Use 0 when it is not known. Default: 0.</ArgTableRow>
<ArgTableRow arg="wan-downlink-load" typ="num" unset="1">Downlink load of the WAN connection over `wan-measurement-duration`, 0..255: 0 is unknown, 255 is 100%. Default: 0.</ArgTableRow>
<ArgTableRow arg="wan-uplink-load" typ="num" unset="1">Uplink load of the WAN connection over `wan-measurement-duration`, 0..255: 0 is unknown, 255 is 100%. Default: 0.</ArgTableRow>
<ArgTableRow arg="wan-measurement-duration" typ="num" unset="1">Period over which `wan-downlink-load` and `wan-uplink-load` are measured, in tenths of a second, 0..65535: 0 is not measured, 10 is 1 second, 65535 is 1 hour 49 minutes or more. Default: 0.</ArgTableRow>
<ArgTableRow arg="connection-capabilities" typ="object { connection-cap: composite { protocol: num
, connection-cap2: composite { port: num
, status: enum (closed | open | unknown) { closed:0, open:1, unknown:2 }
 }
 }
 }" unset="1">Allowed IP protocols and ports, as `protocol:port:status` entries with status `open`, `closed` or `unknown`. `connection-capabilities=6:80:open,17:5060:closed` tells clients that HTTP is allowed and SIP is not. It only informs clients, it does not filter traffic. A Hotspot 2.0 ANQP element.</ArgTableRow>
<ArgTableRow arg="operational-classes" typ="multi { array-id, operational-class: num
 }" unset="1">Other bands available in the same ESS, as operating class numbers. A Hotspot 2.0 ANQP element.</ArgTableRow>
</ArgTable>
