# publish

> Publish a message to a topic on a broker. See MQTT for examples.

-----------

## iot/mqtt/publish 
**Package:** iot
**Type:** Command

Publish a message to a topic on a broker. See [MQTT](./docs/internet-of-things/mqtt/) for examples.

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry to publish to.</ArgTableRow>
<ArgTableRow arg="topic" typ="string">Topic of the message, up to 16384 characters. The wildcards `+` and `#` are not allowed: the command fails with `Invalid topic`.</ArgTableRow>
<ArgTableRow arg="message" typ="string">The message (payload), up to 32768 characters.</ArgTableRow>
<ArgTableRow arg="qos" typ="num">
MQTT quality of service of the message. A value above 2 fails with `Max QoS is 2`.
- `0` (default) - Received at most once: sent one time, with no confirmation.
- `1` - Received at least once: sent until the broker confirms it with `PUBACK`.
- `2` - Received exactly once: four-packet exchange (`PUBLISH`, `PUBREC`, `PUBREL`, `PUBCOMP`).
</ArgTableRow>
<ArgTableRow arg="retain" typ="bool">Ask the broker to keep the message as the retained message of the topic. The broker sends a retained message to every client that subscribes to the topic later. Default: no.</ArgTableRow>
<ArgTableRow arg="disconnect-after" typ="bool">Disconnect from the broker after the message is sent. Default: no.</ArgTableRow>
<ArgTableRow arg="force" typ="bool">When the router is not connected to the broker, connect first and then publish. The connection stays open afterwards. With `force=no`, the command fails with `Broker not connected`. Default: yes.</ArgTableRow>
</ArgTable>
