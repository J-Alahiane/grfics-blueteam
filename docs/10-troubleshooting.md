# 10. Troubleshooting

> **Covers:** the faults and wrong turns met during the project, with cause and fix.  
> **Takeaway:** most problems came from versions and defaults (Wazuh numbering, OpenSearch memory, VERBOSE logging), not from the design.

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | Disk at 99 % | Docker images and the Wazuh indexer | Extend the VMware disk, `growpart` + `resize2fs` to 98 GB |
| 2 | Wazuh indexer refuses to start | `vm.max_map_count` too low for OpenSearch | Set 262144 and persist it in `sysctl.d` |
| 3 | HMI shows no data | OpenPLC runtime stopped, port 502 closed | Restart the PLC, check `502 LISTEN`, then HMI → PLC |
| 4 | Docker bridge has no IP after a suspend | NetworkManager takes the Docker interfaces | Ignore `br-*`, `docker0`, `veth*` in NetworkManager |
| 5 | First Git commit fails | No Git identity on the VM | Set `user.name` and `user.email` |
| 6 | Rule 100100 never fires | Wazuh 4.14 matches SSH failures with built-in rule 5760, not 5716 | Rebuild on 5760, check with `wazuh-logtest` (commit `8f62942`) |
| 7 | 100101 fires on legitimate admin logins | `LogLevel VERBOSE` writes `Accepted key ... found at` lines with no user | Match only the real login lines (commit `2f50d2b`) |
| 8 | Successful brute force only "high" on the dashboard | The dashboard classes only level 15 as critical | Raise 100102 to level 15 (commit `2f51c53`) |
| 9 | Brute force cannot be tested on the hardened router | `PasswordAuthentication no` | Dedicated `sshtest` account with a `Match` block, random temporary password, locked after each test |
| 10 | Kali cannot run SSH tests | No SSH client in the Kali container | Install `openssh-client` from the official Kali repository |
| 11 | 614 Suricata alerts on normal traffic | Built-in SCADA rules flag the HMI's polling (SID 2250008, 1111012) | `threshold.config` suppressing them only for 192.168.90.107 |
| 12 | 5 alerts remain after tuning | The replay script copies only `custom.rules` | Treat 5 as an upper bound; the file is loaded in production |
| 13 | DNS still relayed after `address=/#/` | The rule added in the router DNS interface does not stop the relay | Rebuild the router image with `no-resolv` and no `server=` line |
| 14 | Kali reaches the PLC without any alert | Docker admin bridge links all containers | `enable_icc=false` on `grficsv3_a-grfics-admin` |
| 15 | DMZ → ICS traffic invisible to Suricata | Two macvlan on one carrier: ARP flux | `arp_ignore=1`, `arp_announce=2` on the router |
| 16 | Final health check warns on the baseline | `baseline.pcap` not at `pcaps/baseline.pcap` | Documented; move the capture to the expected path |
| 17 | `enable_icc` print command fails in T10 | Quoting error in the capture | Value proved by the kernel-level evidence instead |

Terminal output of the runs behind these entries is in [`logs/`](../logs/).
