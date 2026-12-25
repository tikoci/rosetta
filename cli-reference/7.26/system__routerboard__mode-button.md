# mode-button

> Runs a script when the Mode button is pressed. On a device without a Mode button, print shows no settings. See Mode and reset buttons.

-----------

## system/routerboard/mode-button 
**Conditions:** !i386
**Type:** Settings Directory

Runs a script when the Mode button is pressed. On a device without a Mode button, `print` shows no settings. See [Mode and reset buttons](./docs/hardware/routerboard.md#mode-and-reset-buttons).

<ArgTable c1="Argument" c2="Type" c3="Description">
<ArgTableRow arg="enabled" typ="bool">Enables or disables the button. Default: `no`.</ArgTableRow>
<ArgTableRow arg="hold-time" typ="composite { min: time [0 .. 60]
, max: time [0 .. 60]
 }">Triggers the button action only when the button is held for a duration within the specified range, for example `3..5`. Range: `0s..1m`. Default: `0s..1m`.</ArgTableRow>
<ArgTableRow arg="on-event" typ="alt { script: string
 }">The name of the script to run when the button is pressed. You must create and name the script in the [Script](./docs/developer-guides/scripting/) menu.</ArgTableRow>
</ArgTable>
