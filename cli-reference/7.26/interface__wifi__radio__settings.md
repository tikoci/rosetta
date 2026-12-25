# settings

> Settings shared by all radios of the device. See WiFi.

-----------

## interface/wifi/radio/settings 
**Type:** Settings Directory

Settings shared by all radios of the device. See [WiFi](./docs/wireless/wifi/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="external-antenna" typ="bool" unset="1">Whether the device uses its external antenna connector instead of the internal antenna, on devices with both, such as LtAP ax. Default: no.</ArgTableRow>
<ArgTableRow arg="wifi-band" typ="enum (2.4GHz | 5GHz)" unset="1">
Band of multi-band radios.
- `2.4GHz` (default) - 2.4 GHz band.
- `5GHz` - 5 GHz band.
</ArgTableRow>
<ArgTableRow arg="default-country" typ="enum" unset="1">Regulatory domain for radios whose master interface has no country set.</ArgTableRow>
</ArgTable>
