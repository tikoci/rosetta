# subscriptions

> Saved subscriptions. The router subscribes to every topic of this list each time it connects to the broker. The subscribe command adds an entry and subscribes at once. An entry added here with add reaches the broker...

-----------

## iot/mqtt/subscriptions 
**Package:** iot
**Type:** Directory

Saved subscriptions. The router subscribes to every topic of this list each time it connects to the broker. The [`subscribe`](./docs/cli-reference/iot/mqtt/subscribe/) command adds an entry and subscribes at once. An entry added here with `add` reaches the broker at the next connection. The received messages are in [`recv`](./docs/cli-reference/iot/mqtt/subscriptions/recv/). See [MQTT](./docs/internet-of-things/mqtt/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry.</ArgTableRow>
<ArgTableRow arg="topic" typ="string">Topic of the subscription. The wildcards `+` and `#` are allowed.</ArgTableRow>
<ArgTableRow arg="qos" typ="num">Maximum quality of service the router asks for on this subscription: 0, 1 or 2. Default: 0.</ArgTableRow>
<ArgTableRow arg="on-message" typ="string">Script that runs for every message received on this subscription. Inside it, `$msgData` holds the message and `$msgTopic` the topic it was published to. The variables do not exist in a script started from it with `/system/script/run`, and global variables of other scripts are empty in it. When a message matches several subscriptions, the script of the most specific one runs: the exact topic, then a `+` wildcard, then the `#` wildcard with the most levels. The broker's `parallel-scripts-limit` limits how many scripts run at once.</ArgTableRow>
</ArgTable>
