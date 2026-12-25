# configuration

> Configuration profiles: the operating settings of an interface, such as mode, SSID, country and transmit power, and the other profiles it uses. Assign a profile with configuration= on an interface. A value set on the...

-----------

## interface/wifi/configuration 
**Type:** Directory

Configuration profiles: the operating settings of an interface, such as mode, SSID, country and transmit power, and the other profiles it uses. Assign a profile with `configuration=` on an interface. A value set on the interface wins over a profile assigned to the interface, which wins over a value in the configuration profile, which wins over a profile assigned to the configuration profile. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="security" typ="enum" unset="1">[Security profile](./docs/cli-reference/interface/wifi/security/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="interworking" typ="enum" unset="1">[Interworking profile](./docs/cli-reference/interface/wifi/interworking/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="datapath" typ="enum" unset="1">[Datapath profile](./docs/cli-reference/interface/wifi/datapath/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="channel" typ="enum" unset="1">[Channel profile](./docs/cli-reference/interface/wifi/channel/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="aaa" typ="enum" unset="1">[AAA profile](./docs/cli-reference/interface/wifi/aaa/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="steering" typ="enum" unset="1">[Steering profile](./docs/cli-reference/interface/wifi/steering/) that this configuration profile uses.</ArgTableRow>
<ArgTableRow arg="country" typ="enum" unset="1">Regulatory domain applied to the interface. Set it correctly to comply with local regulations and to work with other devices. `country=Superchannel` removes the software limit on transmit power, so the radio transmits as much as the hardware allows unless `tx-power` limits it. Use it only in a controlled environment or with special permission. It does not work with wifi-qcom-ac drivers.</ArgTableRow>
<ArgTableRow arg="chains" typ="ubit (0, 1, 2, 3, 4, 5, 6, 7)" unset="1">Radio chains used to receive signals, a list of 0..7. Default: all chains of the radio.</ArgTableRow>
<ArgTableRow arg="tx-chains" typ="ubit ()" unset="1">Radio chains used to transmit signals. Default: all chains of the radio.</ArgTableRow>
<ArgTableRow arg="tx-power" typ="num" unset="1">Limit of the transmit power of the interface in dBm, 0..40. It cannot raise power above the limits of the regulatory domain. Default: unset.</ArgTableRow>
<ArgTableRow arg="antenna-gain" typ="num" unset="1">Antenna gain, 0..30, overriding the default. The master interface of a radio sets it for all interfaces on that radio. It cannot be lower than the radio's `min-antenna-gain`.</ArgTableRow>
<ArgTableRow arg="distance" typ="num" unset="1">Maximum link distance in kilometers, a decimal number such as `2.5`. Set it for long outdoor links, to the distance of the farthest AP or station. Not all chipsets support it, and a value larger than needed lowers link performance. Default: depends on the chipset, typically no more than 2 km.</ArgTableRow>
<ArgTableRow arg="installation" typ="enum (outdoor | indoor)" unset="1">
Where the device is installed.
- `indoor` (default) - Indoor-only channels are allowed.
- `outdoor` - The interface avoids indoor-only channels.
</ArgTableRow>
<ArgTableRow arg="ssid" typ="string" unset="1">Name of the Wi-Fi network (SSID).</ArgTableRow>
<ArgTableRow arg="mode" typ="enum (ap | station | station-bridge | station-pseudobridge)" unset="1">
Operating mode of the interface.
- `ap` (default) - Access point.
- `station` - Client that connects to an AP advertising the configured SSID.
- `station-bridge` - Client that uses the 4-address frame format, so the interface can be a bridge port. It does not work with APs that run the older wireless package.
- `station-pseudobridge` - Client that tracks outgoing IP connections and translates MAC addresses, similar to IP masquerading.
</ArgTableRow>
<ArgTableRow arg="hide-ssid" typ="bool" unset="1">
Whether the AP hides its SSID.
- `yes` - The AP leaves the SSID out of beacons and does not answer probe requests with the broadcast SSID.
- `no` (default) - The AP includes the SSID in beacons and answers probe requests with the broadcast SSID.
</ArgTableRow>
<ArgTableRow arg="beacon-interval" typ="time" unset="1">Interval between beacons of the AP, 100ms..1s. All APs on one radio (the master and its virtual interfaces) must use the same interval. Default: 100ms.</ArgTableRow>
<ArgTableRow arg="dtim-period" typ="num" unset="1">How often the AP sends buffered multicast and broadcast traffic when clients in power save mode are connected, as a multiple of `beacon-interval`, 1..255. With `dtim-period=1` and `beacon-interval=100ms` it is every 100 ms. Higher values save more client energy and add latency. Default: 1.</ArgTableRow>
<ArgTableRow arg="multicast-enhance" typ="enum (disabled | enabled) { disabled:0, enabled:1 }" unset="1">
Whether the AP converts multicast IP and IPv6 packets into a unicast frame for each connected client. Clients acknowledge unicast frames, and the AP sends them at higher data rates, which can improve throughput and reliability.
- `disabled` (default) - Send multicast as multicast.
- `enabled` - Convert multicast to unicast.
</ArgTableRow>
<ArgTableRow arg="qos-classifier" typ="enum (priority | dscp-high-3-bits) { priority:0, dscp-high-3-bits:1 }" unset="1">
Which WMM priority the interface uses for data packets. WMM maps priorities 1 and 2 to background, 0 and 3 to best effort, 4 and 5 to video, 6 and 7 to voice. Higher access categories get the medium sooner.
- `priority` (default) - The priority set by the IP firewall or bridge filter.
- `dscp-high-3-bits` - The 3 most significant bits of the IP DSCP field. 802.11ac chipsets do not support it, use [priority from DSCP](./docs/bridging-and-switching/user-guides/wmm-and-vlan-priority/#set-vlan-or-wmm-priority-from-dscp) for them.
</ArgTableRow>
<ArgTableRow arg="station-roaming" typ="bool" unset="1">Whether an interface in station or station-bridge mode scans for better APs and roams to one with a stronger signal. The weaker the signal of the current AP, the more often it scans. Roaming supports FT, and the station answers BSS transition requests when `steering.wnm` is enabled. Default: no.</ArgTableRow>
<ArgTableRow arg="max-clients" typ="num" unset="1">Maximum number of associated clients, 1..1000. Default: 1000.</ArgTableRow>
<ArgTableRow arg="hw-protection-mode" typ="enum (none | rts-cts | cts-to-self)" unset="1">
Frame protection that reduces collisions.
- `cts-to-self` - Send a CTS frame to the own address before each MPDU, so nearby devices hold off.
- `rts-cts` - Send an RTS frame before each MPDU. The receiver answers with CTS, and both frames hold off other devices.
- `none` - No protection.
When unset (default), the interface sends RTS frames before retransmitted MPDUs.
</ArgTableRow>
<ArgTableRow arg="mode" typ="enum (ap)" unset="1">
Operating mode of the interface.
- `ap` (default) - Access point.
- `station` - Client that connects to an AP advertising the configured SSID.
- `station-bridge` - Client that uses the 4-address frame format, so the interface can be a bridge port. It does not work with APs that run the older wireless package.
- `station-pseudobridge` - Client that tracks outgoing IP connections and translates MAC addresses, similar to IP masquerading.
</ArgTableRow>
<ArgTableRow arg="ssid" typ="string" unset="1">Name of the Wi-Fi network (SSID).</ArgTableRow>
<ArgTableRow arg="hide-ssid" typ="bool" unset="1">
Whether the AP hides its SSID.
- `yes` - The AP leaves the SSID out of beacons and does not answer probe requests with the broadcast SSID.
- `no` (default) - The AP includes the SSID in beacons and answers probe requests with the broadcast SSID.
</ArgTableRow>
<ArgTableRow arg="max-sta-count" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="multicast-helper" typ="enum (default | disabled | full | dhcp) { default:0, disabled:1, full:2, dhcp:3 }" unset="1"></ArgTableRow>
<ArgTableRow arg="tx-chains" typ="ubit (0, 1, 2, 3)" unset="1">Radio chains used to transmit signals. Default: all chains of the radio.</ArgTableRow>
<ArgTableRow arg="rx-chains" typ="ubit (0, 1, 2, 3)" unset="1"></ArgTableRow>
<ArgTableRow arg="guard-interval" typ="enum (any | long) { any:0, long:1 }" unset="1"></ArgTableRow>
<ArgTableRow arg="country" typ="enum" unset="1">Regulatory domain applied to the interface. Set it correctly to comply with local regulations and to work with other devices. `country=Superchannel` removes the software limit on transmit power, so the radio transmits as much as the hardware allows unless `tx-power` limits it. Use it only in a controlled environment or with special permission. It does not work with wifi-qcom-ac drivers.</ArgTableRow>
<ArgTableRow arg="installation" typ="enum (any | indoor | outdoor)" unset="1">
Where the device is installed.
- `indoor` (default) - Indoor-only channels are allowed.
- `outdoor` - The interface avoids indoor-only channels.
</ArgTableRow>
<ArgTableRow arg="load-balancing-group" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="distance" typ="enum (indoors | dynamic) { indoors:0, dynamic:0xffffffff }" unset="1">Maximum link distance in kilometers, a decimal number such as `2.5`. Set it for long outdoor links, to the distance of the farthest AP or station. Not all chipsets support it, and a value larger than needed lowers link performance. Default: depends on the chipset, typically no more than 2 km.</ArgTableRow>
<ArgTableRow arg="hw-retries" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="hw-protection-mode" typ="enum (none | rts-cts | cts-to-self) { none:0, rts-cts:1, cts-to-self:2 }" unset="1">
Frame protection that reduces collisions.
- `cts-to-self` - Send a CTS frame to the own address before each MPDU, so nearby devices hold off.
- `rts-cts` - Send an RTS frame before each MPDU. The receiver answers with CTS, and both frames hold off other devices.
- `none` - No protection.
When unset (default), the interface sends RTS frames before retransmitted MPDUs.
</ArgTableRow>
<ArgTableRow arg="hw-protection-threshold" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="frame-lifetime" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="disconnect-timeout" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="keepalive-frames" typ="enum (enabled | disabled)" unset="1"></ArgTableRow>
<ArgTableRow arg="security.encryption" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256)" unset="1">Sets `encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.group-encryption" typ="enum (tkip | ccmp | gcmp | ccmp-256 | gcmp-256)" unset="1">Sets `group-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.group-key-update" typ="time" unset="1">Sets `group-key-update` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.passphrase" typ="string" unset="1">Sets `passphrase` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.multi-passphrase-group" typ="enum" unset="1">Sets `multi-passphrase-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.disable-pmkid" typ="bool" unset="1">Sets `disable-pmkid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.management-protection" typ="enum (disabled | allowed | required)" unset="1">Sets `management-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.beacon-protection" typ="enum (disabled | enabled)" unset="1">Sets `beacon-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.management-encryption" typ="enum (cmac | gmac | cmac-256 | gmac-256)" unset="1">Sets `management-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.wps" typ="enum (disable | push-button)" unset="1">Sets `wps` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.dh-groups" typ="ubit (19, 20, 21)" unset="1">Sets `dh-groups` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.sae-anti-clogging-threshold" typ="num" unset="1">Sets `sae-anti-clogging-threshold` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.sae-max-failure-rate" typ="num" unset="1">Sets `sae-max-failure-rate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.sae-pwe" typ="enum (hunting-and-pecking | hash-to-element | both)" unset="1">Sets `sae-pwe` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.owe-transition-interface" typ="iface_enum { auto }" unset="1">Sets `owe-transition-interface` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-methods" typ="multi { array-id, method: enum (tls | ttls | peap) { tls:13, ttls:21, peap:25 }
 }" unset="1">Sets `eap-methods` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-certificate-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl)" unset="1">Sets `eap-certificate-mode` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-tls-certificate" typ="enum" unset="1">Sets `eap-tls-certificate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-username" typ="string" unset="1">Sets `eap-username` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-anonymous-identity" typ="string" unset="1">Sets `eap-anonymous-identity` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-password" typ="string" unset="1">Sets `eap-password` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.eap-accounting" typ="bool" unset="1">Sets `eap-accounting` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft" typ="bool" unset="1">Sets `ft` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-mobility-domain" typ="num" unset="1">Sets `ft-mobility-domain` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-over-ds" typ="bool" unset="1">Sets `ft-over-ds` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-reassociation-deadline" typ="time" unset="1">Sets `ft-reassociation-deadline` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-nas-identifier" typ="string" unset="1">Sets `ft-nas-identifier` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-r0-key-lifetime" typ="time" unset="1">Sets `ft-r0-key-lifetime` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.ft-preserve-vlanid" typ="bool" unset="1">Sets `ft-preserve-vlanid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.connect-group" typ="string" unset="1">Sets `connect-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.connect-priority" typ="super { connect-accept-priority: num
, [connect-hold-priority] /num
 }" unset="1">Sets `connect-priority` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="security.authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa2-psk-sha2, wpa-eap, wpa2-eap, wpa3-psk, wpa3-psk-gd, owe, wpa3-eap, wpa3-eap-192)" unset="1">Sets `authentication-types` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard) { private:0, private-with-guest:1, public-chargeable:2, public-free:3, personal-device:4, emergency-only:5, test:14, wildcard:15 }" unset="1">Sets `network-type` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.internet" typ="bool" unset="1">Sets `internet` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.esr" typ="bool" unset="1">Sets `esr` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.uesa" typ="bool" unset="1">Sets `uesa` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.venue" typ="enum (unspecified | disabled) { unspecified:0, disabled:0xffffffff }" unset="1">Sets `venue` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.hessid" typ="macAddr" unset="1">Sets `hessid` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20" typ="bool" unset="1">Sets `hotspot20` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20-dgaf" typ="bool" unset="1">Sets `hotspot20-dgaf` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.roaming-ois" typ="multi { array-id, roaming-oi: string
 }" unset="1">Sets `roaming-ois` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.venue-names" typ="object { venue-name: composite { venue-name-name: string
, venue-name-lang: string
 }
 }" unset="1">Sets `venue-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.authentication-types" typ="object { authentication-type: composite { authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
