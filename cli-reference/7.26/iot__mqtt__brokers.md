# brokers

> MQTT brokers (servers) the router connects to as a client. Connect with connect, or let auto-connect keep the connection up. A connected broker cannot be removed: disconnect it first. See MQTT for examples.

-----------

## iot/mqtt/brokers 
**Package:** iot
**Type:** Directory

MQTT brokers (servers) the router connects to as a client. Connect with [`connect`](./docs/cli-reference/iot/mqtt/connect/), or let `auto-connect` keep the connection up. A connected broker cannot be removed: disconnect it first. See [MQTT](./docs/internet-of-things/mqtt/) for examples.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="W" typ="Will message enabled">The broker entry has a last will (`will-topic` and `will-message` are set).</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the broker entry. The `connect`, `disconnect`, `publish`, `subscribe` and `unsubscribe` commands and subscriptions refer to the broker by this name.</ArgTableRow>
<ArgTableRow arg="address" typ="string" mandatory="1">IP address or host name of the broker.</ArgTableRow>
<ArgTableRow arg="port" typ="num">TCP port of the broker, `0..4294967295`. `ssl=yes` does not change it: set the broker's TLS port, usually 8883. Default: 1883.</ArgTableRow>
<ArgTableRow arg="ssl" typ="bool">Connect over TLS. The router checks the broker's certificate and connects only when a trusted CA certificate in `/certificate` signed it. Default: no.</ArgTableRow>
<ArgTableRow arg="client-id" typ="string">MQTT client ID the router connects with. The broker identifies clients by it and closes an existing connection when another client connects with the same ID, so give each router its own ID. When empty, the router connects as `MT`. Default: empty.</ArgTableRow>
<ArgTableRow arg="username" typ="string">User name for the broker, when the broker requires a login. Default: empty.</ArgTableRow>
<ArgTableRow arg="password" typ="string">Password for the broker, when the broker requires a login. A [sensitive parameter](./docs/getting-started/configuration-management/list-of-menus-with-sensitive-parameters/): `export` shows it only with `show-sensitive`. Default: empty.</ArgTableRow>
<ArgTableRow arg="will-topic" typ="string">Topic of the last will (LWT) message. The router sends the will to the broker when it connects. The broker publishes it when the router's connection ends without a `DISCONNECT` packet from the router, not when the router disconnects with `disconnect` or `disconnect-after`. Default: empty.</ArgTableRow>
<ArgTableRow arg="will-message" typ="string">Message of the last will. See `will-topic`. Default: empty.</ArgTableRow>
<ArgTableRow arg="will-qos" typ="num">Quality of service of the last will message. Default: 0.</ArgTableRow>
<ArgTableRow arg="will-retain" typ="bool">Ask the broker to keep the last will as the retained message of `will-topic`, so clients that subscribe later receive it too. Default: no.</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (none)">Client certificate with its private key, from `/certificate`, that the router presents when the broker requires one over TLS (`ssl=yes`). `none` sends no client certificate. Default: none.</ArgTableRow>
<ArgTableRow arg="auto-connect" typ="bool">Connect to the broker again when the connection is lost, for example when the broker restarts, and keep trying until it answers. A broker disconnected with `disconnect` stays disconnected. Default: no.</ArgTableRow>
<ArgTableRow arg="keep-alive" typ="num">MQTT keep-alive interval in seconds, `30..64800`. The router sends a `PINGREQ` packet to the broker at this interval, so the broker knows the client is alive. Set it according to the broker's settings. Default: 60.</ArgTableRow>
<ArgTableRow arg="parallel-scripts-limit" typ="num">How many `on-message` scripts of this broker's subscriptions can run at the same time, `3..1000`. When the limit is reached, a new message does not start its script: it is still added to the received list, and the log shows `Too many broker scripts already running`. A low limit can reduce CPU load when many messages arrive. Default: 3.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="connected" typ="bool">Whether the router has an open connection to the broker.</ArgTableRow>
</ArgTable>
