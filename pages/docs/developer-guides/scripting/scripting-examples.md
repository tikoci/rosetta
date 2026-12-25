# Scripting examples

> This page provides scripting examples for MikroTik RouterOS, demonstrating how to create and modify files, append text, check IP changes, strip netmasks, and resolve hostnames using RouterOS scripting commands.

# Scripting examples

## Create a file

Create a file with the text that it must contain, or with empty `contents`:

```ros
/file/add name=myFile.txt contents=""
```

## Append text to a file in a new line

There is no direct way to append text to a file; you can store the old content and append a new line with the additional text:

```ros
:local oldText [/file get myFile.txt contents as-string]
:local addText "test append"
:local newText ($oldText."\n".$addText)
/file set myFile.txt contents=$newText
```

## Check if IP on the interface has changed

Some providers assign dynamic IP addresses. This script compares the new address to the current one.

```ros
:global currentIP;

:local newIP [/ip address get [find interface="ether1"] address];

:if ($newIP != $currentIP) do={
    :put "ip address $currentIP changed to $newIP";
    :set currentIP $newIP;
}
```

## Strip netmask

This script is useful when you need an IP address without a netmask (for example, to use in a firewall), because `/ip address get [id] address` returns both the address and its netmask.

```ros
:global ipaddress 10.1.101.1/24

:for i from=( [:len $ipaddress] - 1) to=0 do={
	:if ( [:pick $ipaddress $i] = "/") do={
		:put [:pick $ipaddress 0 $i]
	}
}
```

A much simpler way is:

```ros
:global ipaddress 10.1.101.1/24
:put [:pick $ipaddress 0 [:find $ipaddress "/"]]
```

## Resolve host name

Many users request the ability to use DNS names instead of IP addresses for RADIUS servers, firewall rules, etc.

Here is an example that resolves the RADIUS server's IP.

Assume the RADIUS server is configured as follows:

```ros
/radius
add address=3.4.5.6 comment=myRad
```

The following script resolves the server's IP address, compares the result with the configured value, and replaces it if they differ:

```ros
/system script add name="resolver" source= {

:local resolvedIP [:resolve "server.example.com"];
:local radiusID [/radius find comment="myRad"];
:local currentIP [/radius get $radiusID address];

:if ($resolvedIP != $currentIP) do={
   /radius set $radiusID address=$resolvedIP;
   /log info "radius ip updated";
}

}
```

Add this script to the scheduler to run every five minutes, for example.

```ros
/system scheduler add name=resolveRadiusIP on-event="resolver" interval=5m
```

## Write simple queue stats in multiple files

Assume queue names use the format `some text.1` so you can search by the number after the dot.

```ros
:local entriesPerFile 10;
:local currentQueue 0;
:local queuesInFile 0;
:local fileContent "";
#determine needed file count
:local numQueues [/queue simple print count-only] ;
:local fileCount ($numQueues / $entriesPerFile);
:if ( ($fileCount * $entriesPerFile) != $numQueues) do={
   :set fileCount ($fileCount + 1);
}

#remove old files
/file remove [find name~"stats"];

:put "fileCount=$fileCount";

:for i from=1 to=$fileCount do={
#create file
   /file/add name="stats$i.txt" contents="";

   :while ($queuesInFile < $entriesPerFile) do={
     :if ($currentQueue < $numQueues) do={
         :set currentQueue ($currentQueue +1);
         :put $currentQueue ;
         /queue simple
         :local internalID [find name~"\\.$currentQueue\$"];
         :put "internalID=$internalID";
         :set fileContent ($fileContent . [get $internalID target] . \
           " " . [get $internalID total-bytes] . "\r\n");
     }
     :set queuesInFile ($queuesInFile +1);

   }
   /file set "stats$i.txt" contents=$fileContent;
   :set fileContent "";
   :set queuesInFile 0;

}

```

## Generate backup and send it by e-mail

This script generates a backup file and sends it to a specified e-mail address. The mail subject contains the router's name, current date, and time.