, authentication-type-url: string
 }
 }" unset="1">Sets `authentication-types` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.ipv4-availability" typ="enum (not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }" unset="1">Sets `ipv4-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.ipv6-availability" typ="enum (not-available | available | unknown) { not-available:0, available:1, unknown:2 }" unset="1">Sets `ipv6-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.realms" typ="object { realm: composite { realm-name: string
, realm-auth: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }" unset="1">Sets `realms` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.realms-raw" typ="multi { array-id, realm-raw: string
 }" unset="1">Sets `realms-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info" typ="object { 3gpp: composite { 3gpp-mcc: string
, 3gpp-mnc: string
 }
 }" unset="1">Sets `3gpp-info` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info-raw" typ="string" unset="1">Sets `3gpp-info-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.domain-names" typ="multi { array-id, domain-name: string
 }" unset="1">Sets `domain-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.operator-names" typ="object { operator-name: composite { operator-name-name: string
, operator-name-lang: string
 }
 }" unset="1">Sets `operator-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-status" typ="enum (reserved | up | down | test) { reserved:0, up:1, down:2, test:3 }" unset="1">Sets `wan-status` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-symmetric" typ="bool" unset="1">Sets `wan-symmetric` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-at-capacity" typ="bool" unset="1">Sets `wan-at-capacity` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink" typ="num" unset="1">Sets `wan-downlink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink" typ="num" unset="1">Sets `wan-uplink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink-load" typ="num" unset="1">Sets `wan-downlink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink-load" typ="num" unset="1">Sets `wan-uplink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.wan-measurement-duration" typ="num" unset="1">Sets `wan-measurement-duration` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.connection-capabilities" typ="object { connection-cap: composite { protocol: num
, connection-cap2: composite { port: num
, status: enum (closed | open | unknown) { closed:0, open:1, unknown:2 }
 }
 }
 }" unset="1">Sets `connection-capabilities` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="interworking.operational-classes" typ="multi { array-id, operational-class: num
 }" unset="1">Sets `operational-classes` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.bridge" typ="iface_enum { none }" unset="1">Sets `bridge` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-cost" typ="num" unset="1">Sets `bridge-cost` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-horizon" typ="num" unset="1">Sets `bridge-horizon` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.openflow-switch" typ="enum" unset="1" syscap="openflow">Sets `openflow-switch` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.client-isolation" typ="bool" unset="1">Sets `client-isolation` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.traffic-processing" typ="enum (on-cap | on-capsman | on-capsman-secure)" unset="1">Sets `traffic-processing` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.vlan-id" typ="num" unset="1">Sets `vlan-id` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.interface-list" typ="enum" unset="1">Sets `interface-list` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="datapath.batman-adv" typ="iface_enum { none }" unset="1">Sets `batman-adv` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.frequency" typ="object" unset="1">Sets `frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.secondary-frequency" typ="multi { array-id, secondary-frequency: alt { secondary-frequency-disable: enum (disabled)
, secondary-frequency-num: num
 }
 }" unset="1">Sets `secondary-frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.band" typ="enum (60ghz-ad | 5ghz-a | 5ghz-n | 5ghz-ac | 5ghz-ax | 5ghz-be | 2ghz-g | 2ghz-n | 2ghz-ax | 2ghz-be | s1ghz-ah | 6ghz-ax | 6ghz-be)" unset="1">Sets `band` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.width" typ="enum (20mhz | 20/40mhz | 20/40mhz-Ce | 20/40mhz-eC | 20/40/80mhz | 20/40/80+80mhz | 20/40/80/160mhz | 20/40/80/160/320mhz | 1mhz | 1/2mhz | 1/2/4mhz | 1/2/4/8mhz | 1080mhz | 2160mhz)" unset="1">Sets `width` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.skip-dfs-channels" typ="enum (disabled | all | 10min-cac)" unset="1">Sets `skip-dfs-channels` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.deprioritize-unii-3-4" typ="bool" unset="1">Sets `deprioritize-unii-3-4` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.reselect-interval" typ="super { reselect-interval-min: time [1 .. 60*60*24*300]
, [reselect-interval-max] ..time [1 .. 60*60*24*300]
 }" unset="1">Sets `reselect-interval` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.reselect-time" typ="super { reselect-time-min: date
