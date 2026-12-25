# script

> RouterOS settings reference for /system/default-configuration/script.

-----------

## system/default-configuration/script 
**Type:** Settings Directory

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="script" typ="string">Default configuration script of the device. RouterOS runs it after an installation and after a configuration reset without `no-defaults=yes` or `run-after-reset`. Lines that start with `#|` summarise what it sets up. The commands under `:if ($action = "apply")` create the configuration, the commands under `:if ($action = "revert")` remove it.</ArgTableRow>
</ArgTable>
