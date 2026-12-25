# recv

> Messages received on the subscriptions. The list keeps about the last 1024 messages: new messages push out the oldest ones. A message is added even when its on-message script does not start.

-----------

## iot/mqtt/subscriptions/recv 
**Package:** iot
**Type:** Directory

Messages received on the subscriptions. The list keeps about the last 1024 messages: new messages push out the oldest ones. A message is added even when its `on-message` script does not start.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Broker the message came from.</ArgTableRow>
<ArgTableRow arg="topic" typ="string">Topic the message was published to.</ArgTableRow>
<ArgTableRow arg="data" typ="string">The message.</ArgTableRow>
<ArgTableRow arg="time" typ="date">When the router received the message.</ArgTableRow>
</ArgTable>