, [reselect-time-max] ..date
 }" unset="1">Sets `reselect-time` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.preamble-puncturing" typ="alt { preamble-puncturing: enum (yes | no) { yes:-1, no:0 }
 }" unset="1">Sets `preamble-puncturing` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="channel.afc" typ="bool" unset="1">Sets `afc` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.username-format" typ="string" unset="1">Sets `username-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.password-format" typ="string" unset="1">Sets `password-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.called-format" typ="string" unset="1">Sets `called-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.calling-format" typ="string" unset="1">Sets `calling-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.mac-caching" typ="alt { mac-caching-disable: enum (disabled) { disabled:0 }
, mac-caching-time: time
 }" unset="1">Sets `mac-caching` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.interim-update" typ="alt { interim-update-disable: enum (disabled) { disabled:0 }
, interim-update-time: time [1 .. ]
 }" unset="1">Sets `interim-update` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="aaa.nas-identifier" typ="string" unset="1">Sets `nas-identifier` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.neighbor-group" typ="multi { array-id, neighbor-group: string
 }" unset="1">Sets `neighbor-group` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.rrm" typ="bool" unset="1">Sets `rrm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.wnm" typ="bool" unset="1">Sets `wnm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.2g-probe-delay" typ="bool" unset="1">Sets `2g-probe-delay` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold" typ="num" unset="1">Sets `transition-threshold` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold-time" typ="time" unset="1">Sets `transition-threshold-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-period" typ="time" unset="1">Sets `transition-request-period` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-count" typ="num" unset="1">Sets `transition-request-count` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
<ArgTableRow arg="steering.transition-time" typ="alt { value: enum (unlimited | immediate) { unlimited:-1, immediate:0 }
, time: time
 }" unset="1">Sets `transition-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this configuration profile.</ArgTableRow>
</ArgTable>
