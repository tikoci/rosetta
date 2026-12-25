# Bridge VLAN Table

> In-depth guide to the RouterOS bridge VLAN table: tagged and untagged ports, PVID, dynamic entries, management access, frame-types and ingress filtering, VLAN tunnelling with IEEE 802.1ad and tag stacking.

# Bridge VLAN Table

A bridge can filter VLANs in your network with the [bridge VLAN filtering](./docs/bridging-and-switching/#bridge-vlan-filtering) feature. Use it instead of the known VLAN misconfigurations that cause performance or connectivity issues, such as the popular [VLAN in a bridge with a physical interface](./docs/bridging-and-switching/user-guides/layer2-misconfiguration/#vlan-in-a-bridge-with-a-physical-interface). The most important part of bridge VLAN filtering is the bridge VLAN table, which specifies which VLANs are allowed on each port. For a generic setup, follow the [Trunk and Access Ports](./docs/bridging-and-switching/#vlan-example-trunk-and-access-ports) example. This guide explains the bridge VLAN table in depth and points out the behaviour to be aware of when you use bridge VLAN filtering.

## Background

Before configuring bridge VLAN filtering, get to know these basic concepts:

- **Tagged and untagged** - An entry in the `/interface/bridge/vlan` menu lists tagged and untagged ports. In general, tagged ports are trunk ports and untagged ports are access ports. The bridge sends frames out of a tagged port with a VLAN tag (egress), and removes the VLAN tag from frames it sends out of an untagged port.
- **VLAN IDs** - An entry in the `/interface/bridge/vlan` menu allows certain VLANs on certain ports. The VLAN ID is checked on the egress port: if the bridge VLAN table has no entry that allows the VLAN ID of a frame on the egress port, the frame is dropped before it is sent out.
- **PVID** - The port VLAN ID is used on access ports to tag all untagged ingress traffic with a specific VLAN ID. For every PVID in use, RouterOS adds a dynamic entry to the bridge VLAN table with the port as an untagged member.
- **Ingress filtering** - Without ingress filtering, frames in VLANs that are not allowed on a port are only dropped before they are sent out (egress). Ingress filtering drops them already when they are received (ingress).
- **Management access** - A bridge forwards frames between its ports, so to other devices it looks like a wire between them. With bridge VLAN filtering, you can limit which frames are allowed to reach the device that has the bridge configured. The most common practice is to allow access to the device only in a specific VLAN, but there are other ways to grant access. Management access adds another layer of security when the device is accessed through a bridge port; such a port is sometimes called the management port. On devices that support VLAN filtering with hardware offloading, management access is also related to the CPU port of the bridge.
- **CPU port** - Every device with a switch chip has a special-purpose port called the CPU port, which is used to communicate with the CPU of the device. On devices that support VLAN filtering with hardware offloading, this port is the bridge interface itself. The CPU port is mostly used for management access, but also, for example, to route traffic between VLANs, to mark packets and to apply queues.
- **Frame types** - The `frame-types` property filters frames by whether they have a VLAN tag or not. Use it to add an extra layer of security on bridge ports.
- **EtherType** - By default, a VLAN-aware bridge filters VLANs by checking the C-TAG (`0x8100`). All other VLAN tag types are treated as untagged (without a VLAN tag). The selected EtherType is used for VLAN filtering and for tagging and untagging.
- **VLAN tunnelling** - If the EtherType of a frame does not match the EtherType configured for the bridge, the bridge treats the ingress frame as untagged. This makes it possible to encapsulate VLANs into another VLAN, and to divert specific traffic through other devices in your network.
- **Tag stacking** - A frame whose VLAN tag matches the EtherType is treated as tagged, but you can add another VLAN tag regardless of the frame contents. With `tag-stacking=yes` on a bridge port, the bridge adds another VLAN tag with the PVID value on top of any tag of all ingress frames.

## Trunk/Access port setup

For the configuration of a trunk port and access ports without the explanations, see [VLAN Example: Trunk and Access Ports](./docs/bridging-and-switching/#vlan-example-trunk-and-access-ports). This section builds such a setup step by step and explains the caveats along the way.

A typical setup consists of a trunk port and several access ports:

![A router connected to the switch trunk port ether1 with tagged VLAN 20 and VLAN 30, and two workstations on the untagged access ports ether2 and ether3](./img/bridge-vlan-table-01.webp)

This setup divides a network into several segments with a single switch and a single router. Companies use it to separate departments. With VLANs, you can run a DHCP server per VLAN that gives out addresses from a different subnet in each VLAN, which makes firewall rules and QoS easier to create.

In such a setup, generic devices such as desktop PCs are connected to **ether2** and **ether3**. These workstations generally use only untagged traffic (a workstation can tag all its traffic, but this is not common). To isolate the workstations from each other, the switch adds a VLAN tag to all frames that enter **ether2** or **ether3**. The VLAN ID depends on the port: this concept is called **port-based VLANs**. In this setup, frames from the device on **ether2** get a tag with **VLAN20**, and frames from the device on **ether3** get a tag with **VLAN30**. The concept scales as long as you have enough bridge ports. Traffic between the bridge and the devices behind **ether2** and **ether3** is untagged, hence the name untagged ports.

After the untagged ports, determine the tagged ports. Tagged ports are the trunk ports that carry several VLANs, and they are usually connected to a router or to another switch or bridge. You can have several trunk ports. Tagged ports always carry frames with a VLAN tag, hence the name, and you must **always** specify the tagged ports for each VLAN ID that the port forwards. A port can be a tagged port for one VLAN ID and an untagged port for another VLAN ID at the same time, but that is a different type of setup (a hybrid port).

The PVID property is meant for access ports, but trunk ports can use it as well (in a hybrid port setup). The PVID adds a VLAN tag with the VLAN ID from the PVID to all **untagged** frames received on that bridge port. The PVID has no effect on tagged frames: if, for example, **ether2** with `pvid=20` receives a frame tagged with **VLAN40**, the tag is **not** changed, and forwarding depends on the entries of the bridge VLAN table.

To configure the trunk/access port setup, first create a bridge:

```ros
/interface/bridge
add name=bridge1
```

:::warning
Do not enable VLAN filtering yet: without the management access configured at the end of this section, you can lose access to the device.
:::

Add the bridge ports and specify the PVID for each access port:

```ros
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2 pvid=20
add bridge=bridge1 interface=ether3 pvid=30
```

:::warning
The PVID has no effect until VLAN filtering is enabled.
:::

Add the entries to the bridge VLAN table:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 untagged=ether2 vlan-ids=20
add bridge=bridge1 tagged=ether1 untagged=ether3 vlan-ids=30
```

You might think that a single entry could replace these two entries:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 untagged=ether2,ether3 vlan-ids=20,30
```

Do **not** use several VLAN IDs on access ports. This entry allows both **VLAN20** and **VLAN30** on both access ports. **ether3** tags all ingress frames with **VLAN30** (because of `pvid=30`), but the PVID does not limit which VLANs the port sends out. The bridge VLAN table decides whether a VLAN is allowed out of a port, and the entry above allows both **VLAN20** and **VLAN30** out of **ether2** and **ether3**, without a VLAN tag. As a result, traffic leaks from VLANs to ports that are not supposed to receive it:

![The single entry for VLAN 20 and VLAN 30 sends VLAN20 traffic out of ether3 and VLAN30 traffic out of ether2](./img/bridge-vlan-table-02.webp)

A misconfigured VLAN table sends VLAN20 out of ether3, and VLAN30 out of ether2.

:::danger
Do not specify more than one VLAN ID in a bridge VLAN table entry for access ports. Specify several VLAN IDs only for trunk ports.
:::

You do not have to add a bridge port as an untagged port yourself: RouterOS adds each bridge port as an untagged port of the VLAN ID in its PVID with a dynamic entry in the bridge VLAN table. This feature has caveats. All ports that have the same PVID are added as untagged ports to a single entry for that VLAN ID. The **bridge interface** is a bridge port too, and it also has a PVID.

To see the result, enable VLAN filtering. This can make you lose access to the device, because management access is not configured yet (it is configured later in this section). Configure VLAN filtering from a serial console, or connect through a port that is not in the bridge, and enable VLAN filtering:

```ros
/interface/bridge/set bridge1 vlan-filtering=yes
```

:::warning
You might not lose access to the device as soon as you enable VLAN filtering, but you might get disconnected, because the bridge must reset itself for VLAN filtering to take effect, which forces you to reconnect (this is mostly relevant when using MAC-Telnet). You might still be able to access the device with untagged traffic, as described below.
:::

The bridge VLAN table now looks like this:

```text
[admin@MikroTik] > /interface/bridge/vlan/print
Flags: D - DYNAMIC
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
#   BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
0   bridge1        20  ether1          ether2
1   bridge1        30  ether1          ether3
;;; added by pvid
2 D bridge1         1                  bridge1
                                       ether1
```

The dynamic entry for **VLAN1** exists because all bridge ports have `pvid=1` by default, including the trunk port **ether1**. The **bridge1** interface (the CPU port) is added to it dynamically as well: **bridge1** is also a bridge port, so the bridge VLAN table can include it dynamically. This can allow access to the device that you did not intend. In this example, the trunk port **ether1** and the CPU port **bridge1** both have `pvid=1`, so untagged traffic from **ether1** can reach the device. The bridge VLAN table shows this as well:

![Untagged management access through the trunk port ether1 is allowed, because ether1 and bridge1 both have PVID 1](./img/bridge-vlan-table-03.webp)

Unintentionally allowed management access with untagged traffic through the trunk port.

:::danger
Always check the bridge VLAN table for VLANs or untagged traffic that you allowed on ports without intending to, especially on the CPU port (the bridge).
:::

To keep the bridge (the CPU port) from being added as an untagged port, set the PVID of the trunk port to a value different from the PVID of the bridge, or change the PVID of the bridge. A more intuitive and recommended option exists: the trunk port is expected to receive only tagged traffic (**VLAN20** and **VLAN30** in this example) and no untagged traffic, so you can use `ingress-filtering` and `frame-types` to drop unwanted frames. To understand ingress filtering, first look at management access.

Management access lets you reach the device through a bridge that has VLAN filtering enabled. The simplest form is untagged access. Assume that the workstation behind **ether3** needs to reach the device. It is a generic computer that sends only untagged frames, so the CPU port (**bridge1**) must be an untagged member of the VLAN of **ether3**. Give **bridge1** the same PVID as **ether3**:

```ros
/interface/bridge/set [find name=bridge1] pvid=30
```

RouterOS adds **bridge1** dynamically as an untagged member of **VLAN30** with the feature that adds untagged ports for their PVID. Instead, you can also add **bridge1** to the `untagged` list of the static **VLAN30** entry.

Allowing access to the device with untagged traffic is not a good security practice. A better way is to allow access only in a specific VLAN, sometimes called the management VLAN. In this example, it is **VLAN99**. An attacker then has to guess the VLAN ID used for management and then the login credentials. You can add another layer of security by allowing access to the device only from certain IP addresses. To show the caveats, this example first allows access from an access port with tagged traffic (illustrated in the image below). To allow access to the device in **VLAN99** from **ether3**, add an entry to the bridge VLAN table. The network device connected to **ether3** must support VLAN tagging.

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,ether3 vlan-ids=99
```

![Management access in VLAN 99 from the access port ether3, which makes ether3 a hybrid port](./img/bridge-vlan-table-04.webp)

Management access with tagged traffic through an access port (which makes it a hybrid port).

:::warning
If the PVID of ether1 and bridge1 match (they do by default, both are 1), untagged traffic from ether1 can reach the device, because RouterOS adds untagged ports to the bridge VLAN table dynamically.
:::

Access in **VLAN99** does not work yet: the device needs a VLAN interface that receives the tagged traffic. Create the interface for the VLAN ID and give it an IP address:

```ros
/interface/vlan
add interface=bridge1 name=VLAN99 vlan-id=99
/ip/address
add address=192.168.99.2/24 interface=VLAN99
```

:::warning
The access port **ether3** now expects tagged and untagged traffic at the same time. Such a port is called a **hybrid port**.
:::

Now use `ingress-filtering` and `frame-types`. `frame-types` limits the allowed frame types (tagged, untagged or both). In this example, **ether3** must accept tagged traffic (**VLAN99**) for access to the device and untagged traffic from the workstation, so it accepts both. **ether1** and **ether2** need only one type each: **ether1** is the trunk port and carries only tagged frames, and **ether2** is an access port and carries no tagged frames. Drop the invalid frames:

```ros
/interface/bridge/port
set [find where interface=ether1] ingress-filtering=yes \
    frame-types=admit-only-vlan-tagged
set [find where interface=ether2] ingress-filtering=yes \
    frame-types=admit-only-untagged-and-priority-tagged
```

If you forget to set `frame-types` and `ingress-filtering` on **ether1**, untagged traffic from **ether1** can reach the device, because **bridge1** and **ether1** have the same PVID, although you expect only tagged traffic to reach the device. To drop all untagged frames destined for the **CPU port**, set the frame types of the bridge interface:

```ros
/interface/bridge
set bridge1 frame-types=admit-only-vlan-tagged ingress-filtering=yes
```

This drops untagged frames, and it also stops RouterOS from adding the bridge interface as a dynamic untagged port. **bridge1** is no longer an untagged port in the bridge VLAN table:

```text
[admin@MikroTik] > /interface/bridge/vlan/print
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
# BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
0 bridge1        20  ether1          ether2
1 bridge1        30  ether1          ether3
2 bridge1        99  bridge1
                     ether3
```

:::warning
A port with `frame-types=admit-only-vlan-tagged` is not added dynamically as an untagged port for its PVID.
:::

While `frame-types` drops a certain type of frame, `ingress-filtering` drops frames in VLANs that are not allowed on the ingress port. Consider this scenario: **VLAN99** is allowed on **ether3** and **bridge1**, but **VLAN99** traffic from **ether1** can still reach **ether3**. Without ingress filtering, the bridge VLAN table is checked only on the egress port: **ether3** is allowed to carry **VLAN99**, so the frame is forwarded. With ingress filtering, the bridge also checks the ingress port. The bridge VLAN table has no entry that allows **VLAN99** on **ether1**, so the frame is dropped as soon as it is received. In this scenario, a connection cannot be established without ingress filtering either, because **VLAN99** is forwarded only from **ether1** to **ether3**, but not from **ether3** to **ether1**. This misconfiguration still allows attacks such as ARP poisoning. The image below shows the dropping behaviour:

![VLAN 99 frames from ether1 reach ether3 without ingress filtering, and are dropped on ether1 with ingress filtering](./img/bridge-vlan-table-05.webp)

Trunk/access port setup with and without ingress filtering. Ingress filtering stops unwanted traffic from being forwarded. ether1 is not allowed to carry VLAN99 in the bridge VLAN table.

:::danger
Use `ingress-filtering` wherever possible. It adds a significant layer of security.
:::

You can use `ingress-filtering` on the **CPU port** (the bridge) as well, to block some attack vectors and to limit the VLANs that can reach the CPU. Dropping a frame on the ingress port is better than dropping it on the egress port: it reduces the CPU load, which matters when you use hardware offloading with bridge VLAN filtering.

:::note
`ingress-filtering` affects only ingress traffic. `frame-types` filters ingress traffic, and it also affects egress: a port that admits only tagged frames is not added as a dynamic untagged port for its PVID.
:::

Even with the allowed VLANs and frame types limited on a port, allowing access to the device through access ports is not a good security practice: an attacker can sniff packets and learn the ID of the management VLAN. Allow access to the device only from the trunk port (**ether1**), because trunk ports usually have better physical security. Remove the previous entry and allow access to the device through the port that is connected to your router (illustrated in the image below):

```ros
/interface/bridge/vlan
remove [find vlan-ids=99]
add bridge=bridge1 tagged=bridge1,ether1 vlan-ids=99
```

![Management access in VLAN 99 through the trunk port ether1](./img/bridge-vlan-table-06.webp)

The bridge VLAN table now allows **VLAN99** only between the trunk port and the device:

```text
[admin@MikroTik] > /interface/bridge/vlan/print
Columns: BRIDGE, VLAN-IDS, CURRENT-TAGGED, CURRENT-UNTAGGED
# BRIDGE   VLAN-IDS  CURRENT-TAGGED  CURRENT-UNTAGGED
0 bridge1        20  ether1          ether2
1 bridge1        30  ether1          ether3
2 bridge1        99  bridge1
                     ether1
```

## VLAN Tunnelling setup

Sometimes already tagged traffic must be forwarded through certain switches. This setup is common in backbone networks: it encapsulates the traffic from, for example, your edge routers and forwards it over your backbone to another edge router. Below is an example of a VLAN tunnelling topology:

![Provider bridge topology: R1 and R2 on ether1 and ether2 of SW1, R3 and R4 on ether1 and ether2 of SW2, and SW1 and SW2 connected on ether3 with service VLANs 200 and 300](./img/bridge-vlan-table-07.webp)

Provider bridge topology. SVID stands for service VID: the tag type together with the VID.

:::warning
Read the Trunk/Access port setup section before you configure VLAN tunnelling.
:::

There are two ways to do this: the standard IEEE 802.1ad way and **tag stacking**. The same principles apply to both, and only a couple of parameters differ, so this section describes the standard way first. For VLAN tunnelling, the bridge checks whether the outer VLAN tag uses the EtherType set in `ether-type`. If it does, the frame is tagged, otherwise it is untagged.

:::warning
The bridge checks only the outer tag (closest to the MAC addresses), and ignores any other tag everywhere in the bridge configuration. The bridge is not aware of the frame contents: even if there is another VLAN tag, only the first VLAN tag is checked.
:::

The `ether-type` property selects one of these EtherTypes for the VLAN tag:

- `0x88a8` - IEEE 802.1ad, service tag.
- `0x8100` - IEEE 802.1Q, customer VLAN (regular VLAN tag).
- `0x9100` - Unofficial tag type (rarely used).

To configure bridge VLAN filtering properly, understand how the bridge tells tagged frames from untagged frames. The bridge checks whether the EtherType of the outer VLAN tag matches `ether-type`. For example, consider the following frame:

```text
FFFFFFFFFFFF 6C3B6B7C413E 8100 6063 9999
----------------------------------------
DST-MAC = FFFFFFFFFFFF
SRC-MAC = 6C3B6B7C413E
Outer EtherType = 8100 (IEEE 802.1Q VLAN tag)
VLAN priority = 3
VLAN ID = 99 (HEX = 63)
Inner EtherType = 9999
```

With **`ether-type=0x88a8`**, the bridge treats the frame above as untagged, because it looks for a different VLAN tag. Now consider the following frame:

```text
FFFFFFFFFFFF 6C3B6B7C413E 88A8 6063 8100 5062 9999
----------------------------------------
DST-MAC = FFFFFFFFFFFF
SRC-MAC = 6C3B6B7C413E
Outer EtherType = 88A8 (IEEE 802.1ad VLAN tag)
VLAN priority = 3
VLAN ID = 99 (HEX = 63)
Inner EtherType 1 = 8100 (IEEE 802.1Q VLAN tag)
VLAN priority = 2
VLAN ID = 98 (HEX = 62)
Inner EtherType 2 = 9999
```

With **`ether-type=0x8100`**, the bridge treats this frame as untagged as well, because the outer tag is an IEEE 802.1ad tag. The same principle applies to the other VLAN functions: for example, the PVID adds a new VLAN tag on access ports, and the tag uses the EtherType set in `ether-type`.

**SW1** and **SW2** use the same configuration:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes ether-type=0x88a8
/interface/bridge/port
add interface=ether1 bridge=bridge1 pvid=200
add interface=ether2 bridge=bridge1 pvid=300
add interface=ether3 bridge=bridge1
/interface/bridge/vlan
add bridge=bridge1 tagged=ether3 untagged=ether1 vlan-ids=200
add bridge=bridge1 tagged=ether3 untagged=ether2 vlan-ids=300
```

In this example, all routers send traffic with a regular (customer) VLAN tag. The switches treat this traffic as untagged, by the principle described above. They encapsulate it with a service VLAN tag (the outer 802.1ad tag), and traffic between **SW1** and **SW2** is tagged. Before the traffic reaches its destination, the switches remove the outer tag and forward the original 802.1Q tagged frame. A frame from the router on **ether1** with customer VLAN 10 crosses the link between **SW1** and **SW2** with the service tag 200 (EtherType `0x88a8`) outside and the customer tag 10 (EtherType `0x8100`) inside. See a packet example below:

![A packet before and after the 802.1ad encapsulation](./img/bridge-vlan-table-08.webp)

A packet example before and after 802.1ad VLAN encapsulation.

:::warning
All principles of the regular IEEE 802.1Q trunk/access port setup apply to VLAN tunnelling setups as well. Limit the VLANs and frame types properly with the bridge VLAN table and ingress filtering.
:::

To create management access in **VLAN99** from **ether3** to the device, use these commands:

```ros
/interface/bridge/vlan
add bridge=bridge1 tagged=bridge1,ether3 vlan-ids=99
/interface/vlan
add interface=bridge1 name=VLAN99 use-service-tag=yes vlan-id=99
/ip/address
add address=192.168.99.2/24 interface=VLAN99
```

The only difference is that the VLAN interface uses `use-service-tag=yes`, which makes it receive and send IEEE 802.1ad VLAN tags. You must then use the IEEE 802.1ad VLAN tag to reach the device in the management VLAN: while bridge VLAN filtering is enabled, you cannot connect to the device with a regular VLAN tag. The `ether-type` property is set per bridge and affects all bridge VLAN filtering functions.

:::danger
Devices with the Marvell-98DX3257 switch chip (for example, the CRS354 series) do not support VLAN filtering on 1 Gbps Ethernet interfaces for the other VLAN types (`0x88a8` and `0x9100`).
:::

### Tag stacking

In the VLAN tunnelling setup, the bridge added a new VLAN tag of a type different from the existing tag. You can also add a new VLAN tag regardless of the frame contents. Unlike the regular VLAN tunnelling setup, the bridge does not check whether a frame is tagged or untagged: it treats all frames received on the port as untagged and adds a new VLAN tag whether a tag is present or not. This is called **tag stacking**, because it stacks VLAN tags on top of the previous tag, regardless of the tag type. It is a common setup in networks that do not support the IEEE 802.1ad standard but still need to encapsulate VLAN traffic into a new VLAN.

The added VLAN tag depends on `ether-type` and the PVID. For example, with `ether-type=0x8100` and `pvid=200` on a port, the bridge adds a new IEEE 802.1Q VLAN tag on top of any other tag (if one is present). The same VLAN filtering principles apply: determine which ports are your trunk ports and mark them as tagged ports, determine your access ports and add them as untagged ports.

To show how tagging and untagging work with tag stacking, use the same network topology as before:

![A router on the trunk port ether1 of the switch with VLAN 20, 30 and 99, and two devices on the access ports ether2 and ether3](./img/bridge-vlan-table-09.webp)

The goal is that whatever is received on **ether2** and **ether3**, a new VLAN tag encapsulates the traffic from those ports. `tag-stacking` forces a new VLAN tag, so it achieves this setup. Use the same configuration as in the Trunk/Access port setup, with `tag-stacking` enabled on the access ports:

```ros
/interface/bridge
add name=bridge1 vlan-filtering=yes ether-type=0x8100
/interface/bridge/port
add bridge=bridge1 interface=ether1
add bridge=bridge1 interface=ether2 tag-stacking=yes pvid=20
add bridge=bridge1 interface=ether3 tag-stacking=yes pvid=30
/interface/bridge/vlan
add bridge=bridge1 tagged=ether1 untagged=ether2 vlan-ids=20
add bridge=bridge1 tagged=ether1 untagged=ether3 vlan-ids=30
```

:::warning
The added VLAN tag uses the configured `ether-type`, and the same EtherType is used for VLAN filtering. Only the outer tag is checked, but with tag stacking the check is skipped, and a new tag is added either way.
:::

Assume that the devices behind **ether2** and **ether3** send traffic tagged with **VLAN40**. With this configuration, **all** frames get a new outer VLAN tag. Add the VLAN ID of the outer tag to the bridge VLAN table. **VLAN40** is not in the bridge VLAN table: it is the inner tag, and it is not checked. Only the outer tag matters, which is **VLAN20** or **VLAN30**, depending on the port.

As in other setups, the bridge VLAN table decides whether the VLAN tag is removed. For example, when **ether1** receives frames tagged with **VLAN20**, the bridge checks that **ether2** is allowed to carry **VLAN20** and sends the frames out of **ether2**. It also checks in the bridge VLAN table whether to remove the tag: **ether2** is an untagged port, so the bridge forwards the frames from **ether1** to **ether2** without the **VLAN20** tag.

On the access ports, the same principles as in the Trunk/Access port setup apply. All frames received on **ether2** get a new VLAN tag with the VLAN ID from the PVID (**VLAN20** in this case), and this VLAN is subject to VLAN filtering. A frame tagged with **VLAN40** from the device on **ether2** leaves **ether1** with two IEEE 802.1Q tags: the outer tag **VLAN20** and the inner tag **VLAN40**. See a packet example below:

![A packet before and after tag stacking](./img/bridge-vlan-table-10.webp)

A packet example before and after tag stacking.

All bridge VLAN table properties are described in the [CLI reference](./docs/cli-reference/interface/bridge/vlan/).
