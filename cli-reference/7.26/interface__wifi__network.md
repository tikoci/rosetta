# network

> Networks: one SSID with its settings, which RouterOS turns into dynamic interfaces on every radio that matches labels, plus an MLD interface where Multi-Link Operation applies. Changes apply to the interfaces at...

-----------

## interface/wifi/network 
**Type:** Directory

Networks: one SSID with its settings, which RouterOS turns into dynamic interfaces on every radio that matches `labels`, plus an MLD interface where Multi-Link Operation applies. Changes apply to the interfaces at once, without provisioning. Per-radio settings such as the country go to [network radio](./docs/cli-reference/interface/wifi/network/radio/). See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="Y" typ="managed">managed</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The network is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="mlo" typ="bool" unset="1">Whether the network uses Multi-Link Operation: its interfaces on the radios of one `ml-group` are joined in an MLD interface. Changing it disconnects the clients of the network. See [Multi-Link Operation](./docs/wireless/wifi/multi-link-operation/). Default: yes.</ArgTableRow>
<ArgTableRow arg="labels" typ="object" unset="1">Radios that run the network: a radio matches when it has one of the labels. Each radio has a label for its band (`2ghz`, `5ghz`, `6ghz`) and its MAC address; `-` before a label excludes radios with it. Default: all.</ArgTableRow>
<ArgTableRow arg="ssid" typ="string" unset="1">Name of the Wi-Fi network.</ArgTableRow>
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
<ArgTableRow arg="security.encryption" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256)" unset="1">Sets `encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.group-encryption" typ="enum (tkip | ccmp | gcmp | ccmp-256 | gcmp-256)" unset="1">Sets `group-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.group-key-update" typ="time" unset="1">Sets `group-key-update` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.passphrase" typ="string" unset="1">Sets `passphrase` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.multi-passphrase-group" typ="enum" unset="1">Sets `multi-passphrase-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.disable-pmkid" typ="bool" unset="1">Sets `disable-pmkid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.management-protection" typ="enum (disabled | allowed | required)" unset="1">Sets `management-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.beacon-protection" typ="enum (disabled | enabled)" unset="1">Sets `beacon-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.management-encryption" typ="enum (cmac | gmac | cmac-256 | gmac-256)" unset="1">Sets `management-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.wps" typ="enum (disable | push-button)" unset="1">Sets `wps` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.dh-groups" typ="ubit (19, 20, 21)" unset="1">Sets `dh-groups` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.sae-anti-clogging-threshold" typ="num" unset="1">Sets `sae-anti-clogging-threshold` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.sae-max-failure-rate" typ="num" unset="1">Sets `sae-max-failure-rate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.sae-pwe" typ="enum (hunting-and-pecking | hash-to-element | both)" unset="1">Sets `sae-pwe` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.owe-transition-interface" typ="iface_enum { auto }" unset="1">Sets `owe-transition-interface` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-methods" typ="multi { array-id, method: enum (tls | ttls | peap) { tls:13, ttls:21, peap:25 }
 }" unset="1">Sets `eap-methods` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-certificate-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl)" unset="1">Sets `eap-certificate-mode` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-tls-certificate" typ="enum" unset="1">Sets `eap-tls-certificate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-username" typ="string" unset="1">Sets `eap-username` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-anonymous-identity" typ="string" unset="1">Sets `eap-anonymous-identity` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-password" typ="string" unset="1">Sets `eap-password` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.eap-accounting" typ="bool" unset="1">Sets `eap-accounting` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft" typ="bool" unset="1">Sets `ft` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-mobility-domain" typ="num" unset="1">Sets `ft-mobility-domain` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-over-ds" typ="bool" unset="1">Sets `ft-over-ds` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-reassociation-deadline" typ="time" unset="1">Sets `ft-reassociation-deadline` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-nas-identifier" typ="string" unset="1">Sets `ft-nas-identifier` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-r0-key-lifetime" typ="time" unset="1">Sets `ft-r0-key-lifetime` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.ft-preserve-vlanid" typ="bool" unset="1">Sets `ft-preserve-vlanid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.connect-group" typ="string" unset="1">Sets `connect-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.connect-priority" typ="super { connect-accept-priority: num
, [connect-hold-priority] /num
 }" unset="1">Sets `connect-priority` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="security.authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa2-psk-sha2, wpa-eap, wpa2-eap, wpa3-psk, wpa3-psk-gd, owe, wpa3-eap, wpa3-eap-192)" unset="1">Sets `authentication-types` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.bridge" typ="iface_enum { none }" unset="1">Sets `bridge` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-cost" typ="num" unset="1">Sets `bridge-cost` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-horizon" typ="num" unset="1">Sets `bridge-horizon` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.openflow-switch" typ="enum" unset="1" syscap="openflow">Sets `openflow-switch` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.client-isolation" typ="bool" unset="1">Sets `client-isolation` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.traffic-processing" typ="enum (on-cap | on-capsman | on-capsman-secure)" unset="1">Sets `traffic-processing` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.vlan-id" typ="num" unset="1">Sets `vlan-id` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.interface-list" typ="enum" unset="1">Sets `interface-list` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="datapath.batman-adv" typ="iface_enum { none }" unset="1">Sets `batman-adv` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard) { private:0, private-with-guest:1, public-chargeable:2, public-free:3, personal-device:4, emergency-only:5, test:14, wildcard:15 }" unset="1">Sets `network-type` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.internet" typ="bool" unset="1">Sets `internet` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.esr" typ="bool" unset="1">Sets `esr` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.uesa" typ="bool" unset="1">Sets `uesa` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.venue" typ="enum (unspecified | disabled) { unspecified:0, disabled:0xffffffff }" unset="1">Sets `venue` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.hessid" typ="macAddr" unset="1">Sets `hessid` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20" typ="bool" unset="1">Sets `hotspot20` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20-dgaf" typ="bool" unset="1">Sets `hotspot20-dgaf` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.roaming-ois" typ="multi { array-id, roaming-oi: string
 }" unset="1">Sets `roaming-ois` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.venue-names" typ="object { venue-name: composite { venue-name-name: string
