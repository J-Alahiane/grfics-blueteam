# GRFICSv3 Blue Team: Wazuh, Suricata and Segmentation for an OT/ICS Lab

A Blue Team project on a simulated chemical plant (GRFICSv3, Tennessee-Eastman process driven by an OpenPLC controller over Modbus/TCP). Logs from the plant land in a Wazuh SIEM, custom Suricata rules flag every Modbus behaviour the baseline never showed, and a default-deny firewall leaves only three justified flows between the zones. The process was never interrupted.

![From attack to analyst: attack, block, detect, forward, classify, analyst](docs/diagrams/detection-pipeline.png)

<sub>Icons in the diagrams are from Simple Icons. Logos are trademarks of their owners.</sub>

## How it works

1. **Measure.** A 30-minute baseline shows one legitimate Modbus flow across the boundary: the HMI reading the PLC at 1.5 requests per second, with function codes 1, 3 and 4.
2. **Collect.** Three Wazuh agents (router, HMI, engineering workstation) send logs to one manager. File integrity monitoring watches `/etc/firewall`, `/etc/suricata` and `/etc/ssh`.
3. **Detect.** Suricata on the router interface `eth2` runs seven whitelist-style signatures (G1 to G7). Each one is tied to a Wazuh rule that sets the level and the MITRE ATT&CK for ICS technique.
4. **Restrict.** The firewall goes from one "allow all" rule to three justified flows. The Docker admin bridge and the DNS relay to the Internet, which both bypassed the router, are closed.
5. **Prove.** Ten tests (T1 to T10) show each protection working, including one attack that is blocked, detected and logged at the same time.

## Results at a glance

From the ten tests in [Tests and results](docs/08-tests-and-results.md):

| Area | Test | Result |
|---|---|---|
| Collection | T1 · agents after hardening | 3 of 3 active; the EWS agent crosses the firewall on 1514 |
| SSH detection | T2 · brute force with hydra on a test account | 100100 (level 10), then 100102 (level 15, critical) |
| False positives | T3 · admin login by key | Only the informational 100103 (level 5), no 100101 |
| Unauthorized source | T4 · Modbus read from Kali | G1 → 100201 in 1 s |
| Unauthorized write | T5 · write from the DMZ (value unchanged) | G2 + G4 → critical 100210 (level 15) in 1 s |
| Diagnostic | T6 · function code 8 | G1, G3, G4 and G6 fire |
| Flood | T7 · 200 reads in 0.10 s (1,972 req/s) | G5 → 100205 (level 12) in 2 s |
| Scan | T8 · `nmap -sS --top-ports 100` | 5 × G7 → 100207, under 1 s |
| Defence in depth | T9 · T4 repeated after hardening | Blocked by the firewall, still detected (100201) and logged (2 × 100221) |
| Bypass | T10 · PLC reached through the admin bridge | Closed on both paths |

Other numbers: Suricata false positives on normal traffic dropped from **614 to 5 alerts** in 10 minutes (0.56 %, target under 1 %); the final health check reads **50 PASS, 1 WARN, 0 FAIL**; the project found **7 weaknesses**, 6 fixed and 1 documented limit.

## Architecture

**Network and flow matrix.** Three flows cross the router. Everything else between the DMZ and the ICS zone is dropped and logged.

![Network and flow matrix after phase H](docs/diagrams/network-architecture.png)

Editable SVG sources are in [`docs/diagrams/`](docs/diagrams/).

<details>
<summary>Text version of the diagram (Mermaid)</summary>

```mermaid
flowchart LR
  subgraph DMZ["DMZ · 192.168.90.0/24"]
    H["HMI ScadaLTS<br/>.90.107"]
    W["Wazuh SIEM 4.14.7<br/>.90.20"]
    K["Kali (test)<br/>.90.6"]
  end
  subgraph R["Router / firewall · .90.200 | .95.200"]
    F["iptables · FORWARD DROP"]
    S["Suricata · eth2 · G1 to G7"]
  end
  subgraph ICS["ICS · 192.168.95.0/24"]
    P["PLC OpenPLC<br/>.95.2 : 502"]
    E["EWS + Wazuh agent<br/>.95.5"]
  end
  H -->|"1 · Modbus 502"| F
  F --> P
  E -.->|"2 · 1514/1515"| F
  F -.-> W
  K -.-x|"dropped + logged"| F
```

</details>

## Key capabilities

- Baseline-driven detection: the rules describe the normal (one source, three read codes, 1.5 req/s) and flag any deviation.
- Seven Suricata Modbus signatures (SID 1000001 to 1000007) mapped to Wazuh rules 100201 to 100210 and to MITRE ATT&CK for ICS.
- Critical escalation: a write from an already-flagged unauthorized host becomes a level 15 alert.
- Hardened SSH on the router (keys only, `AllowUsers`, verbose logging) with brute-force and unauthorized-login rules 100100 to 100104.
- Default-deny segmentation: 3 allowed flows, every drop logged and visible in Wazuh (rule 100221).
- Offline-first method: every Wazuh rule goes through `wazuh-logtest`, every Suricata rule is replayed on a PCAP before it is loaded.
- Read-only health check script: 50 PASS, 1 WARN, 0 FAIL at the end of the project.

