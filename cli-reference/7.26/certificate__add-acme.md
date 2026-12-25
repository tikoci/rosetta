# add-acme

> Gets a certificate from an ACME authority, such as Let's Encrypt.

-----------

## certificate/add-acme 
**Type:** Command

Gets a certificate from an ACME authority, such as Let's Encrypt.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the certificate.</ArgTableRow>
<ArgTableRow arg="domain-names" typ="string">comma separated list of domain names or a wildcard domain</ArgTableRow>
<ArgTableRow arg="directory-url" typ="string">Directory URL of the ACME authority. Default: Let's Encrypt.</ArgTableRow>
<ArgTableRow arg="eab-kid" typ="string">Key identifier for external account binding (EAB), when the ACME authority requires it.</ArgTableRow>
<ArgTableRow arg="eab-key-b64" typ="string">HMAC key for external account binding (EAB), base64url encoded.</ArgTableRow>
</ArgTable>
