# requests

> Requests that the SCEP server received. Use grant or deny to answer the pending ones.

-----------

## certificate/scep-server/requests 
**Type:** Directory

Requests that the SCEP server received. Use `grant` or `deny` to answer the pending ones.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="authority" typ="alt { ca: enum
, ra: enum
 }">Authority or registration authority that received the request.</ArgTableRow>
<ArgTableRow arg="status" typ="enum (pending | granted | denied | authorized | waiting | failed | issued | invalid) { pending:1, granted:2, denied:3, authorized:4, waiting:10, failed:11, issued:12, invalid:13 }">
State of the request, for example:
- `pending` - Waits for the administrator.
- `granted` - Accepted by the administrator.
- `authorized` - Accepted with a one-time password.
- `denied` - Refused by the administrator.
</ArgTableRow>
<ArgTableRow arg="created" typ="date">Time when the request arrived.</ArgTableRow>
<ArgTableRow arg="transaction-id" typ="string">Transaction ID that the client sent.</ArgTableRow>
<ArgTableRow arg="req-fingerprint" typ="string">Fingerprint of the request. Compare it with `req-fingerprint` on the client before you grant the request.</ArgTableRow>
<ArgTableRow arg="country" typ="string">Country (C) of the subject, a two-letter code such as `LV`.</ArgTableRow>
<ArgTableRow arg="state" typ="string">State or province (ST) of the subject.</ArgTableRow>
<ArgTableRow arg="locality" typ="string">Locality (L) of the subject, for example a city.</ArgTableRow>
<ArgTableRow arg="organization" typ="string">Organization (O) of the subject.</ArgTableRow>
<ArgTableRow arg="unit" typ="string">Organizational unit (OU) of the subject.</ArgTableRow>
<ArgTableRow arg="common-name" typ="string">Common name (CN) of the subject.</ArgTableRow>
<ArgTableRow arg="serial-number" typ="string">Serial number in the request.</ArgTableRow>
<ArgTableRow arg="subject-alt-name" typ="object { alt-name: composite { type: enum (IP | DNS | email)
, value: alt { ip: alt { ipv6: ip6Addr
, ip: ipAddr
 }
, string: string
 }
 }
 }">Subject alternative names in the request.</ArgTableRow>
</ArgTable>
