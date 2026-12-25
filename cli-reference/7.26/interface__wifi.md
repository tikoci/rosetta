# wifi

> Wi-Fi interfaces: one interface per radio (the master) and virtual interfaces on top of it. Settings come from the profiles the interface uses (configuration, security, channel and others) or from inline parameters...

-----------

## interface/wifi 
**Type:** Directory

Wi-Fi interfaces: one interface per radio (the master) and virtual interfaces on top of it. Settings come from the profiles the interface uses (`configuration`, `security`, `channel` and others) or from inline parameters such as `configuration.ssid`, and a value on the interface wins over a profile. Interfaces of a [network](./docs/cli-reference/interface/wifi/network/) are dynamic and cannot be changed here. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="M" typ="master">Master interface: a radio interface of this router, or of a CAP that this CAPsMAN manages. Virtual interfaces do not have it.</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">Dynamic interface, created by RouterOS, for example for a [network](./docs/cli-reference/interface/wifi/network/). Interfaces of a network show D: the N flag shares the print column with D.</ArgTableRow>
<ArgTableRow arg="N" typ="network">The interface belongs to a [network](./docs/cli-reference/interface/wifi/network/). In `print` it shares the column with D, and network interfaces show D.</ArgTableRow>
<ArgTableRow arg="B" typ="bound">Bound: a master interface that the Wi-Fi manager can use, or a virtual interface whose master interface is bound, when neither of them is disabled.</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The interface is disabled.</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">Inactive: the configuration is not applied yet. An AP clears it when it has selected a channel, a station when it has connected to a matching AP.</ArgTableRow>
<ArgTableRow arg="R" typ="running">Running: the interface has a link to another device. With `disable-running-check=yes`, it is set whenever the interface is not disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="configuration" typ="enum" unset="1">[Configuration profile](./docs/cli-reference/interface/wifi/configuration/) of the interface.</ArgTableRow>
<ArgTableRow arg="security" typ="enum" unset="1">[Security profile](./docs/cli-reference/interface/wifi/security/) of the interface.</ArgTableRow>
<ArgTableRow arg="interworking" typ="enum" unset="1">[Interworking profile](./docs/cli-reference/interface/wifi/interworking/) of the interface.</ArgTableRow>
<ArgTableRow arg="datapath" typ="enum" unset="1">[Datapath profile](./docs/cli-reference/interface/wifi/datapath/) of the interface.</ArgTableRow>
<ArgTableRow arg="channel" typ="enum" unset="1">[Channel profile](./docs/cli-reference/interface/wifi/channel/) of the interface.</ArgTableRow>
<ArgTableRow arg="aaa" typ="enum" unset="1">[AAA profile](./docs/cli-reference/interface/wifi/aaa/) of the interface.</ArgTableRow>
<ArgTableRow arg="steering" typ="enum" unset="1">[Steering profile](./docs/cli-reference/interface/wifi/steering/) of the interface.</ArgTableRow>
<ArgTableRow arg="name" typ="string">Name of the interface. Default: `wifiN`, with N the lowest number not yet used.</ArgTableRow>
<ArgTableRow arg="mtu" typ="num" unset="1">Layer 3 MTU, 32..2290. Default: 1500.</ArgTableRow>
<ArgTableRow arg="l2mtu" typ="num" unset="1">Layer 2 MTU, 32..2290.</ArgTableRow>
<ArgTableRow arg="mac-address" typ="macAddr">MAC address (BSSID) of the interface. Master interfaces default to the MAC address of the radio. Virtual interfaces default to the MAC address of the master interface with the locally administered bit (second-least-significant bit of the first octet) set, and the last octet increased when needed to avoid another interface's address.</ArgTableRow>
<ArgTableRow arg="arp" typ="enum (disabled | enabled | proxy-arp | reply-only | local-proxy-arp)" unset="1">
Address Resolution Protocol mode.
- `enabled` (default) - The interface uses ARP.
- `disabled` - The interface does not use ARP.
- `proxy-arp` - The router answers ARP requests on the interface for addresses on other interfaces.
- `local-proxy-arp` - The router answers ARP requests on the interface for addresses on the same interface.
- `reply-only` - The interface answers only requests that match static ARP entries and adds no dynamic entries.
</ArgTableRow>
<ArgTableRow arg="arp-timeout" typ="alt { arp-timeout: enum (auto) { auto:0 }
, arp-timeout: time
 }">How long a dynamic ARP entry stays valid after the last packet from its IP address. `auto` uses `arp-timeout` of `/ip/settings`, which defaults to 30s. Default: auto.</ArgTableRow>
