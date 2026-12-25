# import

> Imports certificates and private keys from a file or a pasted PEM string.

-----------

## certificate/import 
**Type:** Command

Imports certificates and private keys from a file or a pasted PEM string.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name for the imported certificate.</ArgTableRow>
<ArgTableRow arg="file-name" typ="file">File to import. The file is deleted after the import.</ArgTableRow>
<ArgTableRow arg="pem" typ="string">import certificate or private key from a pasted PEM string; an encrypted private key is accepted when passphrase is supplied</ArgTableRow>
<ArgTableRow arg="passphrase" typ="string">Passphrase of an encrypted private key or PKCS12 file.</ArgTableRow>
<ArgTableRow arg="trusted" typ="bool">mark as trusted</ArgTableRow>
<ArgTableRow arg="trust-store" typ="alt { all: enum (all)
, component: ubit (ipsec, wpa-eap, capsman, fetch, sstp, ovpn, mqtt, email, netwatch, radius, container, userman, lora, wiliot, openflow, tr069, dot1x, dns, www, api, reverse-proxy, logging)
 }">Services that use the imported certificate as a trusted authority. Default: `all`.</ArgTableRow>
<ArgTableRow arg="no-key-export" typ="bool">disallow private key export</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="certificates-imported" typ="num">Number of imported certificates.</ArgTableRow>
<ArgTableRow arg="private-keys-imported" typ="num">Number of imported private keys.</ArgTableRow>
<ArgTableRow arg="files-imported" typ="num">Number of imported files.</ArgTableRow>
<ArgTableRow arg="decryption-failures" typ="num">Number of private keys that could not be decrypted.</ArgTableRow>
<ArgTableRow arg="keys-with-no-certificate" typ="num">Number of private keys without a matching certificate.</ArgTableRow>
<ArgTableRow arg="keys-decrypted" typ="num">Number of decrypted private keys.</ArgTableRow>
</ArgTable>
