# process

> Routing processes: one entry for each process, with the routing tasks it runs, its memory use and its CPU time. BGP sessions appear as bgp-IP- (input) and bgp-output- (output) tasks, in bgp-remote- processes or,...

-----------

## routing/stats/process 
**Type:** Directory

Routing processes: one entry for each process, with the routing tasks it runs, its memory use and its CPU time. BGP sessions appear as `bgp-IP-<address>` (input) and `bgp-output-<address>` (output) tasks, in `bgp-remote-<n>` processes or, depending on the BGP affinity settings, in the main process. The full list has many columns: on a narrow terminal, `print` shows only the first ones, and `print detail` shows all of them. See [Routing Protocol Multi-core Support](./docs/user-guides/routing-and-networking-protocols/routing-protocol-multi-core-support/) for the list of tasks and a sample output.

<ArgTable c1="Flag" c2="Name" c3="Description">
<ArgTableRow arg="A" typ="abandoned">abandoned</ArgTableRow>
</ArgTable>

<ArgTable c1="Read-only Argument" c2="Type" c3="Description">
<ArgTableRow arg="tasks" typ="multi { task: string
 }">Routing tasks that run in the process, for example `fib`, `ospf` or `bgp-IP-192.0.2.1`.</ArgTableRow>
<ArgTableRow arg="private-mem-blocks" typ="num">Private memory, which only the task that allocated it can use.</ArgTableRow>
<ArgTableRow arg="shared-mem-blocks" typ="num">Shared memory of the process, which all routing tasks can use.</ArgTableRow>
<ArgTableRow arg="pss" typ="num"></ArgTableRow>
<ArgTableRow arg="rss" typ="num"></ArgTableRow>
<ArgTableRow arg="vms" typ="num"></ArgTableRow>
<ArgTableRow arg="retired" typ="num"></ArgTableRow>
<ArgTableRow arg="id" typ="enum ()">Name of the process: `main`, `fib`, `policy`, `static`, `bfd`, `ospf`, `pim`, `mpls`, `rip`, `bgp`, `fantasy`, `bgp-remote-<n>` for BGP session processes, or a number. [`/routing/bgp/session`](./docs/cli-reference/routing/bgp/session/) shows the process of each session as a number in `input.procid` and `output.procid` (1 is the main process).</ArgTableRow>
<ArgTableRow arg="pid" typ="num">Operating system process ID.</ArgTableRow>
<ArgTableRow arg="rpid" typ="num"></ArgTableRow>
<ArgTableRow arg="task-count" typ="num"></ArgTableRow>
<ArgTableRow arg="process-time" typ="time"></ArgTableRow>
<ArgTableRow arg="kernel-time" typ="time"></ArgTableRow>
<ArgTableRow arg="in-rpc-queue" typ="num"></ArgTableRow>
<ArgTableRow arg="out-rpc-queue" typ="num"></ArgTableRow>
<ArgTableRow arg="cur-busy" typ="time"></ArgTableRow>
<ArgTableRow arg="max-busy" typ="time"></ArgTableRow>
<ArgTableRow arg="cur-calc" typ="time"></ArgTableRow>
<ArgTableRow arg="max-calc" typ="time"></ArgTableRow>
</ArgTable>
