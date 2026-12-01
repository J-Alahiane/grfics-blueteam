# 1. Architecture

> **Covers:** the zones, hosts, flows, the third network found by the inventory, and the method.  
> **Takeaway:** only the HMI → PLC flow, the agent logs and nothing else cross the boundary; the real inventory showed a network path the plan never drew.

GRFICSv3 simulates a complete plant: a 3D chemical process, an OpenPLC controller, a ScadaLTS HMI, an engineering workstation (EWS) and two offensive hosts, Kali and Caldera. Everything runs as eight containers in one Ubuntu 22.04 VM (VMware, NAT) under Docker Compose. Kali was used to validate the detections; Caldera was not used.

## Zones and hosts

| Zone | Subnet | Host | Address | Role |
|---|---|---|---|---|
| DMZ | 192.168.90.0/24 | HMI ScadaLTS | 192.168.90.107 | Supervision, reads the PLC over Modbus (8080, host port 6081) |
| DMZ | | Wazuh | 192.168.90.20 | Manager, indexer, dashboard (1514, 1515, 5601) |
| DMZ | | Kali | 192.168.90.6 | Offensive test host |
| DMZ | | Caldera | 192.168.90.250 | Adversary emulation, not used |
| Border | | Router / firewall | .90.200 and .95.200 | Routing, iptables, Suricata, dnsmasq, hardened SSH (5000 for the web UI, `127.0.0.1:2222` for SSH) |
| ICS | 192.168.95.0/24 | PLC OpenPLC | 192.168.95.2 | Process controller (502, 8080) |
| ICS | | Engineering workstation | 192.168.95.5 | Programming and administration (6080 noVNC) |
| ICS | | Simulation + field devices | .95.45 and .95.10 to .15 | Physical process and 6 devices |
| All | 172.18.0.0/16 | Docker admin bridge | | Container management (finding F-NET-2) |

## Diagram

**Network and flow matrix after phase H.** Three flows cross the router. Everything else between the zones is dropped and logged.

![Network and flow matrix after phase H](diagrams/network-architecture.png)

**From attack to analyst.** What happens to one malicious Modbus request.

![From attack to analyst](diagrams/detection-pipeline.png)

Editable SVG sources: [`docs/diagrams/`](diagrams/).

## What the inventory revealed

The plan expected two networks. `docker network inspect` showed **three**: the DMZ, the ICS zone and a Docker admin bridge that linked every container to every other one. That third network bypassed the router and Suricata, so Kali could reach the PLC without being seen. It was neutralised in phase H ([Firewall and segmentation](07-firewall-segmentation.md)).

The only legitimate Modbus flow across the boundary is the HMI polling the PLC. The PLC also talks Modbus to its six field devices, but that traffic stays inside the ICS zone and never crosses the router, so Suricata does not see it (limit F-IDS-1).

## Method

The order followed was **baseline → detection → prevention → validation**: measure the normal, learn to detect what deviates, block only afterwards, then prove each protection with a test. Blocking before knowing the normal could cut the HMI polling and blind the plant. Three principles applied everywhere:

- **Test offline before production.** Every Wazuh rule goes through `wazuh-logtest`; every Suricata rule is replayed on a PCAP.
- **Never modify GRFICSv3 directly.** Changes go through a `docker-compose.override.yml`, mounted volumes and a configuration pushed by the Wazuh manager, so they survive container re-creation.
- **Version everything.** Each configuration, rule and result was committed in a Git repository.

## Phases

| Phase | Topic | Key output |
|---|---|---|
| A | Scoping | Charter, Git repo, workstation |
| B | Deployment and recovery | Working lab, inventory, health check |
| C | Baseline | Normal-traffic profile, first findings |
| D | Wazuh SIEM | 3 active agents, collected sources, FIM |
| E | Hardened SSH | Hardened router image, rules 100100 to 100104 |
| F | PCAP analysis | `eth2` capture, thresholds, false-positive tuning |
| G | Suricata Modbus rules | Signatures G1 to G7, Wazuh rules 100201 to 100210 |
| H | Firewall and segmentation | Default-deny policy, flow matrix |
| I | Validation | Test matrix T1 to T10 |
| J | Report and defence | Report and presentation |

![Process simulation of the protected plant](images/01-process-simulation-3d.png)
*The protected process: 3D Tennessee-Eastman plant (reactor, tanks, valves, sensors) driven by the PLC.*

![ScadaLTS HMI data points](images/02-scadalts-hmi.png)
*The supervision: process data points in the ScadaLTS HMI, read from the PLC over Modbus/TCP.*
