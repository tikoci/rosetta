# analog

> Analog input pins and their measured voltage. See GPIO.

-----------

## iot/gpio/analog 
**Syscap:** gpio
**Package:** iot
**Type:** Directory

Analog input pins and their measured voltage. See [GPIO](./docs/internet-of-things/gpio/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="offset" typ="num">Value in millivolts that is added to the measured voltage, to compensate for the voltage drop on the wires. Can be negative. Default: 0mV.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the pin.</ArgTableRow>
<ArgTableRow arg="value" typ="num">Measured voltage on the pin plus `offset`, in millivolts.</ArgTableRow>
</ArgTable>
