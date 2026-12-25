# cap

> CAP settings of an access point managed by CAPsMAN. See WiFi CAPsMAN.

-----------

## interface/wifi/cap 
**Type:** Settings Directory

CAP settings of an access point managed by CAPsMAN. See [WiFi CAPsMAN](./docs/wireless/wifi/capsman/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="enum (yes | no)">Whether the access point works as a CAP. CAP mode (`/system/reset-configuration caps-mode=yes`) turns it on. Default: no.</ArgTableRow>
<ArgTableRow arg="discovery-interfaces" typ="multi { array-id, interface: iface_enum
 }" unset="1">Interfaces on which the CAP looks for CAPsMAN with Layer 2 discovery. The CAP connects to any CAPsMAN it finds there. CAP mode sets `bridgeLocal`.</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (request | none) { request:0 }" unset="1">
Certificate of the CAP.
- `request` - request a certificate from CAPsMAN's authority; `requested-certificate` shows it.
- `none` - no certificate.
- a certificate name.
</ArgTableRow>
<ArgTableRow arg="caps-man-addresses" typ="multi { array-id, address: address (flags=46iD)
 }" unset="1">IP addresses or host names of CAPsMAN that the CAP connects to. With `discovery-interfaces` empty, the CAP connects only to these.</ArgTableRow>
<ArgTableRow arg="caps-man-names" typ="multi { array-id, name: string
 }" unset="1">Identities of CAPsMAN that the CAP accepts, in order. Empty: any.</ArgTableRow>
<ArgTableRow arg="caps-man-certificate-common-names" typ="multi { array-id, common-name: string
 }" unset="1">Certificate common names of CAPsMAN that the CAP accepts. Empty: any.</ArgTableRow>
<ArgTableRow arg="lock-to-caps-man" typ="bool" unset="1">Whether the CAP connects only to the CAPsMAN it connected to first, by its certificate (`locked-caps-man-common-name`). Default: no.</ArgTableRow>
<ArgTableRow arg="slaves-static" typ="bool" unset="1">Whether the slave interfaces that CAPsMAN creates on the CAP are static. Static slave interfaces keep their names, so they can be bridge ports with a PVID or have an IP address. The CAP remembers each static interface by its MAC address. Default: no.</ArgTableRow>
<ArgTableRow arg="mld-static" typ="bool" unset="1">Whether the MLD interfaces that CAPsMAN creates on the CAP are static; static interfaces can be bridge ports or referenced in other menus. Dynamic MLD interfaces do not persist across reboots. Default: no.</ArgTableRow>
<ArgTableRow arg="slaves-datapath" typ="enum" unset="1">Datapath for the slave interfaces that CAPsMAN creates on the CAP, usually to add them to a bridge. Not needed when the slave interfaces are static (`slaves-static=yes`) and added to a bridge by hand. CAP mode sets `capdp`.</ArgTableRow>
<ArgTableRow arg="mld-datapath" typ="enum" unset="1">Datapath for the MLD interfaces that CAPsMAN creates on the CAP. CAP mode sets `capdp`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="requested-certificate" typ="enum (none)">Certificate the CAP received after `certificate=request`, for example `CAP-48A98AE02BFE`.</ArgTableRow>
<ArgTableRow arg="locked-caps-man-common-name" typ="string">Certificate common name of the CAPsMAN the CAP is locked to (`lock-to-caps-man=yes`).</ArgTableRow>
<ArgTableRow arg="current-caps-man-address" typ="address (flags=46mi)">Address of the CAPsMAN the CAP is connected to.</ArgTableRow>
<ArgTableRow arg="current-caps-man-identity" typ="string">Identity of the CAPsMAN the CAP is connected to.</ArgTableRow>
</ArgTable>
