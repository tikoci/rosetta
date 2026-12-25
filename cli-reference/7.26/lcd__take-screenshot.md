# take-screenshot

> Saves the current LCD picture as a BMP image in the router's file list. Fails with lcd is disabled when the LCD is disabled in /lcd. See LCD touchscreen.

-----------

## lcd/take-screenshot 
**Conditions:** !smips
**Syscap:** lcd
**Type:** Command

Saves the current LCD picture as a BMP image in the router's file list. Fails with `lcd is disabled` when the LCD is disabled in `/lcd`. See [LCD touchscreen](./docs/hardware/lcd-touchscreen/).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="file-name" typ="string">Name of the file to save, exactly as written; no extension is added. An existing file with this name is overwritten. Required.</ArgTableRow>
</ArgTable>
