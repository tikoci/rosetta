# servers

> MQTT servers that the Wiliot gateway can connect to. See Wiliot.

-----------

## iot/wiliot/servers 
**Package:** iot
**Type:** Directory

MQTT servers that the Wiliot gateway can connect to. See [Wiliot](./docs/internet-of-things/wiliot/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the server.</ArgTableRow>
<ArgTableRow arg="address" typ="string" mandatory="1">IP address or domain name of the MQTT server.</ArgTableRow>
<ArgTableRow arg="port" typ="num">TCP port of the MQTT server.</ArgTableRow>
<ArgTableRow arg="ssl" typ="bool">Whether to use SSL for the connection to the server.</ArgTableRow>
<ArgTableRow arg="certificate" typ="enum (none)">Certificate from the certificate store for the SSL connection, if the server requires one.</ArgTableRow>
</ArgTable>
