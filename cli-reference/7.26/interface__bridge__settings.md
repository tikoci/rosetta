# settings

> RouterOS settings reference for /interface/bridge/settings.

-----------

## interface/bridge/settings 
**Type:** Settings Directory

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="use-ip-firewall" typ="bool">Directs bridged traffic to the IP/IPv6 firewall (prerouting, forward and postrouting sections). Bridged traffic bypasses the IP/IPv6 firewall unless this setting is enabled. Enable it to use IP/IPv6 firewall rules, Simple Queues or a global Queue Tree on traffic flowing through bridged ports. Enabling it turns off bridge Fast Path, which affects the ability to fasttrack connections going over that bridge, and increases CPU usage because of the additional processing steps. Routed traffic, including traffic from VLAN interfaces created on the bridge, is already processed by the IP firewall, so this setting has no additional effect on it. Default: no.</ArgTableRow>
<ArgTableRow arg="use-ip-firewall-for-vlan" typ="bool">Directs bridged VLAN tagged traffic to the IP/IPv6 firewall. If you use the IP/IPv6 firewall with bridge `vlan-filtering` enabled (which involves VLAN tag handling), enable this setting too. When it is enabled and packets are routed between VLAN interfaces, the `in-interface` in the IP firewall prerouting chain matches the bridge interface instead of the individual VLAN interface. This property only has an effect when `use-ip-firewall` is set to `yes`. Default: no.</ArgTableRow>
<ArgTableRow arg="use-ip-firewall-for-pppoe" typ="bool">Directs bridged un-encrypted PPPoE encapsulated traffic to the IP/IPv6 firewall. This property only has an effect when `use-ip-firewall` is set to `yes`. Default: no.</ArgTableRow>
<ArgTableRow arg="allow-fast-path" typ="bool">Whether bridge Fast Path is enabled globally. Default: yes.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="bridge-fast-path-active" typ="bool">Shows whether bridge Fast Path is active globally. Fast Path status per bridge interface is not displayed.</ArgTableRow>
<ArgTableRow arg="bridge-fast-path-packets" typ="num">Shows the packet count forwarded by bridge Fast Path.</ArgTableRow>
<ArgTableRow arg="bridge-fast-path-bytes" typ="num">Shows the byte count forwarded by bridge Fast Path.</ArgTableRow>
<ArgTableRow arg="bridge-fast-forward-packets" typ="num">Shows the packet count forwarded by bridge Fast Forward.</ArgTableRow>
<ArgTableRow arg="bridge-fast-forward-bytes" typ="num">Shows the byte count forwarded by bridge Fast Forward.</ArgTableRow>
</ArgTable>
