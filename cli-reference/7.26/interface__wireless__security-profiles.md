# security-profiles

> Security settings that wireless interfaces and connect list rules refer to by name. See Security profiles.

-----------

## interface/wireless/security-profiles 
**Package:** wireless-rep
**Type:** Directory

Security settings that wireless interfaces and connect list rules refer to by name. See [Security profiles](./docs/wireless/abgn/wireless-interface/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default"></ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the security profile.</ArgTableRow>
<ArgTableRow arg="mode" typ="enum (none | static-keys-optional | static-keys-required | dynamic-keys) { none:0, static-keys-optional:1, static-keys-required:2, dynamic-keys:3 }">
Encryption mode for the security profile.
- `none` (default) - Encryption is not used. Encrypted frames are not accepted.
- `static-keys-required` - WEP mode. Does not accept and does not send unencrypted frames. The station in *static-keys-required* mode will not connect to an Access Point in *static-keys-optional* mode.
- `static-keys-optional` - WEP mode. Supports encryption and decryption, but also allows to receive and send unencrypted frames. The device will send unencrypted frames if the encryption algorithm is specified as *none*. The station in *static-keys-optional* mode will not connect to an Access Point in *static-keys-required* mode. See also: static-sta-private-algo, static-transmit-key.
- `dynamic-keys` - WPA mode.
</ArgTableRow>
<ArgTableRow arg="authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa-eap, wpa2-eap)">Set of supported authentication types, multiple values can be selected. Access Point will advertise supported authentication types, and client will connect to Access Point only if it supports any of the advertised authentication types. Default: `""`.</ArgTableRow>
<ArgTableRow arg="unicast-ciphers" typ="ubit (tkip, aes-ccm)">Access Point advertises that it supports specified ciphers, multiple values can be selected. Client attempts connection only to Access Points that support at least one of the specified ciphers. One of the ciphers will be used to encrypt unicast frames that are sent between Access Point and Station. Default: `aes-ccm`.</ArgTableRow>
<ArgTableRow arg="group-ciphers" typ="ubit (tkip, aes-ccm)">
Access Point advertises one of these ciphers, multiple values can be selected. Access Point uses it to encrypt all broadcast and multicast frames. Client attempts connection only to Access Points that use one of the specified group ciphers.
- `tkip` - Temporal Key Integrity Protocol - encryption protocol, compatible with legacy WEP equipment, but enhanced to correct some of the WEP flaws.
- `aes-ccm` (default) - More secure WPA encryption protocol, based on the reliable AES (Advanced Encryption Standard). Networks free of WEP legacy should use only this cipher.
</ArgTableRow>
<ArgTableRow arg="wpa-pre-shared-key" typ="string">WPA pre-shared key mode requires all devices in a BSS to have a common secret key. Value of this key can be an arbitrary text. Commonly referred to as the network password for WPA mode. This property only has effect when *wpa-psk* is added to **authentication-types**.</ArgTableRow>
<ArgTableRow arg="wpa2-pre-shared-key" typ="string">WPA2 pre-shared key mode requires all devices in a BSS to have a common secret key. Value of this key can be an arbitrary text. Commonly referred to as the network password for WPA2 mode. This property only has effect when *wpa2-psk* is added to **authentication-types**.</ArgTableRow>
<ArgTableRow arg="supplicant-identity" typ="string">EAP identity that is sent by the client at the beginning of EAP authentication. This value is used as a value for the User-Name attribute in RADIUS messages sent by RADIUS EAP accounting and RADIUS EAP pass-through authentication. Default: `MikroTik`.</ArgTableRow>
<ArgTableRow arg="eap-methods" typ="multi { array-id, method: enum (eap-tls | eap-ttls-mschapv2 | peap | passthrough) { eap-tls:13, eap-ttls-mschapv2:21, peap:25, passthrough:0xffffffff }
 }">