Note that the SMTP server must be configured before this script can be used. See [/tool e-mail](./docs/system-information-and-utilities/e-mail.md) for configuration options.

```ros
/system backup save name=email_backup
/tool e-mail send file=email_backup.backup to="me@test.com" body="See attached file" \
   subject="$[/system identity get name] $[/system clock get time] $[/system clock get date] Backup"
```

:::warning
The backup file contains sensitive information like passwords. Therefore, the script or scheduler must have a 'sensitive' policy to access generated backup files.
:::

## Use String as a Function

```ros
:global printA [:parse ":local A; :put \$A;" ];
$printA
```

## Check bandwidth and add limitations

This script limits the guest network when the internet connection is busy. It reads the download rate of the interface `ether1`. Above 80 Mbps it enables a queue that limits the network `192.168.89.0/24` to 20 Mbps, and below 10 Mbps it disables the queue again.

Simple queues do not limit FastTracked connections, and the default configuration FastTracks established connections. Do the FastTrack step in [Simple queue](./docs/firewall-and-quality-of-service/queues/simple-queue/#before-you-start-fasttrack) first.

Create the queue in the disabled state. Change the limit and the thresholds of the script to suit the speed of your connection:

```ros
/queue/simple/add name=guest-limit target=192.168.89.0/24 \
    max-limit=20M/20M disabled=yes
```

Save the script and run it every minute:

```ros
/system/script/add name=guest-limit source={
    :local traffic [/interface/monitor-traffic ether1 once as-value]
    :local rate ($traffic->"rx-bits-per-second")
    :if ($rate > 80000000) do={
        /queue/simple/enable guest-limit
    }
    :if ($rate < 10000000) do={
        /queue/simple/disable guest-limit
    }
}
/system/scheduler/add name=guest-limit interval=1m on-event=guest-limit
```

The lower threshold must be below the limit of the queue. Otherwise the queue itself brings the rate under the threshold, and the script disables it while the guests still use the connection.

To check the result, look at the queue. The flag `X` shows that the limit is off:

```ros
/queue/simple/print where name=guest-limit
```

New home routers have the device mode `home`, which blocks the scheduler. To allow it, see [Device mode](./docs/system-information-and-utilities/device-mode/).

## Block access to specific websites

This script is useful when you want to block certain websites without using a web proxy.

This example looks at entries "Rapidshare" and "youtube" in the DNS cache and adds IPs to the address list named "restricted". Before you begin, you must set up a router to catch all DNS requests:

```ros
/ip firewall nat
add action=redirect chain=dstnat comment=DNS dst-port=53 protocol=tcp to-ports=53
add action=redirect chain=dstnat dst-port=53 protocol=udp to-ports=53
```

Then add a firewall rule:

```ros
/ip firewall filter
add chain=forward dst-address-list=restricted action=drop
```

Write a script and schedule it to run every 30 seconds.

Script code:

```ros
:foreach i in=[/ip dns cache find] do={
    :local bNew "true";
    :local cacheName [/ip dns cache all get $i name] ;
#    :put $cacheName;

    :if (([:find $cacheName "rapidshare"] >= 0) || ([:find $cacheName "youtube"] >= 0)) do={

        :local tmpAddress [/ip dns cache get $i address] ;
#	:put $tmpAddress;

# if address list is empty do not check
        :if ( [/ip firewall address-list find list="restricted" ] = "") do={
            :log info ("added entry: $[/ip dns cache get $i name] IP $tmpAddress");
            /ip firewall address-list add address=$tmpAddress list=restricted comment=$cacheName;
        } else={
            :foreach j in=[/ip firewall address-list find list="restricted"] do={
                :if ( [/ip firewall address-list get $j address] = $tmpAddress ) do={
                    :set bNew "false";
                }
            }
            :if ( $bNew = "true" ) do={
                :log info ("added entry: $[/ip dns cache get $i name] IP $tmpAddress");
                /ip firewall address-list add address=$tmpAddress list=restricted comment=$cacheName;
            }
        }
    }
}
```

:::note Alternative approach
Instead of scanning the DNS cache, you can match the hostname directly in the firewall. For HTTPS traffic, use the SNI-based `tls-host` matcher, which requires `protocol=tcp`:

```ros
/ip firewall filter
add chain=forward protocol=tcp tls-host=*.youtube.com action=drop
```

For plaintext HTTP, match the payload with the `content` parameter:

```ros
/ip firewall filter
add chain=forward content=youtube.com action=drop
```

These matchers inspect the traffic itself, so they do not depend on the router resolving the client's DNS queries or on the DNS cache being populated — the DNS-cache method above only catches sites that were recently queried through the router.

`tls-host=*.youtube.com` matches the subdomains, such as `www.youtube.com`; to match `youtube.com` itself, add a second rule with `tls-host=youtube.com`. `tls-host` sees only TLS over TCP: a browser that reaches the site over QUIC (HTTP/3 on UDP port 443) is not matched. Browsers fall back to TCP when UDP port 443 is blocked.
:::

## Parse file to add ppp secrets

This script requires that entries inside the file are in the following format:

username,password,local\_address,remote\_address,profile,service

:::note
The file must use CR/LF line endings (Windows format), because the script searches for the `\r\n` sequence between lines. A file with bare `\n` line endings, such as a file uploaded in Unix format or written by a script with `\n`, does not match.
:::

For example:

```ros
janis,123,1.1.1.1,2.2.2.1,ppp_profile,myService
juris,456,1.1.1.1,2.2.2.2,ppp_profile,myService
aija,678,1.1.1.1,2.2.2.3,ppp_profile,myService
```

```ros
:global content [/file get [/file find name=test.txt] contents] ;
:global contentLen [ :len $content ] ;

:global lineEnd 0;
:global line "";
:global lastEnd 0;

:do {
       :set lineEnd [:find $content "\r\n" $lastEnd ] ;
       :set line [:pick $content $lastEnd $lineEnd] ;
       :set lastEnd ( $lineEnd + 2 ) ;

       :local tmpArray [:toarray $line] ;
	:if ( [:pick $tmpArray 0] != "" ) do={
	:put $tmpArray;
         /ppp secret add name=[:pick $tmpArray 0] password=[:pick $tmpArray 1] \
             local-address=[:pick $tmpArray 2] remote-address=[:pick $tmpArray 3] \
             profile=[:pick $tmpArray 4] service=[:pick $tmpArray 5];
}
} while ($lineEnd < $contentLen)
```

## Detect new log entry

This script checks whether a new log entry has been added to a particular buffer.

In this example, use PPPoE logs:

```ros
/system logging action
add name="pppoe"
/system logging
add action=pppoe topics=pppoe,info,!ppp,!debug
```

The log buffer looks like the following:

```ros
[admin@mainGW] > /log print where buffer=pppoe
13:11:08 pppoe,info PPPoE connection established from 00:0C:42:04:4C:EE
```

The following script detects when a new entry is added.

```ros
:global lastTime;

:global currentBuf [ :toarray [ /log find buffer=pppoe  ] ] ;
:global currentLineCount [ :len $currentBuf ] ;
:global currentTime [ :totime [/log get [ :pick $currentBuf ($currentLineCount -1) ] time   ] ];

:global message "";

:if ( $lastTime = "" ) do={
	:set lastTime $currentTime ;
	:set message [/log get [ :pick $currentBuf ($currentLineCount-1) ] message];

} else={
	:if ( $lastTime < $currentTime ) do={
		:set lastTime $currentTime ;
		:set message [/log get [ :pick $currentBuf ($currentLineCount-1) ] message];
	}
}
```

After detection, the new entry is saved in the `message` variable; you can later parse this variable for details such as a PPPoE client's MAC address.

## Use the ntp.org pool servers

The NTP client accepts host names, so no script is needed to resolve them:

```ros
/system/ntp/client/set enabled=yes \
    servers=0.pool.ntp.org,1.pool.ntp.org
```

See [NTP](./docs/system-information-and-utilities/ntp/).
