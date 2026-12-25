# scep-server

> SCEP server, which issues certificates to SCEP clients. A request with a one-time password from otp is accepted at once, other requests wait in requests. The www service must be enabled.

-----------

## certificate/scep-server 
**Type:** Directory

SCEP server, which issues certificates to SCEP clients. A request with a one-time password from [`otp`](./docs/cli-reference/certificate/scep-server/otp/) is accepted at once, other requests wait in [`requests`](./docs/cli-reference/certificate/scep-server/requests/). The `www` service must be enabled.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ca-cert" typ="enum" mandatory="1">Authority certificate that signs the requests.</ArgTableRow>
<ArgTableRow arg="next-ca-cert" typ="enum (none) { none:0 }">Authority certificate that replaces `ca-cert` when it expires. Clients can get it in advance. Default: `none`.</ArgTableRow>
<ArgTableRow arg="path" typ="string" mandatory="1">Path of the server in the URL, for example `/scep/example`.</ArgTableRow>
<ArgTableRow arg="days-valid" typ="num">Number of days the issued certificates are valid. Default: `1`.</ArgTableRow>
<ArgTableRow arg="request-lifetime" typ="time">How long the server keeps a request, 5m or longer. After this time the request is removed from [`requests`](./docs/cli-reference/certificate/scep-server/requests/), also when nobody answered it. Default: `1h`.</ArgTableRow>
</ArgTable>
