# rpki

> RTR connections to RPKI validators. Each entry is one validator in an RPKI group. Routing filters check routes against a group with rpki-verify and rpki-aspa-verify. The group uses one entry at a time. See RPKI.

-----------

## routing/rpki 
**Type:** Directory

RTR connections to RPKI validators. Each entry is one validator in an RPKI group. Routing filters check routes against a group with `rpki-verify` and `rpki-aspa-verify`. The group uses one entry at a time. See [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The entry is disabled. When the entry in use is disabled, the group connects to the next entry.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="group" typ="enum">Name of the RPKI group the validator belongs to. Routing filters and the `rpki-check` and `rpki-query` commands refer to the group by this name. Entries with the same name form one group.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46)">IP address of the validator (RTR server). A host name is not accepted.</ArgTableRow>
<ArgTableRow arg="port" typ="num">TCP port of the RTR server on the validator. The port has no default and must be set.</ArgTableRow>
<ArgTableRow arg="vrf" typ="enum" unset="1">VRF table used to bind the connection. Default: `main`.</ArgTableRow>
<ArgTableRow arg="preference" typ="num" unset="1">When a group has several entries, the entry with the highest preference is used. An entry with a preference is preferred over an entry without one. Without preferences, RouterOS uses the entry with the lowest address, and for the same address the lowest port. Range: 0..4294967295.</ArgTableRow>
<ArgTableRow arg="refresh-interval" typ="num" unset="1">How often, in seconds, the router asks the validator for new data (serial query). The timers that a validator sends in the End of Data PDU do not override this value or the other intervals. Range: 1..86400. Default: 3600.</ArgTableRow>
<ArgTableRow arg="retry-interval" typ="num" unset="1">Time in seconds the router waits before it connects again after a failed query of a synchronized session. A session that has not synchronized yet retries after a few seconds. Range: 1..7200. Default: 600.</ArgTableRow>
<ArgTableRow arg="expire-interval" typ="num" unset="1">Interval in seconds for which polled data remains valid when no valid update is received from the validator. The `expires` field of the session counts it down. Range: 600..172800. Default: 7200.</ArgTableRow>
</ArgTable>