<ArgTableRow arg="disable-running-check" typ="bool" unset="1">
How the `running` flag is set.
- `yes` - Running whenever the interface is not disabled.
- `no` (default) - Running only when the interface has a link to another device.
</ArgTableRow>
<ArgTableRow arg="radio-mac" typ="macAddr" unset="1">MAC address of the radio. A master interface is bound to the radio with this MAC address.</ArgTableRow>
<ArgTableRow arg="master-interface" typ="iface_enum" unset="1">Master interface of the radio this virtual interface runs on. A radio runs several interfaces, and its master interface decides the radio state (enabled, frequency and so on). Virtual interfaces are bound to the master interface. Default: none.</ArgTableRow>
<ArgTableRow arg="mld-name" typ="string" unset="1">Unique name of the MLD (multi-link device) for this interface; an interface with `mld-name` is an MLD interface, which interfaces of the radios join with `mld-interface`. See [Multi-Link Operation](./docs/wireless/wifi/multi-link-operation/).</ArgTableRow>
<ArgTableRow arg="mld-interface" typ="iface_enum" unset="1">MLD interface this radio interface is a link of. Its SSID and security have to match the MLD interface.</ArgTableRow>
<ArgTableRow arg="test.dfs.ignore-radar" typ="bool" unset="1" syscap="dfstest"></ArgTableRow>
<ArgTableRow arg="test.dfs.ignore-cac" typ="bool" unset="1" syscap="dfstest"></ArgTableRow>
<ArgTableRow arg="test.dfs.duty-cycle" typ="bool" unset="1" syscap="dfstest"></ArgTableRow>
<ArgTableRow arg="configuration.mode" typ="enum (ap)" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.ssid" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.hide-ssid" typ="bool" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.max-sta-count" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.multicast-helper" typ="enum (default | disabled | full | dhcp) { default:0, disabled:1, full:2, dhcp:3 }" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.tx-chains" typ="ubit (0, 1, 2, 3)" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.rx-chains" typ="ubit (0, 1, 2, 3)" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.guard-interval" typ="enum (any | long) { any:0, long:1 }" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.country" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.installation" typ="enum (any | indoor | outdoor)" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.load-balancing-group" typ="enum" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.distance" typ="enum (indoors | dynamic) { indoors:0, dynamic:0xffffffff }" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.hw-retries" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.hw-protection-mode" typ="enum (none | rts-cts | cts-to-self) { none:0, rts-cts:1, cts-to-self:2 }" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.hw-protection-threshold" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.frame-lifetime" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.disconnect-timeout" typ="time" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.keepalive-frames" typ="enum (enabled | disabled)" unset="1"></ArgTableRow>
<ArgTableRow arg="configuration.ssid" typ="string" unset="1">Sets `ssid` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.mode" typ="enum (ap | station | station-bridge | station-pseudobridge)" unset="1">Sets `mode` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.hide-ssid" typ="bool" unset="1">Sets `hide-ssid` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.beacon-interval" typ="time" unset="1">Sets `beacon-interval` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.dtim-period" typ="num" unset="1">Sets `dtim-period` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.multicast-enhance" typ="enum (disabled | enabled) { disabled:0, enabled:1 }" unset="1">Sets `multicast-enhance` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.qos-classifier" typ="enum (priority | dscp-high-3-bits) { priority:0, dscp-high-3-bits:1 }" unset="1">Sets `qos-classifier` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.station-roaming" typ="bool" unset="1">Sets `station-roaming` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.max-clients" typ="num" unset="1">Sets `max-clients` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.hw-protection-mode" typ="enum (none | rts-cts | cts-to-self)" unset="1">Sets `hw-protection-mode` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.country" typ="enum" unset="1">Sets `country` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.chains" typ="ubit (0, 1, 2, 3, 4, 5, 6, 7)" unset="1">Sets `chains` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.tx-chains" typ="ubit ()" unset="1">Sets `tx-chains` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.tx-power" typ="num" unset="1">Sets `tx-power` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.antenna-gain" typ="num" unset="1">Sets `antenna-gain` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.distance" typ="num" unset="1">Sets `distance` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="configuration.installation" typ="enum (outdoor | indoor)" unset="1">Sets `installation` of the [configuration profile](./docs/cli-reference/interface/wifi/configuration/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.encryption" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256)" unset="1">Sets `encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.group-encryption" typ="enum (tkip | ccmp | gcmp | ccmp-256 | gcmp-256)" unset="1">Sets `group-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.group-key-update" typ="time" unset="1">Sets `group-key-update` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.passphrase" typ="string" unset="1">Sets `passphrase` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.multi-passphrase-group" typ="enum" unset="1">Sets `multi-passphrase-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.disable-pmkid" typ="bool" unset="1">Sets `disable-pmkid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.management-protection" typ="enum (disabled | allowed | required)" unset="1">Sets `management-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.beacon-protection" typ="enum (disabled | enabled)" unset="1">Sets `beacon-protection` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.management-encryption" typ="enum (cmac | gmac | cmac-256 | gmac-256)" unset="1">Sets `management-encryption` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.wps" typ="enum (disable | push-button)" unset="1">Sets `wps` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.dh-groups" typ="ubit (19, 20, 21)" unset="1">Sets `dh-groups` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.sae-anti-clogging-threshold" typ="num" unset="1">Sets `sae-anti-clogging-threshold` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.sae-max-failure-rate" typ="num" unset="1">Sets `sae-max-failure-rate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.sae-pwe" typ="enum (hunting-and-pecking | hash-to-element | both)" unset="1">Sets `sae-pwe` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.owe-transition-interface" typ="iface_enum { auto }" unset="1">Sets `owe-transition-interface` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-methods" typ="multi { array-id, method: enum (tls | ttls | peap) { tls:13, ttls:21, peap:25 }
 }" unset="1">Sets `eap-methods` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-certificate-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl)" unset="1">Sets `eap-certificate-mode` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-tls-certificate" typ="enum" unset="1">Sets `eap-tls-certificate` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-username" typ="string" unset="1">Sets `eap-username` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-anonymous-identity" typ="string" unset="1">Sets `eap-anonymous-identity` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-password" typ="string" unset="1">Sets `eap-password` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.eap-accounting" typ="bool" unset="1">Sets `eap-accounting` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft" typ="bool" unset="1">Sets `ft` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-mobility-domain" typ="num" unset="1">Sets `ft-mobility-domain` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-over-ds" typ="bool" unset="1">Sets `ft-over-ds` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-reassociation-deadline" typ="time" unset="1">Sets `ft-reassociation-deadline` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-nas-identifier" typ="string" unset="1">Sets `ft-nas-identifier` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-r0-key-lifetime" typ="time" unset="1">Sets `ft-r0-key-lifetime` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.ft-preserve-vlanid" typ="bool" unset="1">Sets `ft-preserve-vlanid` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.connect-group" typ="string" unset="1">Sets `connect-group` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.connect-priority" typ="super { connect-accept-priority: num