Allowed types of authentication methods, multiple values can be selected. This property only has effect on Access Points.
- `eap-tls` - Use built-in EAP TLS authentication. Both client and server certificates are supported. See description of **tls-mode** and **tls-certificate** properties.
- `eap-ttls-mschapv2` - Use EAP-TTLS with MS-CHAPv2 authentication.
- `passthrough` (default) - Access Point will relay the authentication process to the RADIUS server.
- `peap` - Use Protected EAP authentication.
</ArgTableRow>
<ArgTableRow arg="tls-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl) { verify-certificate:0, dont-verify-certificate:1, no-certificates:2 }">
This property has effect only when **eap-methods** contains *eap-tls*.
- `verify-certificate` - Require the remote device to have a valid certificate. Check that it is signed by a known certificate authority. No additional identity verification is done. The certificate may include information about the time period during which it is valid. If the router has incorrect time and date, it may reject a valid certificate because the router's clock is outside that period. See also the Certificates configuration.
- `dont-verify-certificate` - Do not check the certificate of the remote device. Access Point will not require client to provide certificate.
- `no-certificates` (default) - Do not use certificates. TLS session is established using 2048 bit anonymous Diffie-Hellman key exchange.
- `verify-certificate-with-crl` - Same as *verify-certificate* but also checks if the certificate is valid by checking the Certificate Revocation List.
</ArgTableRow>
<ArgTableRow arg="tls-certificate" typ="enum (none) { none:0xffffffff }">Access Point always needs a certificate when configured and **tls-mode** is set to *verify-certificate*, or is set to *dont-verify-certificate*. Client needs a certificate only if Access Point is configured with **tls-mode** set to *verify-certificate*. In this case client needs a valid certificate that is signed by a CA known to the Access Point. This property only has effect when **tls-mode** is not set to *no-certificates* and **eap-methods** contains *eap-tls*. Default: `none`.</ArgTableRow>
<ArgTableRow arg="mschapv2-username" typ="string">Username to use for authentication when *eap-ttls-mschapv2* or *peap* authentication method is being used. This property only has effect on Stations. Default: `""`.</ArgTableRow>
<ArgTableRow arg="mschapv2-password" typ="string">Password to use for authentication when *eap-ttls-mschapv2* or *peap* authentication method is being used. This property only has effect on Stations.</ArgTableRow>
<ArgTableRow arg="disable-pmkid" typ="bool">
Whether to include PMKID into the EAPOL frame sent out by the Access Point. Disabling PMKID can cause compatibility issues with devices that use the PMKID to connect to an Access Point. This property only has effect on Access Points.
- `yes` - Removes PMKID from EAPOL frames (improves security, reduces compatibility).
- `no` (default) - Includes PMKID into EAPOL frames (reduces security, improves compatibility).
</ArgTableRow>
<ArgTableRow arg="static-algo-0" typ="enum ()">Encryption algorithm to use with the corresponding key. Default: `none`.</ArgTableRow>
<ArgTableRow arg="static-key-0" typ="string">Hexadecimal representation of the key. Length of the key must be appropriate for the selected algorithm. See the Statically configured WEP keys section.</ArgTableRow>
<ArgTableRow arg="static-algo-1" typ="enum ()">Encryption algorithm to use with the corresponding key. Default: `none`.</ArgTableRow>
<ArgTableRow arg="static-key-1" typ="string">Hexadecimal representation of the key. Length of the key must be appropriate for the selected algorithm. See the Statically configured WEP keys section.</ArgTableRow>
<ArgTableRow arg="static-algo-2" typ="enum ()">Encryption algorithm to use with the corresponding key. Default: `none`.</ArgTableRow>
<ArgTableRow arg="static-key-2" typ="string">Hexadecimal representation of the key. Length of the key must be appropriate for the selected algorithm. See the Statically configured WEP keys section.</ArgTableRow>
<ArgTableRow arg="static-algo-3" typ="enum ()">Encryption algorithm to use with the corresponding key. Default: `none`.</ArgTableRow>
<ArgTableRow arg="static-key-3" typ="string">Hexadecimal representation of the key. Length of the key must be appropriate for the selected algorithm. See the Statically configured WEP keys section.</ArgTableRow>
<ArgTableRow arg="static-transmit-key" typ="enum (key-0 | key-1 | key-2 | key-3) { key-0:0, key-1:1, key-2:2, key-3:3 }">Access Point will use the specified key to encrypt frames for clients that do not use a private key. Access Point will also use this key to encrypt broadcast and multicast frames. The client will use the specified key to encrypt frames if **static-sta-private-algo** is set to *none*. If the corresponding **static-algo-N** property has a value set to *none*, then the frame will be sent unencrypted (when **mode** is set to *static-keys-optional*) or will not be sent at all (when **mode** is set to *static-keys-required*). Default: `key-0`.</ArgTableRow>
<ArgTableRow arg="static-sta-private-algo" typ="enum ()">Encryption algorithm to use with the station private key. The value *none* disables use of the private key. This property is only used on Stations. Access Point has to get the corresponding value either from private-algo property, or from Mikrotik-Wireless-Enc-Algo attribute. The station private key replaces key 0 for unicast frames. The station will not use the private key to decrypt broadcast frames. Default: `none`.</ArgTableRow>
<ArgTableRow arg="static-sta-private-key" typ="string">Length of the key must be appropriate for the selected algorithm, see the Statically configured WEP keys section. This property is used only on Stations. Access Point uses the corresponding key either from private-key property, or from Mikrotik-Wireless-Enc-Key attribute.</ArgTableRow>
<ArgTableRow arg="radius-mac-authentication" typ="bool">
This property affects the way the Access Point processes clients that are not found in the Access List.
- `no` (default) - Allow or reject client authentication based on the value of default-authentication property of the Wireless interface.
- `yes` - Query the RADIUS server using the MAC address of the client as user name. With this setting the value of default-authentication has no effect.
</ArgTableRow>
<ArgTableRow arg="radius-mac-accounting" typ="bool">Default: `no`.</ArgTableRow>
<ArgTableRow arg="radius-eap-accounting" typ="bool">Default: `no`.</ArgTableRow>
<ArgTableRow arg="interim-update" typ="time">When RADIUS accounting is used, the Access Point periodically sends accounting information updates to the RADIUS server. This property specifies the default update interval that can be overridden by the RADIUS server using Acct-Interim-Interval attribute. Default: `0s`.</ArgTableRow>
<ArgTableRow arg="radius-mac-format" typ="enum (XX:XX:XX:XX:XX:XX | XXXX:XXXX:XXXX | XXXXXX:XXXXXX | XX-XX-XX-XX-XX-XX | XXXXXX-XXXXXX | XXXXXXXXXXXX | XX XX XX XX XX XX | xx:xx:xx:xx:xx:xx | xxxx:xxxx:xxxx | xxxxxx:xxxxxx | xx-xx-xx-xx-xx-xx | xxxxxx-xxxxxx | xxxxxxxxxxxx | xx xx xx xx xx xx) { XX:XX:XX:XX:XX:XX:0, XXXX:XXXX:XXXX:1, XXXXXX:XXXXXX:2, XX-XX-XX-XX-XX-XX:3, XXXXXX-XXXXXX:4, XXXXXXXXXXXX:5, XX XX XX XX XX XX:6, xx:xx:xx:xx:xx:xx:7, xxxx:xxxx:xxxx:8, xxxxxx:xxxxxx:9, xx-xx-xx-xx-xx-xx:10, xxxxxx-xxxxxx:11, xxxxxxxxxxxx:12, xx xx xx xx xx xx:13 }">Controls how the MAC address of the client is encoded by the Access Point in the User-Name attribute of the MAC authentication and MAC accounting RADIUS requests. Default: `XX:XX:XX:XX:XX:XX`.</ArgTableRow>
<ArgTableRow arg="radius-mac-mode" typ="enum (as-username | as-username-and-password) { as-username:0, as-username-and-password:1 }">By default the Access Point uses an empty password when sending Access-Request during MAC authentication. When this property is set to *as-username-and-password*, the Access Point will use the same value for the User-Password attribute as for the User-Name attribute. Default: `as-username`.</ArgTableRow>
<ArgTableRow arg="radius-called-format" typ="enum (mac:ssid | mac | ssid)">Default: `mac:ssid`.</ArgTableRow>
<ArgTableRow arg="radius-mac-caching" typ="alt { radius-mac-caching-disable: enum (disabled) { disabled:0 }
, radius-mac-caching-time: time
 }">If this value is set to a time interval, the Access Point will cache RADIUS MAC authentication responses for a specified time, and will not contact the RADIUS server if a matching cache entry already exists. Value *disabled* will disable cache, Access Point will always contact RADIUS server. Default: `disabled`.</ArgTableRow>
<ArgTableRow arg="group-key-update" typ="time">Controls how often Access Point updates the group key. This key is used to encrypt all broadcast and multicast frames. This property only has effect for Access Points. Default: `5m`.</ArgTableRow>
<ArgTableRow arg="management-protection" typ="enum (allowed | required | disabled) { allowed:0, required:1, disabled:2 }"></ArgTableRow>
<ArgTableRow arg="management-protection-key" typ="string"></ArgTableRow>
</ArgTable>
