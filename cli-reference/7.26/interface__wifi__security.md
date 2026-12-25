# security

> Security profiles: authentication, encryption and fast transition settings of an interface. Assign a profile with security= on an interface or a configuration profile, or set its parameters inline as security.. See WiFi.

-----------

## interface/wifi/security 
**Type:** Directory

Security profiles: authentication, encryption and fast transition settings of an interface. Assign a profile with `security=` on an interface or a configuration profile, or set its parameters inline as `security.<parameter>`. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa2-psk-sha2, wpa-eap, wpa2-eap, wpa3-psk, wpa3-psk-gd, owe, wpa3-eap, wpa3-eap-192)" unset="1">Authentication types the interface offers. Without a passphrase the default is an empty list: an open network. With a passphrase the default depends on the standard, band and mode: `wpa3-psk,wpa3-psk-gd` for APs in the 6 GHz band, `wpa2-psk,wpa3-psk,wpa3-psk-gd` for Wi-Fi 7 APs in the 2.4 and 5 GHz bands, `wpa2-psk` for Wi-Fi 5 and 6 APs in the 2.4 and 5 GHz bands, and `wpa-psk,wpa2-psk` for stations. Stations with `eap-username` and `eap-password` default to `wpa-eap,wpa2-eap`.</ArgTableRow>
<ArgTableRow arg="encryption" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256)" unset="1">Ciphers for unicast traffic. All clients must support the group cipher of the AP, and some clients (for example Intel 8260) also fail to connect when the list contains a cipher they do not support. Default: ccmp.</ArgTableRow>
<ArgTableRow arg="group-encryption" typ="enum (tkip | ccmp | gcmp | ccmp-256 | gcmp-256)" unset="1">Cipher for multicast traffic. Default: ccmp.</ArgTableRow>
<ArgTableRow arg="group-key-update" typ="time" unset="1">Interval at which the AP renews the group key (the key for broadcast traffic), 30s or longer. Default: 24h.</ArgTableRow>
<ArgTableRow arg="passphrase" typ="string" unset="1">Passphrase for PSK authentication types, up to 63 characters. WPA-PSK and WPA2-PSK need at least 8 characters, WPA3-PSK has no minimum. Default: empty.</ArgTableRow>
<ArgTableRow arg="multi-passphrase-group" typ="enum" unset="1">[Multi-passphrase](./docs/cli-reference/interface/wifi/security/multi-passphrase/) group whose passphrases the interface accepts. A security profile takes one group.</ArgTableRow>
<ArgTableRow arg="disable-pmkid" typ="bool" unset="1">
For interfaces in AP mode, whether the AP leaves the PMKID out of EAPOL frames. Some clients that use the PMKID have problems without it.
- `yes` - Leave the PMKID out.
- `no` (default) - Include the PMKID.
</ArgTableRow>
<ArgTableRow arg="management-protection" typ="enum (disabled | allowed | required)" unset="1">
802.11w management frame protection.
- `disabled` - Not used.
- `allowed` - Used with clients that support it.
- `required` - Clients must use it.
The default depends on the authentication type: WPA2 allows it, WPA3 requires it.
</ArgTableRow>
<ArgTableRow arg="beacon-protection" typ="enum (disabled | enabled)" unset="1">Whether beacon integrity protection is on. The radio must have the `beacon-protection` capability. Default: enabled for 802.11be interfaces.</ArgTableRow>
<ArgTableRow arg="management-encryption" typ="enum (cmac | gmac | cmac-256 | gmac-256)" unset="1">Cipher for protected management frames. Default: cmac.</ArgTableRow>
<ArgTableRow arg="wps" typ="enum (disable | push-button)" unset="1">
WPS on the AP.
- `push-button` (default) - The AP accepts WPS authentication for 2 minutes after the `/interface/wifi/wps-push-button` command.
- `disable` - The AP does not accept WPS authentication.
</ArgTableRow>
<ArgTableRow arg="dh-groups" typ="ubit (19, 20, 21)" unset="1">[Elliptic curve groups](https://www.iana.org/assignments/ipsec-registry/ipsec-registry.xhtml#ipsec-registry-10) used in SAE (WPA3) authentication.</ArgTableRow>
<ArgTableRow arg="sae-anti-clogging-threshold" typ="num" unset="1">Number of SAE (WPA3) authentications in progress at which the AP starts to require a cookie bound to the client MAC address, and processes only requests with a valid cookie. This protects the CPU from floods of bogus authentication requests. A number or `disabled`. Default: 5.</ArgTableRow>
<ArgTableRow arg="sae-max-failure-rate" typ="num" unset="1">Rate of failed SAE (WPA3) associations per minute at which the AP stops processing new association requests. A number or `disabled`. Default: 40.</ArgTableRow>
<ArgTableRow arg="sae-pwe" typ="enum (hunting-and-pecking | hash-to-element | both)" unset="1">
Methods for deriving the SAE password element.
- `both` (default) - Hunting-and-pecking and hash-to-element.
- `hash-to-element` - Hash-to-element only.
- `hunting-and-pecking` - Hunting-and-pecking only.
</ArgTableRow>
<ArgTableRow arg="owe-transition-interface" typ="iface_enum { auto }" unset="1">For OWE transition mode: the interface whose MAC address and SSID this AP advertises as its matching open or OWE AP. `auto` lets RouterOS match open and OWE APs on the same radio. Needed for open APs that offer OWE and still work with older clients.</ArgTableRow>
<ArgTableRow arg="eap-methods" typ="multi { array-id, method: enum (tls | ttls | peap) { tls:13, ttls:21, peap:25 }
 }" unset="1">EAP methods a station considers for authentication. Default: all supported methods.</ArgTableRow>
