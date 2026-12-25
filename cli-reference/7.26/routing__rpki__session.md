# session

> State of the RTR sessions of the RPKI groups: one line for each /routing/rpki entry that is enabled. See RPKI.

-----------

## routing/rpki/session 
**Type:** Directory

State of the RTR sessions of the RPKI groups: one line for each `/routing/rpki` entry that is enabled. See [RPKI](./docs/user-guides/routing-and-networking-protocols/unicast/rpki/).

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="group" typ="enum">RPKI group of the session.</ArgTableRow>
<ArgTableRow arg="address" typ="address (flags=46i)">Address of the validator.</ArgTableRow>
<ArgTableRow arg="port" typ="num">TCP port of the validator.</ArgTableRow>
<ArgTableRow arg="state" typ="enum (idle | connecting | prepare | loading | sync | error)">
State of the session:
- `idle` - Not connected, for example because another entry of the group is used.
- `connecting` - The router opens the TCP connection.
- `prepare` - The router sent a Reset Query or a Serial Query and waits for the Cache Response.
- `loading` - The router receives data.
- `sync` - The data is complete.
- `error` - The connection failed. A session that has not synchronized yet tries again after a few seconds; after a failed query of a synchronized session, the router connects again after `retry-interval`.
</ArgTableRow>
<ArgTableRow arg="version" typ="num">Negotiated RTR protocol version. RouterOS starts with version 2. When the validator rejects version 2, RouterOS connects again with an earlier version (1 or 0). ASPA data is available only over version 2. The field is shown after the session has synchronized.</ArgTableRow>
<ArgTableRow arg="session" typ="num">Session ID that the validator sent. It is shown after the session has synchronized.</ArgTableRow>
<ArgTableRow arg="serial" typ="num">Serial number of the data the router has. It increases when the validator data changes.</ArgTableRow>
<ArgTableRow arg="expires" typ="time">Time left until the data expires, counted from `expire-interval`. A successful query starts it again.</ArgTableRow>
</ArgTable>
