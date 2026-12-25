# subscribe

> Subscribe to a topic on a broker and save the subscription in /iot/mqtt/subscriptions. Over an open connection, the router subscribes at once. The router subscribes to every saved topic each time it connects. See MQTT.

-----------

## iot/mqtt/subscribe 
**Package:** iot
**Type:** Command

Subscribe to a topic on a broker and save the subscription in [`/iot/mqtt/subscriptions`](./docs/cli-reference/iot/mqtt/subscriptions/). Over an open connection, the router subscribes at once. The router subscribes to every saved topic each time it connects. See [MQTT](./docs/internet-of-things/mqtt/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry.</ArgTableRow>
<ArgTableRow arg="topic" typ="string">Topic to subscribe to, up to 16384 characters. The wildcards `+` (one level) and `#` (all remaining levels) are allowed.</ArgTableRow>
<ArgTableRow arg="qos" typ="num">Maximum quality of service the router asks for on this subscription: 0, 1 or 2. Default: 0.</ArgTableRow>
<ArgTableRow arg="force" typ="bool">When the router is not connected to the broker, connect first and then subscribe. With `force=no`, the command fails with `Broker not connected`. Default: yes.</ArgTableRow>
</ArgTable>
