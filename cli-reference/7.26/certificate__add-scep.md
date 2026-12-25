# add-scep

> Gets a certificate from a SCEP server. Without a valid challenge-password, the request waits on the server until the administrator grants it.

-----------

## certificate/add-scep 
**Type:** Command

Gets a certificate from a SCEP server. Without a valid `challenge-password`, the request waits on the server until the administrator grants it.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the certificate. Without it, the certificate has the name of the template.</ArgTableRow>
<ArgTableRow arg="ca-identity" typ="string">Name of the authority to ask for, when the SCEP server has more than one.</ArgTableRow>
<ArgTableRow arg="template" typ="enum">Template to enrol.</ArgTableRow>
<ArgTableRow arg="scep-url" typ="string">URL of the SCEP server.</ArgTableRow>
<ArgTableRow arg="challenge-password" typ="string">One-time password generated on the SCEP server.</ArgTableRow>
<ArgTableRow arg="on-smart-card" typ="bool">stores private key on smart card if hardware supports it</ArgTableRow>
<ArgTableRow arg="refresh" typ="bool">check certificate expiry and refresh it if expired</ArgTableRow>
</ArgTable>