## Technology

| Component | Version / detail |
|---|---|
| GRFICSv3 | Fortiphyd Logic, Docker Compose, profile `siem` |
| Host | Ubuntu 22.04 VM (VMware, NAT), 10 GB RAM, 98 GB disk |
| Wazuh | 4.14.7: manager, indexer, dashboard, 3 agents |
| Suricata | On the router, interface `eth2`, built-in SCADA rules + custom rules |
| Firewall | iptables, driven by the Fortiphyd router web interface (port 5000) |
| Router image | Debian 12, derived image `grfics-router-ssh:local` |
| Tests | pymodbus, nmap and hydra from the Kali container |
| Analysis | tcpdump, tshark, capinfos, Wireshark, jq |
| Framework | MITRE ATT&CK for ICS |

## Network

| Zone | Subnet | Host | Address | Role |
|---|---|---|---|---|
| DMZ | 192.168.90.0/24 | HMI ScadaLTS | 192.168.90.107 | Supervision, polls the PLC |
| DMZ | | Wazuh SIEM | 192.168.90.20 | Manager, indexer, dashboard (1514, 1515, 5601) |
| DMZ | | Kali | 192.168.90.6 | Test host for the validation attacks |
| DMZ | | Caldera | 192.168.90.250 | Adversary emulation, not used |
| Border | | Router / firewall | .90.200 and .95.200 | Routing, iptables, Suricata, dnsmasq, SSH |
| ICS | 192.168.95.0/24 | PLC OpenPLC | 192.168.95.2 | Process controller (502, 8080) |
| ICS | | Engineering workstation | 192.168.95.5 | Programming, Wazuh agent |
| ICS | | Simulation + 6 field devices | .95.45 and .95.10 to .15 | Physical process |
| All | 172.18.0.0/16 | Docker admin bridge | | Neutralised in phase H (ICC disabled) |

## Screenshots

![Router SSH hardening verified](docs/images/11-ssh-hardening-verified.png)
*Hardening verified. ① `opsadmin` enters with its key. ② `root` is refused because it is not in `AllowUsers`.*

![Suricata replay before and after tuning](docs/images/18-suricata-replay-614-to-5.png)
*Offline replay of normal traffic: 614 alerts before tuning, 5 after, with the content of `threshold.config`.*

![Wazuh threat hunting filtered on level 12 and above](docs/images/26-threat-hunting-level12.png)
*Same view filtered on level 12 or more: the 3 high and critical alerts stand out from the noise.*

![Firewall flow matrix after hardening](docs/images/28-firewall-after-matrix.png)
*Flow matrix after phase H: 3 ACCEPT rules and 1 DROP for the ICS zone.*

## Documentation

| # | Page | What it covers |
|---|---|---|
| 1 | [Architecture](docs/01-architecture.md) | Zones, hosts, flows, the third network found by the inventory, method |
| 2 | [Lab recovery](docs/02-lab-recovery.md) | Phases A and B: scoping, deployment, four blocking faults, health check |
| 3 | [Baseline](docs/03-baseline.md) | Phase C: the normal traffic profile and the first findings |
| 4 | [Wazuh SIEM](docs/04-wazuh-siem.md) | Phase D: agents, central configuration, FIM, severity scale |
| 5 | [SSH hardening](docs/05-ssh-hardening.md) | Phase E: hardened router image, rules 100100 to 100104, three offline fixes |
| 6 | [Suricata Modbus rules](docs/06-suricata-modbus.md) | Phases F and G: capture analysis, tuning, signatures G1 to G7, Wazuh mapping |
| 7 | [Firewall and segmentation](docs/07-firewall-segmentation.md) | Phase H: default-deny matrix, admin bridge, DNS egress |
| 8 | [Tests and results](docs/08-tests-and-results.md) | Phase I: the ten tests with evidence |
| 9 | [Findings and limits](docs/09-findings-and-limits.md) | The 7 findings, plan deviations, limits, perspectives |
| 10 | [Troubleshooting](docs/10-troubleshooting.md) | Faults and wrong turns met during the project, with fixes |

Other folders: [`configs/`](configs/) (configuration extracts) and [`logs/`](logs/) (raw terminal output for phases F to I, test password redacted).

## Authors

ALAHIANE Jihad Mohamed, ALMA Omaima, AKKOUH Hazem, GAAMOUSSI Fatimazohra and EL-BAKKOURI Mohamed Amine, engineering students at ENSA Kénitra (Ibn Tofail University), Networks and Telecommunications Systems. Supervised by M. Abdessalam AIT MADI, academic year 2026-2027.

Built for education in an isolated lab. All attacks ran inside the lab VM against lab containers and dedicated test accounts.
