# igmp-proxy

> Global IGMP proxy querier settings. The downstream interfaces in interface use them unless the interface sets its own value. See the IGMP Proxy page.

-----------

## routing/igmp-proxy 
**Type:** Settings Directory

Global IGMP proxy querier settings. The downstream interfaces in [`interface`](./docs/cli-reference/routing/igmp-proxy/interface/) use them unless the interface sets its own value. See the [IGMP Proxy](./docs/user-guides/routing-and-networking-protocols/multicast/igmp-proxy/) page.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="robustness" typ="num">The robustness value of the IGMP proxy, used as the retransmission count for queries and the tolerance for lost packets. Interfaces without their own robustness setting inherit this value. Default: 2.</ArgTableRow>
<ArgTableRow arg="query-interval" typ="time">How often to send out IGMP Query messages over downstream interfaces. Interfaces without their own setting inherit this value. Default: 2m5s.</ArgTableRow>
<ArgTableRow arg="query-response-interval" typ="time">How long to wait for responses to an IGMP Query message. Default: 10s.</ArgTableRow>
<ArgTableRow arg="last-member-query-interval" typ="time">The timeout for group-specific queries sent to verify that no group members remain after a Leave message. Default: 1s.</ArgTableRow>
</ArgTable>
