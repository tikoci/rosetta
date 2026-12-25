# capsman

> CAPsMAN settings of the router that manages the access points (CAPs). See WiFi CAPsMAN and Wi-Fi for an office with CAPsMAN.

-----------

## interface/wifi/capsman 
**Type:** Settings Directory

CAPsMAN settings of the router that manages the access points (CAPs). See [WiFi CAPsMAN](./docs/wireless/wifi/capsman/) and [Wi-Fi for an office with CAPsMAN](./docs/wireless/wifi/capsman/office-network/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="enum (yes | no)">Whether CAPsMAN runs on this router. Default: no.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="multi { array-id, interface: iface_enum
 }" unset="1">Interfaces on which CAPsMAN answers the Layer 2 discovery of CAPs. Default: all.</ArgTableRow>
<ArgTableRow arg="ca-certificate" typ="enum (auto | none) { auto:0 }" unset="1">
Certificate authority that signs the certificates of the CAPs.
- `auto` (default) - CAPsMAN creates its own authority, `WiFi-CAPsMAN-CA-<MAC>`, shown in `generated-ca-certificate`.
- `none` - no authority.
- a certificate name - an existing authority.
</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (auto) { auto:0 }" unset="1">Certificate of CAPsMAN for the connections with the CAPs. `auto` makes CAPsMAN create `WiFi-CAPsMAN-<MAC>`, signed by its authority and shown in `generated-certificate`. A certificate name uses an existing certificate. Default: none.</ArgTableRow>
<ArgTableRow arg="require-peer-certificate" typ="bool" unset="1">Whether CAPsMAN refuses CAPs without a certificate from its authority (log: `ssl: empty certificate chain received`). While it is on, a CAP cannot request its first certificate. Changing it reconnects all CAPs. Default: no.</ArgTableRow>
<ArgTableRow arg="package-path" typ="string" unset="1">Folder in the router's files with the RouterOS packages for upgrading CAPs, for example `/upgrade`. When empty, CAPsMAN uses its own packages and can upgrade only CAPs with the same architecture.</ArgTableRow>
<ArgTableRow arg="upgrade-policy" typ="enum (none | suggest-same-version | require-same-version)" unset="1">
When CAPsMAN upgrades a CAP to its own RouterOS version.
- `none` (default) - no upgrade.
- `suggest-same-version` - CAPsMAN offers the upgrade; if it fails, the CAP is still provisioned.
- `require-same-version` - CAPsMAN offers the upgrade; if it fails, the CAP is not provisioned (manual provisioning still works).
</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="generated-ca-certificate" typ="enum (none)">Certificate authority that CAPsMAN created for `ca-certificate=auto`.</ArgTableRow>
<ArgTableRow arg="generated-certificate" typ="enum (none)">Certificate that CAPsMAN created for `certificate=auto`.</ArgTableRow>
</ArgTable>
