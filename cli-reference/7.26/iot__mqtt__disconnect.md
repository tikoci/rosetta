# disconnect

> Close the connection to a broker with an MQTT DISCONNECT packet. The broker does not publish the last will. With auto-connect=yes, the router does not reconnect after this command. See MQTT.

-----------

## iot/mqtt/disconnect 
**Package:** iot
**Type:** Command

Close the connection to a broker with an MQTT `DISCONNECT` packet. The broker does not publish the last will. With `auto-connect=yes`, the router does not reconnect after this command. See [MQTT](./docs/internet-of-things/mqtt/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry.</ArgTableRow>
</ArgTable>
