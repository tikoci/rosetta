# builtin

> Certificates of public authorities that come with RouterOS. builtin-trust-store selects the services that trust them.

-----------

## certificate/builtin 
**Type:** Directory

Certificates of public authorities that come with RouterOS. [`builtin-trust-store`](./docs/cli-reference/certificate/settings/) selects the services that trust them.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="common-name" typ="string">Common name (CN) of the authority.</ArgTableRow>
<ArgTableRow arg="organization" typ="string">Organization (O) of the subject.</ArgTableRow>
<ArgTableRow arg="unit" typ="string">Organizational unit (OU) of the subject.</ArgTableRow>
<ArgTableRow arg="locality" typ="string">Locality (L) of the subject, for example a city.</ArgTableRow>
<ArgTableRow arg="state" typ="string">State or province (ST) of the subject.</ArgTableRow>
<ArgTableRow arg="country" typ="string">Country (C) of the subject, a two-letter code such as `LV`.</ArgTableRow>
<ArgTableRow arg="subject-alt-name" typ="object { alt-name: composite { type: enum (IP | DNS | email)
, value: alt { ip: alt { ipv6: ip6Addr
, ip: ipAddr
 }
, string: string
 }
 }
 }">Subject alternative names.</ArgTableRow>
<ArgTableRow arg="key-size" typ="enum (secp256r1 | prime256v1 | secp384r1 | secp521r1 | 1024 | 1536 | 2048 | 4096 | 8192) { 1024:1024, 1536:1536, 2048:2048, 4096:4096, 8192:8192 }">RSA key size in bits, or the name of an elliptic curve for an EC key.</ArgTableRow>
<ArgTableRow arg="key-usage" typ="ubit (digital-signature, content-commitment, key-encipherment, data-encipherment, key-agreement, key-cert-sign, crl-sign, encipher-only, decipher-only, tls-server, tls-client, code-sign, email-protect, timestamp, ocsp-sign, dvcs)">Allowed uses of the key.</ArgTableRow>
<ArgTableRow arg="days-valid" typ="num">Length of the validity time in days.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="issuer" typ="multi { array-id, issuer: string
 }">Subject of the authority that issued the certificate.</ArgTableRow>
<ArgTableRow arg="key-type" typ="enum (rsa | dsa | ec)">Type of the key.</ArgTableRow>
<ArgTableRow arg="invalid-before" typ="date">Start of the validity time.</ArgTableRow>
<ArgTableRow arg="invalid-after" typ="date">End of the validity time.</ArgTableRow>
<ArgTableRow arg="serial-number" typ="string">Serial number of the certificate.</ArgTableRow>
<ArgTableRow arg="akid" typ="string">Authority key identifier: the subject key identifier of the issuer.</ArgTableRow>
<ArgTableRow arg="skid" typ="string">Subject key identifier.</ArgTableRow>
</ArgTable>
