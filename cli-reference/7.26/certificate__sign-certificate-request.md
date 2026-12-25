# sign-certificate-request

> Signs a certificate request file with an authority on this router and adds the certificate to the store.

-----------

## certificate/sign-certificate-request 
**Type:** Command

Signs a certificate request file with an authority on this router and adds the certificate to the store.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="ca" typ="enum">Authority that signs the request.</ArgTableRow>
<ArgTableRow arg="file-name" typ="file">File with the certificate request.</ArgTableRow>
<ArgTableRow arg="days-valid" typ="num">Number of days the certificate is valid. Default: `365`.</ArgTableRow>
<ArgTableRow arg="digest-algorithm" typ="enum (md5 | sha1 | sha256 | sha384 | sha512)">Hash algorithm of the certificate signature. Default: `sha256`.</ArgTableRow>
</ArgTable>