<ArgTableRow arg="eap-certificate-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl)" unset="1">
How a station handles the TLS certificate of the RADIUS server.
- `dont-verify-certificate` (default) - No checks.
- `verify-certificate` - The server needs a valid certificate signed by a trusted certificate authority.
- `verify-certificate-with-crl` - The same, and the certificate must not be in the certificate revocation list.
- `no-certificates` - Build the TLS tunnel with anonymous Diffie-Hellman key exchange, for servers without a certificate.
</ArgTableRow>
<ArgTableRow arg="eap-tls-certificate" typ="enum" unset="1">Certificate from the certificate store that a station uses when the EAP method needs one. Default: none.</ArgTableRow>
<ArgTableRow arg="eap-username" typ="string" unset="1">Username of a station, when the EAP method needs one. Default: none.</ArgTableRow>
<ArgTableRow arg="eap-anonymous-identity" typ="string" unset="1">Anonymous identity of a station for the outer EAP authentication. EAP parameters apply to stations only: APs pass EAP authentication to the RADIUS server. Default: none.</ArgTableRow>
<ArgTableRow arg="eap-password" typ="string" unset="1">Password of a station, when the EAP method needs one. Default: none.</ArgTableRow>
<ArgTableRow arg="eap-accounting" typ="bool" unset="1">Whether the AP sends accounting information to the RADIUS server for EAP-authenticated clients. Default: no.</ArgTableRow>
<ArgTableRow arg="ft" typ="bool" unset="1">Whether 802.11r fast BSS transition (roaming) is on. A client roams between two APs with FT only when the same RouterOS instance manages them, for example [CAPsMAN](./docs/wireless/wifi/capsman/). Default: no.</ArgTableRow>
<ArgTableRow arg="ft-mobility-domain" typ="num" unset="1">Fast BSS transition mobility domain ID, 0..65535. Default: 44484 (0xADC4).</ArgTableRow>
<ArgTableRow arg="ft-over-ds" typ="bool" unset="1">Whether fast BSS transitions over the distribution system (DS) are allowed. Default: no.</ArgTableRow>
<ArgTableRow arg="ft-reassociation-deadline" typ="time" unset="1">Fast BSS transition reassociation deadline, up to 70s. Default: 20s.</ArgTableRow>
<ArgTableRow arg="ft-nas-identifier" typ="string" unset="1">Fast BSS transition PMK-R0 key holder identifier, a string of 2..96 hex characters. Default: the MAC address of the interface.</ArgTableRow>
<ArgTableRow arg="ft-r0-key-lifetime" typ="time" unset="1">Lifetime of the fast BSS transition PMK-R0 key, up to 6w3d12h15m. Default: 600000s (about 7 days).</ArgTableRow>
<ArgTableRow arg="ft-preserve-vlanid" typ="bool" unset="1">
VLAN ID of a client that arrives with an 802.11r fast BSS transition.
- `yes` (default) - The client keeps the VLAN ID from its initial authentication. This matters with VLAN IDs from RADIUS, because RADIUS is only asked at the initial authentication.
- `no` - The client gets the VLAN ID from the access list and interface settings.
wifi-qcom-ac drivers do not support it.
</ArgTableRow>
<ArgTableRow arg="connect-group" typ="string" unset="1">APs in the same connect group do not allow two clients with the same MAC address. This stops authorized users from intercepting traffic of others (MacStealer attack) or disconnecting a victim by spoofing its MAC address. `connect-priority` decides which connection stays. Default: all APs share one connect group.</ArgTableRow>
<ArgTableRow arg="connect-priority" typ="super { connect-accept-priority: num
, [connect-hold-priority] /num
 }" unset="1">How a connection is handled when a client with the same MAC address is active on another AP of the connect group, written as `accept-priority/hold-priority`. When the accept-priority of AP2 is lower than the hold-priority of AP1, a connection to AP2 drops the client from AP1. When they are equal, AP2 accepts the connection only when the MAC address is no longer reachable through AP1. When it is higher, AP2 refuses the connection. Without a hold-priority, it equals the accept-priority. By default, APs that authenticate users have a higher priority (a lower number) than open APs.</ArgTableRow>
</ArgTable>
