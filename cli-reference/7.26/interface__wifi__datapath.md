# datapath

> Datapath profiles: where the traffic of a Wi-Fi interface goes (bridge, VLAN, interface list) and, with CAPsMAN, where it is processed. See WiFi.

-----------

## interface/wifi/datapath 
**Type:** Directory

Datapath profiles: where the traffic of a Wi-Fi interface goes (bridge, VLAN, interface list) and, with CAPsMAN, where it is processed. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The profile is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the profile.</ArgTableRow>
<ArgTableRow arg="bridge" typ="iface_enum { none }" unset="1">Bridge to add the interface to, as a bridge port. With `traffic-processing=on-cap`, the bridge of the CAP; with traffic processing on CAPsMAN, the bridge of CAPsMAN.</ArgTableRow>
<ArgTableRow arg="bridge-cost" typ="num" unset="1">Bridge port cost of the interface. Default: 10.</ArgTableRow>
<ArgTableRow arg="bridge-horizon" typ="num" unset="1">Bridge horizon of the interface. Default: none.</ArgTableRow>
<ArgTableRow arg="openflow-switch" typ="enum" unset="1" syscap="openflow">OpenFlow switch to add the interface to as a port.</ArgTableRow>
<ArgTableRow arg="client-isolation" typ="bool" unset="1">Whether clients of this interface are isolated from each other. Access list rules can override it for single clients. Default: no.</ArgTableRow>
<ArgTableRow arg="traffic-processing" typ="enum (on-cap | on-capsman | on-capsman-secure)" unset="1">
Where the traffic of a CAP interface is processed.
- `on-cap` (default) - the CAP forwards it.
- `on-capsman` - the CAP sends it to CAPsMAN unencrypted (UDP, port 5248), and CAPsMAN adds the interface to `bridge`.
- `on-capsman-secure` - the same, encrypted.
`wifi-qcom-ac` CAPs and MLD interfaces support only `on-cap`.
</ArgTableRow>
<ArgTableRow arg="vlan-id" typ="num" unset="1">VLAN of the clients of this interface. With `traffic-processing=on-cap`, a `wifi-qcom` CAP tags their traffic with it; with traffic processing on CAPsMAN, it is the PVID of the interface's port in the CAPsMAN bridge. `wifi-qcom-ac` interfaces do not support it; put them in a VLAN as bridge ports with a PVID.</ArgTableRow>
<ArgTableRow arg="interface-list" typ="enum" unset="1">Interface list to add the interface to.</ArgTableRow>
<ArgTableRow arg="batman-adv" typ="iface_enum { none }" unset="1"></ArgTableRow>
</ArgTable>
