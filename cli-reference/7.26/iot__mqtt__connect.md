# connect

> Connect to a broker one time. To reconnect after a lost connection, set auto-connect=yes on the broker. After the command, check connected in the broker list: when the broker refuses the login, the log shows...

-----------

## iot/mqtt/connect 
**Package:** iot
**Type:** Command

Connect to a broker one time. To reconnect after a lost connection, set `auto-connect=yes` on the [broker](./docs/cli-reference/iot/mqtt/brokers/). After the command, check `connected` in the broker list: when the broker refuses the login, the log shows `mqtt,warning peer disconnected`. See [MQTT](./docs/internet-of-things/mqtt/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="broker" typ="enum ()">Name of the broker entry.</ArgTableRow>
</ArgTable>
