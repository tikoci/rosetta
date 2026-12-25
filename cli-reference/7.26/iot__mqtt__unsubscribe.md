# unsubscribe

> Unsubscribe from a topic: the router sends an MQTT UNSUBSCRIBE to the broker and removes the entry from /iot/mqtt/subscriptions. See MQTT.

-----------

## iot/mqtt/unsubscribe 
**Package:** iot
**Type:** Command

Unsubscribe from a topic: the router sends an MQTT `UNSUBSCRIBE` to the broker and removes the entry from [`/iot/mqtt/subscriptions`](./docs/cli-reference/iot/mqtt/subscriptions/). See [MQTT](./docs/internet-of-things/mqtt/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry.</ArgTableRow>
<ArgTableRow arg="topic" typ="enum ()">Topic of an existing subscription of this broker. A topic that is not in `/iot/mqtt/subscriptions` fails with `input does not match any value of topic`.</ArgTableRow>
</ArgTable>