, [connect-hold-priority] /num
 }" unset="1">Sets `connect-priority` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="security.authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa2-psk-sha2, wpa-eap, wpa2-eap, wpa3-psk, wpa3-psk-gd, owe, wpa3-eap, wpa3-eap-192)" unset="1">Sets `authentication-types` of the [security profile](./docs/cli-reference/interface/wifi/security/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.network-type" typ="enum (private | private-with-guest | public-chargeable | public-free | personal-device | emergency-only | test | wildcard) { private:0, private-with-guest:1, public-chargeable:2, public-free:3, personal-device:4, emergency-only:5, test:14, wildcard:15 }" unset="1">Sets `network-type` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.internet" typ="bool" unset="1">Sets `internet` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.esr" typ="bool" unset="1">Sets `esr` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.uesa" typ="bool" unset="1">Sets `uesa` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.venue" typ="enum (unspecified | disabled) { unspecified:0, disabled:0xffffffff }" unset="1">Sets `venue` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.hessid" typ="macAddr" unset="1">Sets `hessid` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20" typ="bool" unset="1">Sets `hotspot20` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.hotspot20-dgaf" typ="bool" unset="1">Sets `hotspot20-dgaf` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.roaming-ois" typ="multi { array-id, roaming-oi: string
 }" unset="1">Sets `roaming-ois` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.venue-names" typ="object { venue-name: composite { venue-name-name: string
