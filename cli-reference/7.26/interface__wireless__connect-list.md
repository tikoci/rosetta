# connect-list

> Rules that a station checks when it chooses an access point, and that an access point checks before it sets up a WDS link. See Connect list.

-----------

## interface/wireless/connect-list 
**Package:** wireless-rep
**Type:** Directory

Rules that a station checks when it chooses an access point, and that an access point checks before it sets up a WDS link. See [Connect list](./docs/wireless/abgn/wireless-interface/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="interface" typ="iface_enum" mandatory="1">Each rule in the connect list applies only to one wireless interface that is specified by this setting.</ArgTableRow>
<ArgTableRow arg="connect" typ="bool">
Available options:
- `yes` (default) - Connect to an access point that matches this rule.
- `no` - Do not connect to any access point that matches this rule.
</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">Rule matches only the AP with the specified MAC address. Value *00:00:00:00:00:00* matches always. Default: `00:00:00:00:00:00`.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string">Rule matches access points that have this SSID. Empty value matches any SSID. This property has an effect only when the station mode interface **ssid** is empty, or when the access point mode interface has **wds-ignore-ssid**=*yes*</ArgTableRow>
<ArgTableRow arg="signal-range" typ="composite { min: num [-120 .. 120]
, max: num [-120 .. 120]
 }">Rule matches if signal strength of the access point is within the range. If a station establishes a connection to the access point that is matched by this rule, it will disconnect from that access point when signal strength goes out of the specified range. Default: `-120..120`.</ArgTableRow>
<ArgTableRow arg="allow-signal-out-of-range" typ="alt { signal-out-of-range-always: enum (always) { always:0 }
, signal-out-of-range-time: time
 }">Permits the signal of the access point to be out of the range always or for some time interval.</ArgTableRow>
<ArgTableRow arg="area-prefix" typ="string">Rule matches if area value of AP (a proprietary extension) begins with the specified value. The **area** value is a proprietary extension. Default: `""`.</ArgTableRow>
<ArgTableRow arg="security-profile" typ="enum (none) { none:0xffffffff }">Name of the security profile that is used when connecting to matching access points. If the value of this property is *none*, then the security profile specified in the interface configuration will be used. In station mode, the rule will match only access points that can support the specified security profile. Value *none* will match an access point that supports the security profile that is specified in the interface configuration. In access point mode, the value of this property will not be used to match remote devices. Default: `none`.</ArgTableRow>
<ArgTableRow arg="wireless-protocol" typ="enum (any | 802.11 | nstreme | tdma) { any:0, 802.11:1, nstreme:2, tdma:3 }">Default: `any`.</ArgTableRow>
<ArgTableRow arg="interworking" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard)"></ArgTableRow>
<ArgTableRow arg="iw-venue" typ="enum (any | assembly | business | educational | industrial | institutional | mercantile | residential | storage | utility | vehicular | outdoor) { any:0xffffffff, assembly:0x0001ffff, business:0x0002ffff, educational:0x0003ffff, industrial:0x0004ffff, institutional:0x0005ffff, mercantile:0x0006ffff, residential:0x0007ffff, storage:0x0008ffff, utility:0x0009ffff, vehicular:0x000affff, outdoor:0x000bffff }"></ArgTableRow>
<ArgTableRow arg="iw-hessid" typ="macAddr"></ArgTableRow>
<ArgTableRow arg="iw-internet" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-asra" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-esr" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-uesa" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-hotspot20" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-hotspot20-dgaf" typ="enum ()"></ArgTableRow>
<ArgTableRow arg="iw-roaming-ois" typ="multi { array-id, iw-roaming-oi: string
 }"></ArgTableRow>
<ArgTableRow arg="iw-authentication-types" typ="object { iw-authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
 }"></ArgTableRow>
<ArgTableRow arg="iw-ipv4-availability" typ="enum (any | not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { any:0xffffffff, not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }"></ArgTableRow>
<ArgTableRow arg="iw-ipv6-availability" typ="enum (any | not-available | available | unknown) { any:0xffffffff, not-available:0, available:1, unknown:2 }"></ArgTableRow>
<ArgTableRow arg="iw-realms" typ="object { realm: composite { iw-realm-name: string
, iw-realm-authentication: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }"></ArgTableRow>
<ArgTableRow arg="3gpp" typ="string">Default: `""`.</ArgTableRow>
<ArgTableRow arg="iw-connection-capabilities" typ="object { iw-connection-cap: composite { protocol: num
, port: num
 }
 }"></ArgTableRow>
</ArgTable>
