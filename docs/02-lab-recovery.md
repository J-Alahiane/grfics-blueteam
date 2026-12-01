# 2. Lab recovery

> **Covers:** phases A and B: the project frame, the deployment, four blocking faults and the health check.  
> **Takeaway:** before any defence, the lab had to be reliable; four faults were fixed and a script made the lab state checkable in 30 seconds.

## Phase A: scoping

The scope was fixed before any test: only the lab containers, a defensive posture, dedicated test accounts, and Modbus test writes that rewrite the value already present so the process is never changed.

The Git repository `grfics-blueteam/` was created with a `.gitignore` that excludes captures and large backups:

```text
grfics-blueteam/
├── docs/        report, baseline, findings
├── wazuh/       agent.conf, local_rules.xml
├── suricata/    custom.rules, threshold.config
├── firewall/    flow matrix
├── router-ssh/  Dockerfile, override, SSH hardening
├── pcaps/       captures (not in Git)
├── backup/      saved volumes and files (not in Git)
└── tests/       health check, test scripts, results
```

The first commit failed because no Git identity was set on the VM; setting `user.name` and `user.email` fixed it. From then on there is one commit per significant step.

![Repository initialisation](images/03-git-repo-init.png)
*Repository initialisation: tree created, `.gitignore`, then the Git identity error on the first commit.*

The workstation is an Ubuntu 22.04 VM with 10 GB of RAM (Wazuh uses 3 to 4 GB), a disk extended from 59 to 98 GB, Docker Compose, Wireshark/tshark, jq and git.

## Phase B: deployment

The lab starts with `docker compose --profile siem up -d`, which launches the six base containers, Wazuh, then Kali and Caldera.

### Four blocking faults

| # | Problem | Cause | Fix |
|---|---|---|---|
| 01 | Disk 99 % full | Docker images and the Wazuh indexer | VMware disk extended, `growpart` + `resize2fs` to 98 GB |
| 02 | Wazuh indexer refused to start | `vm.max_map_count` too low for OpenSearch | Set to 262144 and made persistent in `sysctl.d` |
| 03 | PLC port 502 closed, HMI without data | OpenPLC runtime stopped | PLC restarted, `502 LISTEN` checked, then HMI → PLC `OK` |
| 04 | Docker bridge without an IP after a suspend | NetworkManager took over the Docker interfaces | NetworkManager set to ignore `br-*`, `docker0`, `veth*` |

![Lab recovery](images/04-lab-recovery-healthy.png)
*The 6 containers of the `siem` profile are healthy, `vm.max_map_count` is 262144 and the Wazuh indexer runs its tasks.*

![PLC fixed](images/05-plc-port-502-fixed.png)
*Fault 03 fixed: OpenPLC listens on 502 and 8080 and the HMI reaches the PLC again (OK).*

### Health check

The read-only script `tests/grfics_healthcheck.sh` checks containers, networks, services, Wazuh, Suricata and the firewall. Run before hardening it reported two failures (F-FW-1 and F-NET-2); run at the end it reports none. Final result: **50 PASS, 1 WARN, 0 FAIL** ([page 8](08-tests-and-results.md)).

![Final lab state](images/06-final-lab-state.png)
*Final lab state: 8 active containers, including the hardened router, and the latest repository commits.*
