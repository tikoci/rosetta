# Bridging and Switching Case Studies

> Practical case studies for RouterOS bridging and switching: VLAN switching and the bridge VLAN table, IGMP and MLD snooping, spanning tree, loop protection, Layer 2 misconfigurations, CRS1xx/2xx switch examples,...

# Bridging and Switching Case Studies

These case studies show common RouterOS bridging and switching designs. Use them as practical examples for Layer 2 deployments and troubleshooting:

- VLANs:
  - [Basic VLAN switching](./docs/bridging-and-switching/user-guides/basic-vlan-switching/): one trunk port, two access ports and a management VLAN, with bridge VLAN filtering or the switch chip menus.
  - [Bridge VLAN table](./docs/bridging-and-switching/user-guides/bridge-vlan-table/): tagged and untagged ports, PVID, ingress filtering and VLAN tunneling with IEEE 802.1ad.
  - [Wireless VLAN trunk](./docs/bridging-and-switching/user-guides/wireless-vlan-trunk/): forward selected VLANs over a wireless point-to-point link.
  - [WMM and VLAN priority](./docs/bridging-and-switching/user-guides/wmm-and-vlan-priority/): how WMM access categories and VLAN priority work together.
- Multicast: [Bridge IGMP/MLD snooping](./docs/bridging-and-switching/user-guides/bridge-igmp-mld-snooping/) forwards each multicast stream only to the ports with subscribed receivers.
- Loops:
  - [Spanning Tree Protocol](./docs/bridging-and-switching/user-guides/spanning-tree-protocol/): how STP, RSTP and MSTP elect the root bridge and assign port roles, with tested multi-bridge examples.
  - [Loop Protect](./docs/bridging-and-switching/user-guides/loop-protect/): detect a Layer 2 loop and disable the interface that receives the router's own packets.
- Troubleshooting: [Layer 2 misconfiguration](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/) lists known misconfigurations, their symptoms and the correct configuration.
- Switch chips: [CRS1xx/2xx series switch examples](./docs/bridging-and-switching/user-guides/crs1xx-2xx-series-switches-examples/) show port switching and management access on CRS1xx and CRS2xx switches.
- [NVIDIA DGX Spark clusters](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/): plan a DGX Spark cluster with a MikroTik switch.
  - [DeepSeek V4.1 Flash for a small team](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/deepseek-v4-1-flash/): run the model on four units as a coding assistant.
  - [Faster DeepSeek V4.1 Flash with spark-ds41f](./docs/bridging-and-switching/user-guides/nvidia-dgx-spark/spark-ds41f/): the same model with the open-source spark-ds41f model server.

<DocCardList />
