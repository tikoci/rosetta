# 802.11 a/b/g/n

> MikroTik 802.11 a/b/g/n devices use the legacy /interface/wireless menu provided by the wireless package. This section covers the wireless interface, MikroTik-proprietary protocols (Nstreme, Nv2), HWMP+ mesh,...

# 802.11 a/b/g/n

**Package:** `wireless`

This section covers the `wireless` package and its `/interface/wireless` menu. Devices with 802.11a/b/g/n radios use it, and so do 802.11ac devices that run it instead of `wifi-qcom-ac`. `/system/package/print` shows which package a device runs.

The package has the MikroTik protocols for outdoor links, Nstreme and Nv2, as well as WDS, HWMP+ mesh and the original CAPsMAN (`/caps-man`).

| Page | What it covers |
| :-- | :-- |
| [Wireless interface](./docs/wireless/abgn/wireless-interface/) | Access point and station modes, security profiles, access and connect lists, virtual access points, scan, WPS, repeater setup |
| [Nv2](./docs/wireless/abgn/nv2/) | The TDMA protocol for point-to-point and point-to-multipoint links |
| [HWMP+ mesh](./docs/wireless/abgn/hwmpplus-mesh/) | Layer 2 mesh over WDS links |
| [VLANs on wireless](./docs/wireless/abgn/vlans-on-wireless/) | Virtual access points in their own VLANs, with bridge VLAN filtering |
| [Interworking profiles](./docs/wireless/abgn/interworking-profiles/) | Hotspot 2.0 (802.11u) information for clients |
| [Spectral scan](./docs/wireless/abgn/spectral-scan/) | The spectral analyser of supported radios |
| [Wireless troubleshooting](./docs/wireless/abgn/wireless-troubleshooting/) | Debug logs, retransmissions and common connection problems |
| [CAPsMAN for the wireless package](./docs/wireless/abgn/capsman/) | Central management of `wireless` access points |

:::info
Some 802.11ac devices can run the `/interface/wifi` menu with the `wifi-qcom-ac` package instead. See [Wi-Fi 5 (802.11ac)](./docs/wireless/wifi-ac/) to choose. The `wireless` package has no WPA3 and no fast roaming (802.11r); these need the `/interface/wifi` menu.
:::

<DocCardList />
