# ra

> SCEP registration authority: takes requests from SCEP clients and sends them to another SCEP server, so that the clients do not need access to it.

-----------

## certificate/scep-server/ra 
**Type:** Directory

SCEP registration authority: takes requests from SCEP clients and sends them to another SCEP server, so that the clients do not need access to it.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="C" typ="smart-card-key">smart-card-key</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the registration authority.</ArgTableRow>
<ArgTableRow arg="server-url" typ="string" mandatory="1">URL of the SCEP server that the requests are sent to.</ArgTableRow>
<ArgTableRow arg="template" typ="enum" mandatory="1">Template of the certificate that the registration authority gets for itself.</ArgTableRow>
<ArgTableRow arg="challenge-password" typ="string">One-time password generated on the SCEP server, for the certificate of the registration authority.</ArgTableRow>
<ArgTableRow arg="ca-identity" typ="string">Name of the authority to ask for, when the SCEP server has more than one. Default: `DummyCAIdentity`.</ArgTableRow>
<ArgTableRow arg="fingerprint-algorithm" typ="enum (sha256 | sha1 | md5)">Hash algorithm of the fingerprints. Default: `sha256`.</ArgTableRow>
<ArgTableRow arg="ra-path" typ="string">Path of the registration authority in the URL that clients use, for example `/scep/ra`.</ArgTableRow>
<ArgTableRow arg="ra-transaction-lifetime" typ="time">How long a transaction of a client stays valid. Default: `1h`.</ArgTableRow>
<ArgTableRow arg="on-smart-card" typ="bool">stores private key on smart card</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="req-fingerprint" typ="string">Fingerprint of the own certificate request.</ArgTableRow>
<ArgTableRow arg="ca-fingerprint" typ="string">Fingerprint of the authority certificate received from the SCEP server.</ArgTableRow>
<ArgTableRow arg="status" typ="string">State of the SCEP client that gets the own certificate.</ArgTableRow>
</ArgTable>