, venue-name-lang: string
 }
 }" unset="1">Sets `venue-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.authentication-types" typ="object { authentication-type: composite { authentication-type-indicator: enum (terms-and-conditions | online-enrollment | https-redirection | dns-redirection) { terms-and-conditions:0, online-enrollment:1, https-redirection:2, dns-redirection:3 }
, authentication-type-url: string
 }
 }" unset="1">Sets `authentication-types` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.ipv4-availability" typ="enum (not-available | public | port-restricted | single-nated | double-nated | port-restricted-single-nated | port-restricted-double-nated | unknown) { not-available:0, public:1, port-restricted:2, single-nated:3, double-nated:4, port-restricted-single-nated:5, port-restricted-double-nated:6, unknown:7 }" unset="1">Sets `ipv4-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.ipv6-availability" typ="enum (not-available | available | unknown) { not-available:0, available:1, unknown:2 }" unset="1">Sets `ipv6-availability` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.realms" typ="object { realm: composite { realm-name: string
, realm-auth: enum (not-specified | eap-sim | eap-tls | eap-aka)
 }
 }" unset="1">Sets `realms` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.realms-raw" typ="multi { array-id, realm-raw: string
 }" unset="1">Sets `realms-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info" typ="object { 3gpp: composite { 3gpp-mcc: string
, 3gpp-mnc: string
 }
 }" unset="1">Sets `3gpp-info` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.3gpp-info-raw" typ="string" unset="1">Sets `3gpp-info-raw` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.domain-names" typ="multi { array-id, domain-name: string
 }" unset="1">Sets `domain-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.operator-names" typ="object { operator-name: composite { operator-name-name: string
, operator-name-lang: string
 }
 }" unset="1">Sets `operator-names` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-status" typ="enum (reserved | up | down | test) { reserved:0, up:1, down:2, test:3 }" unset="1">Sets `wan-status` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-symmetric" typ="bool" unset="1">Sets `wan-symmetric` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-at-capacity" typ="bool" unset="1">Sets `wan-at-capacity` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink" typ="num" unset="1">Sets `wan-downlink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink" typ="num" unset="1">Sets `wan-uplink` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-downlink-load" typ="num" unset="1">Sets `wan-downlink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-uplink-load" typ="num" unset="1">Sets `wan-uplink-load` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.wan-measurement-duration" typ="num" unset="1">Sets `wan-measurement-duration` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.connection-capabilities" typ="object { connection-cap: composite { protocol: num
