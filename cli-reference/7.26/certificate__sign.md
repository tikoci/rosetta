# sign

> Signs a certificate template. Without ca, the certificate is self-signed.

-----------

## certificate/sign 
**Type:** Command

Signs a certificate template. Without `ca`, the certificate is self-signed.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">New name for the signed certificate. Without it, the name of the template stays.</ArgTableRow>
<ArgTableRow arg="ca-crl-host" typ="multi { array-id, host: string
 }">adds CRL URL to created certificate</ArgTableRow>
<ArgTableRow arg="ca-on-smart-card" typ="bool">stores CA's private key on smart card</ArgTableRow>
<ArgTableRow arg="ca" typ="enum">issuer CA</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="progress" typ="string">Progress of the command, `done` at the end.</ArgTableRow>
</ArgTable>
