# GRFICSv3 Blue Team — Wazuh, Suricata & segmentation

**Projet 2A · ENSA Kénitra (Université Ibn Tofail) · Réseaux et Systèmes de Télécommunications · 2026-2027**

Detection and defence of a simulated OT/ICS chemical plant ([GRFICSv3](https://github.com/Fortiphyd/GRFICSv3), Tennessee-Eastman process driven by OpenPLC over Modbus/TCP). We played the **Blue Team**: centralise logs in a SIEM, detect abnormal Modbus traffic, and restrict communications to the flows the baseline justifies, without ever interrupting the process.

| Indicator | Result |
|---|---|
| Validation tests T1–T10 | **10 / 10** passed |
| Suricata alert → Wazuh alert | **1–2 s** (target < 60 s) |
| Custom Suricata Modbus signatures | **7** (target ≥ 5) |
| False positives on normal traffic | **614 → 5** alerts / 10 min (−99.2 %, 0.56 %) |
| Allowed flows between zones | "allow all" → **3 justified flows** |
| Security findings | 7 found, 6 fixed, 1 documented limit |
| Final health check | 50 PASS · 1 WARN · 0 FAIL |

## Deliverables

- [`rapport/Rapport_Projet2A_BlueTeam_GRFICSv3.pdf`](rapport/Rapport_Projet2A_BlueTeam_GRFICSv3.pdf) — full report (40 pages, French). Source: [`rapport/rapport.html`](rapport/rapport.html).
- [`presentation/Soutenance_Projet2A_BlueTeam_GRFICSv3.pptx`](presentation/Soutenance_Projet2A_BlueTeam_GRFICSv3.pptx) (+ [PDF](presentation/Soutenance_Projet2A_BlueTeam_GRFICSv3.pdf)) — 24-slide defence deck, phases A to J.
- [`logs/`](logs) — raw terminal evidence for phases F to I (test password redacted).

## Method — ten phases

| Phase | Topic | Key output |
|---|---|---|
| A | Scoping | Charter, Git repo, workstation |
| B | Deployment & recovery | Working lab, inventory, health check |
| C | Baseline | Normal-traffic profile (HMI → PLC, 1.5 req/s, FC 1/3/4) |
| D | Wazuh SIEM | 3 agents, central `agent.conf`, FIM |
| E | Hardened SSH | Router image, Wazuh rules 100100–100104 |
| F | PCAP analysis | `eth2` capture, false-positive tuning |
| G | Suricata Modbus rules | Signatures G1–G7, Wazuh rules 100201–100210 |
| H | Default-deny firewall | 3-flow matrix, admin bridge and DNS egress closed |
| I | Validation | Test matrix T1–T10 |
| J | Report & defence | This repository |

Principles: **baseline → detection → prevention → validation**; test offline first (`wazuh-logtest`, PCAP replay); never modify GRFICSv3 directly (compose override + mounted volumes); version everything.

## Findings

F-NET-1 (ICS exposed via bridged adapter), F-FW-1/F-FW-2 (allow-all firewall, hard-coded default-allow), F-NET-2 (Docker admin bridge bypassing router and IDS), F-NET-3 (DNS relay to the Internet), F-NET-4 (ARP flux hiding DMZ→ICS traffic from Suricata), F-IDS-1 (no visibility on intra-ICS traffic — documented limit).

## Rebuilding the documents

```bash
npm i puppeteer-core pagedjs pptxgenjs
node presentation/build_deck.js      # -> presentation/*.pptx
# report: open rapport/rapport.html in Chrome, or render with Paged.js (see build notes in the commit)
```

## Team

ALAHIANE Jihad Mohamed · ALMA Omaima · AKKOUH Hazem · GAAMOUSSI Fatimazohra · EL-BAKKOURI Mohamed Amine — supervised by M. Abdessalam AIT MADI.

> All attacks were run inside the isolated lab VM against lab containers and dedicated test accounts. Defensive posture only.
