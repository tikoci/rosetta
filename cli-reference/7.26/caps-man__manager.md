# manager

> Settings of the CAPsMAN of the wireless package. See How CAPsMAN works.

-----------

## caps-man/manager 
**Package:** wireless-rep
**Type:** Settings Directory

Settings of the CAPsMAN of the `wireless` package. See [How CAPsMAN works](./docs/wireless/abgn/capsman/ap-controller-capsman/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="bool">Whether CAPsMAN runs on this router. Default: no.</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (none | auto) { auto:0 }">
Certificate of CAPsMAN for the DTLS connections with the CAPs.
- `none` (default) - no certificate; features that need certificates do not work.
- `auto` - CAPsMAN issues itself `CAPsMAN-<MAC>` with its certificate authority, shown in `generated-certificate`.
- a certificate name - a certificate with its private key.
</ArgTableRow>
<ArgTableRow arg="ca-certificate" typ="enum (none | auto) { auto:0 }">
Certificate authority that issues the CAPsMAN certificate (with `certificate=auto`) and the certificates the CAPs request.
- `none` (default) - no authority.
- `auto` - CAPsMAN creates `CAPsMAN-CA-<MAC>`, shown in `generated-ca-certificate`.
- a certificate name - an existing authority.
</ArgTableRow>
<ArgTableRow arg="package-path" typ="string">Folder in the router's files with the RouterOS packages for upgrading CAPs, for example `/upgrade`. When empty, CAPsMAN uses its own packages and can upgrade only CAPs with its architecture.</ArgTableRow>
<ArgTableRow arg="upgrade-policy" typ="enum (none | suggest-same-version | require-same-version)">
When CAPsMAN upgrades a CAP to its own RouterOS version.
- `none` (default) - no upgrade.
- `suggest-same-version` - CAPsMAN offers the upgrade; if it fails, the CAP is still provisioned.
- `require-same-version` - CAPsMAN offers the upgrade; if it fails, the CAP is not provisioned (manual provisioning still works).
</ArgTableRow>
<ArgTableRow arg="require-peer-certificate" typ="bool">Whether CAPsMAN refuses CAPs without a certificate from its authority. While it is on, a CAP cannot get its first certificate; changing it reconnects all CAPs. Default: no.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="generated-certificate" typ="enum (none)">Certificate that CAPsMAN created for `certificate=auto`.</ArgTableRow>
<ArgTableRow arg="generated-ca-certificate" typ="enum (none)">Certificate authority that CAPsMAN created for `ca-certificate=auto`.</ArgTableRow>
</ArgTable>
