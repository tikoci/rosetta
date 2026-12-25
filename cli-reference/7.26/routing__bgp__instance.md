# instance

> BGP instances. An instance is a BGP speaker with its own AS number and router ID. Connections belong to an instance, and best-path selection compares only the routes of one instance. See Understanding BGP and Peering...

-----------

## routing/bgp/instance 
**Conditions:** !smips
**Type:** Directory

BGP instances. An instance is a BGP speaker with its own AS number and router ID. Connections belong to an instance, and best-path selection compares only the routes of one instance. See [Understanding BGP](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/understanding-bgp/) and [Peering sessions](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/peering-sessions/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">disabled</ArgTableRow>
<ArgTableRow arg="I" typ="inactive">inactive</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the instance. Connections refer to it with their `instance` parameter.</ArgTableRow>
<ArgTableRow arg="routing-table" typ="enum" unset="1">Name of the routing table, to install routes in.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" unset="1">Name of the VRF BGP connections operate on. By default always uses the "main" routing table.</ArgTableRow>
<ArgTableRow arg="router-id" typ="alt { ip: ipAddr
, name: enum
 }" unset="1">BGP Router ID to be used. Use the ID from the `/routing/router-id` configuration by specifying the reference name, or set the ID directly by specifying IP.Equal router-ids are also used to group peers into one instance.</ArgTableRow>
<ArgTableRow arg="as" typ="super { as: as
, [sub-as] [ /as]
 }" unset="1">32-bit BGP autonomous system number. Enter the value in AS-Plain or AS-Dot formats. Configure BGP confederation using the following format: _`confederation_as/as`_. For example, if your AS is 34 and your confederation AS is 43, set `as=43/34`.</ArgTableRow>
<ArgTableRow arg="cluster-id" typ="ipAddr" unset="1">For route reflector instances, specify the cluster ID of the route reflector cluster. This attribute identifies routing updates from other route reflectors in the cluster to avoid routing information loops. Typically, only one route reflector exists per cluster. In this case, do not configure `cluster-id`: the BGP router ID is used instead (the reflector adds it to the CLUSTER_LIST of reflected routes).</ArgTableRow>
<ArgTableRow arg="ignore-as-path-len" typ="bool" unset="1">Skip the AS path length step of [best-path selection](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/understanding-bgp/#best-path-selection): paths with a longer AS_PATH are not less preferred. Default: no.</ArgTableRow>
<ArgTableRow arg="multipath" typ="num" unset="1">Install the specified number of ECMP routes received by add-path or selected by [best path selection](./docs/user-guides/routing-and-networking-protocols/unicast/bgp/understanding-bgp/#best-path-selection).</ArgTableRow>
<ArgTableRow arg="always-compare-med" typ="bool" unset="1">Compare the MED of all paths in best-path selection. When not set, MED is compared only between paths from the same neighboring AS. Default: no.</ArgTableRow>
</ArgTable>
