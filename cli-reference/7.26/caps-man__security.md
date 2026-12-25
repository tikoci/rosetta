# security

> Security profiles for CAP interfaces.

-----------

## caps-man/security 
**Package:** wireless-rep
**Type:** Directory

Security profiles for CAP interfaces.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa-eap, wpa2-eap)" unset="1">Allowed authentication types: `wpa-psk`, `wpa2-psk`, `wpa-eap`, `wpa2-eap`.</ArgTableRow>
<ArgTableRow arg="encryption" typ="ubit (aes-ccm, tkip)" unset="1">Unicast ciphers: `aes-ccm`, `tkip`.</ArgTableRow>
<ArgTableRow arg="group-encryption" typ="enum (aes-ccm | tkip)" unset="1">Cipher for broadcast and multicast frames: `aes-ccm`, `tkip`. Default: aes-ccm.</ArgTableRow>
<ArgTableRow arg="group-key-update" typ="time">How often the access point changes the group key, from 30 s to 1 h. Default: 5m.</ArgTableRow>
<ArgTableRow arg="passphrase" typ="string" unset="1">WPA or WPA2 pre-shared key.</ArgTableRow>
<ArgTableRow arg="eap-methods" typ="multi { array-id, method: enum (eap-tls | passthrough) { eap-tls:13, passthrough:0xffffffff }
 }" unset="1">
EAP methods.
- `passthrough` - the access point relays the authentication to a RADIUS server.
- `eap-tls` - built-in EAP-TLS.
</ArgTableRow>
<ArgTableRow arg="eap-radius-accounting" typ="bool" unset="1">Whether RADIUS accounting is used for EAP clients.</ArgTableRow>
<ArgTableRow arg="tls-mode" typ="enum (verify-certificate | dont-verify-certificate | no-certificates | verify-certificate-with-crl)">Certificate check for `eap-tls`: `verify-certificate`, `dont-verify-certificate`, `no-certificates`, `verify-certificate-with-crl`.</ArgTableRow>
<ArgTableRow arg="tls-certificate" typ="enum (none) { none:0xffffffff }">Certificate of the access point for `eap-tls` with a `tls-mode` other than `no-certificates`.</ArgTableRow>
<ArgTableRow arg="disable-pmkid" typ="bool" unset="1">Whether the access point leaves PMKID out of the first EAPOL message.</ArgTableRow>
</ArgTable>
