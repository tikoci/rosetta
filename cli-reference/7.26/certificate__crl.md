# crl

> Certificate revocation lists (CRL). A list from the CRL URL of a certificate in the store is added automatically (D flag). Set crl-use and crl-download in settings to use them.

-----------

## certificate/crl 
**Type:** Directory

Certificate revocation lists (CRL). A list from the CRL URL of a certificate in the store is added automatically (`D` flag). Set `crl-use` and `crl-download` in [settings](./docs/cli-reference/certificate/settings/) to use them.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="E" typ="expired">expired</ArgTableRow>
<ArgTableRow arg="D" typ="dynamic">dynamic</ArgTableRow>
<ArgTableRow arg="I" typ="invalid">invalid</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="url" typ="string" mandatory="1">URL of the revocation list.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="cert" typ="enum (none)">Certificate the list was added from.</ArgTableRow>
<ArgTableRow arg="trust-store" typ="alt { all: enum (all)
, component: ubit (ipsec, wpa-eap, capsman, fetch, sstp, ovpn, mqtt, email, netwatch, radius, container, userman, lora, wiliot, openflow, tr069, dot1x, dns, www, api, reverse-proxy, logging)
 }">Services that use the list.</ArgTableRow>
<ArgTableRow arg="num" typ="num">Number of the revocation list. The authority increases it with each new list.</ArgTableRow>
<ArgTableRow arg="revoked" typ="num">Number of revoked certificates in the list.</ArgTableRow>
<ArgTableRow arg="next-update" typ="date">Time by which the authority publishes the next list.</ArgTableRow>
<ArgTableRow arg="last-update" typ="date">Time when the authority published the list.</ArgTableRow>
<ArgTableRow arg="akid" typ="string">Authority key identifier: the subject key identifier of the authority that signed the list.</ArgTableRow>
<ArgTableRow arg="fingerprint" typ="string">SHA-1 fingerprint of the list.</ArgTableRow>
<ArgTableRow arg="signature" typ="string">Signature of the list.</ArgTableRow>
</ArgTable>
