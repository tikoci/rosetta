# ad-structures

> AD structures: the pieces of payload that an advertiser broadcasts. Create the structures here, then list their names in the ad-structures property of the advertiser. Removing a structure also removes it from the...

-----------

## iot/bluetooth/advertisers/ad-structures 
**Package:** iot
**Type:** Directory

AD structures: the pieces of payload that an [advertiser](./docs/cli-reference/iot/bluetooth/advertisers/) broadcasts. Create the structures here, then list their names in the `ad-structures` property of the advertiser. Removing a structure also removes it from the advertiser. See [Bluetooth](./docs/internet-of-things/bluetooth/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="name" typ="string" mandatory="1">Name of the AD structure. The advertiser refers to the structure by this name.</ArgTableRow>
<ArgTableRow arg="type" typ="enum (short-local-name | complete-local-name | service-data | manufacturer-data) { short-local-name:8, complete-local-name:9, service-data:22, manufacturer-data:255 }" mandatory="1">
Type of the AD structure. It sets the type octet of the structure and the format of `data`.
- `short-local-name` - Shortened Local Name (0x08), `data` is text.
- `complete-local-name` - Complete Local Name (0x09), `data` is text.
- `service-data` - Service Data (0x16), `data` is in hex format.
- `manufacturer-data` - Manufacturer Specific Data (0xFF), `data` is in hex format and starts with the two bytes of the company ID.
</ArgTableRow>
<ArgTableRow arg="data" typ="string" mandatory="1">Content of the AD structure: text for the name types, hexadecimal characters for `service-data` and `manufacturer-data`. Empty text and invalid hexadecimal data are refused.</ArgTableRow>
</ArgTable>
