# easymesh

> RouterOS settings reference for /interface/wifi/easymesh.

-----------

## interface/wifi/easymesh 
**Type:** Settings Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="enum (yes | no)">Whether EasyMesh is enabled.</ArgTableRow>
<ArgTableRow arg="role" typ="enum (agent | controller | controller-and-agent)" unset="1">
- `agent` - The device gets its Wi-Fi settings from the controller.
- `controller` - The device manages the network and does not provide Wi-Fi.
- `controller-and-agent` - The device manages the network and provides Wi-Fi.
</ArgTableRow>
<ArgTableRow arg="bridge" typ="iface_enum" unset="1">Bridge that connects the controller and the agents. EasyMesh adds its Wi-Fi interfaces to it.</ArgTableRow>
<ArgTableRow arg="bhaul-configuration" typ="enum" unset="1">[Configuration profile](./docs/cli-reference/interface/wifi/configuration/) with the SSID and security of the backhaul network, which wireless agents connect to. Set it only on the controller.</ArgTableRow>
<ArgTableRow arg="fhaul-configurations" typ="multi { array-id, fhaul-configuration: enum
 }" unset="1">[Configuration profiles](./docs/cli-reference/interface/wifi/configuration/) of the networks for clients. Set them only on the controller.</ArgTableRow>
<ArgTableRow arg="dpp-onboarding" typ="bool" unset="1"></ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="bhaul-ssid" typ="string" unset="1">On an agent, the SSID of the backhaul network received from the controller.</ArgTableRow>
<ArgTableRow arg="bhaul-passphrase" typ="string" unset="1">On an agent, the passphrase of the backhaul network received from the controller.</ArgTableRow>
<ArgTableRow arg="bhaul-authentication-types" typ="ubit (wpa-psk, wpa2-psk, wpa-eap, wpa2-eap, wpa3-psk, wpa3-eap)" unset="1">On an agent, the authentication types of the backhaul network.</ArgTableRow>
<ArgTableRow arg="bhaul-encryption" typ="ubit (tkip, ccmp, gcmp, ccmp-256, gcmp-256)" unset="1">On an agent, the ciphers of the backhaul network.</ArgTableRow>
<ArgTableRow arg="agent-state" typ="string" unset="1">State of the agent, for example `wired-backhaul-connected` or `wifi-backhaul-connected`.</ArgTableRow>
<ArgTableRow arg="decrypt-failure-counter" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="decrypt-failure-counter-threshold" typ="num" unset="1"></ArgTableRow>
<ArgTableRow arg="dpp-pmkid" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="dpp-connector" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="dpp-ppkey" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="dpp-priv-proto-key" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="dpp-csign" typ="string" unset="1"></ArgTableRow>
<ArgTableRow arg="network" typ="string">Topology of the network: the controller, the agents, their radios and BSSes.</ArgTableRow>
</ArgTable>
