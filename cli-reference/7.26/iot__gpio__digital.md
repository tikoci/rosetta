# digital

> Digital input and output pins. See GPIO.

-----------

## iot/gpio/digital 
**Syscap:** gpio
**Package:** iot
**Type:** Directory

Digital input and output pins. See [GPIO](./docs/internet-of-things/gpio/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="X" typ="disabled">The pin is disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="direction" typ="enum (input | output)">`input` reads the signal on the pin, `output` drives it. Some pins have a fixed direction: RouterOS refuses the change with `direction cannot be changed for this pin`.</ArgTableRow>
<ArgTableRow arg="output" typ="enum (0 | 1) { 0:0, 1:1 }">Signal that an output pin sends, `0` or `1`.</ArgTableRow>
<ArgTableRow arg="script" typ="alt { script: string
 }">Commands, or the name of a script from `/system/script`, to run when the `input` or `output` value of the pin changes. A script referred to by name needs `dont-require-permissions=yes`.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the pin.</ArgTableRow>
<ArgTableRow arg="input" typ="enum (0 | 1) { 0:0, 1:1 }">Signal that an input pin receives, `0` or `1`.</ArgTableRow>
</ArgTable>