, connection-cap2: composite { port: num
, status: enum (closed | open | unknown) { closed:0, open:1, unknown:2 }
 }
 }
 }" unset="1">Sets `connection-capabilities` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="interworking.operational-classes" typ="multi { array-id, operational-class: num
 }" unset="1">Sets `operational-classes` of the [interworking profile](./docs/cli-reference/interface/wifi/interworking/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.bridge" typ="iface_enum { none }" unset="1">Sets `bridge` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-cost" typ="num" unset="1">Sets `bridge-cost` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.bridge-horizon" typ="num" unset="1">Sets `bridge-horizon` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.openflow-switch" typ="enum" unset="1" syscap="openflow">Sets `openflow-switch` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.client-isolation" typ="bool" unset="1">Sets `client-isolation` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.traffic-processing" typ="enum (on-cap | on-capsman | on-capsman-secure)" unset="1">Sets `traffic-processing` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.vlan-id" typ="num" unset="1">Sets `vlan-id` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.interface-list" typ="enum" unset="1">Sets `interface-list` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="datapath.batman-adv" typ="iface_enum { none }" unset="1">Sets `batman-adv` of the [datapath profile](./docs/cli-reference/interface/wifi/datapath/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.frequency" typ="object" unset="1">Sets `frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.secondary-frequency" typ="multi { array-id, secondary-frequency: alt { secondary-frequency-disable: enum (disabled)
, secondary-frequency-num: num
 }
 }" unset="1">Sets `secondary-frequency` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.band" typ="enum (60ghz-ad | 5ghz-a | 5ghz-n | 5ghz-ac | 5ghz-ax | 5ghz-be | 2ghz-g | 2ghz-n | 2ghz-ax | 2ghz-be | s1ghz-ah | 6ghz-ax | 6ghz-be)" unset="1">Sets `band` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.width" typ="enum (20mhz | 20/40mhz | 20/40mhz-Ce | 20/40mhz-eC | 20/40/80mhz | 20/40/80+80mhz | 20/40/80/160mhz | 20/40/80/160/320mhz | 1mhz | 1/2mhz | 1/2/4mhz | 1/2/4/8mhz | 1080mhz | 2160mhz)" unset="1">Sets `width` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.skip-dfs-channels" typ="enum (disabled | all | 10min-cac)" unset="1">Sets `skip-dfs-channels` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.deprioritize-unii-3-4" typ="bool" unset="1">Sets `deprioritize-unii-3-4` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.reselect-interval" typ="super { reselect-interval-min: time [1 .. 60*60*24*300]
, [reselect-interval-max] ..time [1 .. 60*60*24*300]
 }" unset="1">Sets `reselect-interval` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.reselect-time" typ="super { reselect-time-min: date
, [reselect-time-max] ..date
 }" unset="1">Sets `reselect-time` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.preamble-puncturing" typ="alt { preamble-puncturing: enum (yes | no) { yes:-1, no:0 }
 }" unset="1">Sets `preamble-puncturing` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="channel.afc" typ="bool" unset="1">Sets `afc` of the [channel profile](./docs/cli-reference/interface/wifi/channel/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.username-format" typ="string" unset="1">Sets `username-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.password-format" typ="string" unset="1">Sets `password-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.called-format" typ="string" unset="1">Sets `called-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.calling-format" typ="string" unset="1">Sets `calling-format` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.mac-caching" typ="alt { mac-caching-disable: enum (disabled) { disabled:0 }
, mac-caching-time: time
 }" unset="1">Sets `mac-caching` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.interim-update" typ="alt { interim-update-disable: enum (disabled) { disabled:0 }
, interim-update-time: time [1 .. ]
 }" unset="1">Sets `interim-update` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="aaa.nas-identifier" typ="string" unset="1">Sets `nas-identifier` of the [AAA profile](./docs/cli-reference/interface/wifi/aaa/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.neighbor-group" typ="multi { array-id, neighbor-group: string
 }" unset="1">Sets `neighbor-group` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.rrm" typ="bool" unset="1">Sets `rrm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.wnm" typ="bool" unset="1">Sets `wnm` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.2g-probe-delay" typ="bool" unset="1">Sets `2g-probe-delay` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold" typ="num" unset="1">Sets `transition-threshold` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.transition-threshold-time" typ="time" unset="1">Sets `transition-threshold-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-period" typ="time" unset="1">Sets `transition-request-period` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.transition-request-count" typ="num" unset="1">Sets `transition-request-count` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
<ArgTableRow arg="steering.transition-time" typ="alt { value: enum (unlimited | immediate) { unlimited:-1, immediate:0 }
, time: time
 }" unset="1">Sets `transition-time` of the [steering profile](./docs/cli-reference/interface/wifi/steering/) directly on this interface.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="default-name" typ="string">Default name of the interface.</ArgTableRow>
<ArgTableRow arg="cap" typ="string">On a CAPsMAN, the CAP that the interface belongs to, when it is not an interface of this router.</ArgTableRow>
</ArgTable>
