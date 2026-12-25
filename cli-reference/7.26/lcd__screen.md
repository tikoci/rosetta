# screen

> Slides of the Informative Slideshow and how long each is shown. See LCD touchscreen.

-----------

## lcd/screen 
**Conditions:** !smips
**Syscap:** lcd
**Type:** Directory

Slides of the Informative Slideshow and how long each is shown. See [LCD touchscreen](./docs/hardware/lcd-touchscreen/).

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="*" typ="default">The slide is a built-in entry.</ArgTableRow>
<ArgTableRow arg="X" typ="disabled">The slide is left out of the Informative Slideshow. The last enabled slide cannot be disabled.</ArgTableRow>
</ArgTable>

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="timeout" typ="time">How long the slide is shown in the Informative Slideshow. Range: 1s..1m. Default: 10s.</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string">Name of the slide: Aggregate traffic, Aggregate packets, Resources, System, Health, or Date & time.</ArgTableRow>
</ArgTable>
