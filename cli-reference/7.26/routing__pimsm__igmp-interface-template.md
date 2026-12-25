# igmp-interface-template

> The IGMP interface template menu defines which interfaces run an IGMP/MLD querier and what querier parameters will be used. It is configured separately from the PIM interface-template, so an interface can run PIM,...

-----------

## routing/pimsm/igmp-interface-template 
**Conditions:** !smips
**Type:** Directory

The IGMP interface template menu defines which interfaces run an IGMP/MLD querier and what querier parameters will be used. It is configured separately from the PIM [`interface-template`](./docs/cli-reference/routing/pimsm/interface-template/), so an interface can run PIM, IGMP/MLD, or both. The querier sends IGMPv3 queries in an IPv4 instance and MLDv2 queries in an IPv6 instance, and the groups it learns appear in [`uib-g`](./docs/cli-reference/routing/pimsm/uib-g/) and [`uib-sg`](./docs/cli-reference/routing/pimsm/uib-sg/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The template is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="instance" typ="enum" mandatory="1">The PIM instance the template belongs to.</ArgTableRow>
<ArgTableRow arg="interfaces" typ="object { interface: iface_enum
 }" unset="1">The interfaces that follow this template and run IGMP/MLD.</ArgTableRow>
<ArgTableRow arg="robustness" typ="num">The robustness value of the IGMP/MLD querier on the interfaces of this template. Default: 2.</ArgTableRow>
<ArgTableRow arg="query-interval" typ="time">How often to send out IGMP/MLD General Queries on the interfaces of this template. Default: 2m5s.</ArgTableRow>
<ArgTableRow arg="query-response-interval" typ="time">The maximum response time advertised in IGMP/MLD General Queries on the interfaces of this template. Default: 10s.</ArgTableRow>
<ArgTableRow arg="last-member-query-interval" typ="time">The response time advertised in IGMP/MLD group-specific queries on the interfaces of this template. Default: 1s.</ArgTableRow>
</ArgTable>
