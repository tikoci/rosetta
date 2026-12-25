# monitor-data

> Show the last message received on the subscriptions, refreshed when a new message arrives.

-----------

## iot/mqtt/subscriptions/monitor-data 
**Package:** iot
**Type:** Command

Show the last message received on the subscriptions, refreshed when a new message arrives.

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="data" typ="string">The message.</ArgTableRow>
<ArgTableRow arg="time" typ="date">When the router received the message.</ArgTableRow>
<ArgTableRow arg="topic" typ="string">Topic the message was published to.</ArgTableRow>
<ArgTableRow arg="broker" typ="enum ()">Broker the message came from.</ArgTableRow>
</ArgTable>