, venue-name-lang: string
 }
 }" unset="1">Sets `venue-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.authentication-types" typ="object { authentication-type: composite { authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
, authentication-type-url: string
 }
 }" unset="1">Sets `authentication-types` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.ipv4-availability" typ="enum (not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }" unset="1">Sets `ipv4-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.ipv6-availability" typ="enum (not-available | available | unknown) { not-available:0, available:1, unknown:2 }" unset="1">Sets `ipv6-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.realms" typ="object { realm: composite { realm-name: string
, realm-auth: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }" unset="1">Sets `realms` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.realms-raw" typ="multi { array-id, realm-raw: string
 }" unset="1">Sets `realms-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info" typ="object { 3gpp: composite { 3gpp-mcc: string
, 3gpp-mnc: string
 }
 }" unset="1">Sets `3gpp-info` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info-raw" typ="string" unset="1">Sets `3gpp-info-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.domain-names" typ="multi { array-id, domain-name: string
 }" unset="1">Sets `domain-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.operator-names" typ="object { operator-name: composite { operator-name-name: string
, operator-name-lang: string
 }
 }" unset="1">Sets `operator-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-status" typ="enum (reserved | up | down | test) { reserved:0, up:1, down:2, test:3 }" unset="1">Sets `wan-status` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-symmetric" typ="bool" unset="1">Sets `wan-symmetric` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-at-capacity" typ="bool" unset="1">Sets `wan-at-capacity` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink" typ="num" unset="1">Sets `wan-downlink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink" typ="num" unset="1">Sets `wan-uplink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink-load" typ="num" unset="1">Sets `wan-downlink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink-load" typ="num" unset="1">Sets `wan-uplink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.wan-measurement-duration" typ="num" unset="1">Sets `wan-measurement-duration` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.connection-capabilities" typ="object { connection-cap: composite { protocol: num
, connection-cap2: composite { port: num
, status: enum (closed | open | unknown) { closed:0, open:1, unknown:2 }
 }
 }
 }" unset="1">Sets `connection-capabilities` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="interworking.operational-classes" typ="multi { array-id, operational-class: num
 }" unset="1">Sets `operational-classes` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.neighbor-group" typ="multi { array-id, neighbor-group: string
 }" unset="1">Sets `neighbor-group` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.rrm" typ="bool" unset="1">Sets `rrm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.wnm" typ="bool" unset="1">Sets `wnm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.2g-probe-delay" typ="bool" unset="1">Sets `2g-probe-delay` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold" typ="num" unset="1">Sets `transition-threshold` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold-time" typ="time" unset="1">Sets `transition-threshold-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-period" typ="time" unset="1">Sets `transition-request-period` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-count" typ="num" unset="1">Sets `transition-request-count` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="steering.transition-time" typ="alt { value: enum (unlimited | immediate) { unlimited:-1, immediate:0 }
, time: time
 }" unset="1">Sets `transition-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.username-format" typ="string" unset="1">Sets `username-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.password-format" typ="string" unset="1">Sets `password-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.called-format" typ="string" unset="1">Sets `called-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.calling-format" typ="string" unset="1">Sets `calling-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.mac-caching" typ="alt { mac-caching-disable: enum (disabled) { disabled:0 }
, mac-caching-time: time
 }" unset="1">Sets `mac-caching` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.interim-update" typ="alt { interim-update-disable: enum (disabled) { disabled:0 }
, interim-update-time: time [1 .. ]
 }" unset="1">Sets `interim-update` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
<ArgTableRow arg="aaa.nas-identifier" typ="string" unset="1">Sets `nas-identifier` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this network.</ArgTableRow>
</ArgTable>
