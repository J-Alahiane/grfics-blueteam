# 4. Wazuh SIEM

> **Covers:** phase D: agents, collected sources, central configuration, file integrity monitoring and the severity scale.  
> **Takeaway:** three agents report to one manager and the "100 % of sources visible" criterion is met.

## Agents and sources

| Agent | Address | System | Sources collected |
|---|---|---|---|
| router | 192.168.90.200 | Debian 12 | `auth.log` (SSH), Suricata alerts, firewall drops, FIM |
| scadalts (HMI) | 192.168.90.107 | Ubuntu 22.04 | System logs of the HMI |
| EWS | 192.168.95.5 | Ubuntu 22.04 | System logs of the engineering workstation |

**Central configuration.** Sources are declared in a shared `agent.conf` pushed by the manager. When a container is re-created, the agent re-enrols and fetches its configuration by itself. That is why agent IDs changed during the project (001 to 003, then 007 to 009) without any loss of collection.

**Engineering choice.** Suricata *alerts* are collected rather than the full `eve.json` stream. `eve.json` holds every normal Modbus transaction (over 1,800 frames in 10 minutes) and would bury the SIEM under noise.

**File integrity monitoring.** `syscheck` watches `/etc/firewall`, `/etc/suricata` and `/etc/ssh` in real time: size, permissions, owner, MD5/SHA1/SHA256 hashes and changed content. Editing the firewall rules or the SSH configuration therefore raises an alert.

![Wazuh overview before our rules](images/07-wazuh-overview-before-rules.png)
*Wazuh overview before our rules: 3 active agents, no high or critical alert in 24 hours.*

![Wazuh agents](images/08-wazuh-agents-active.png)
*The 3 active agents (scadalts, EWS, router), all on version 4.14.7.*

![FIM on the router](images/09-fim-router-ssh.png)
*FIM on the router: `/etc/ssh` monitored in real time, `auth.log` analysed by the logcollector.*

## Severity scale

The levels follow the Wazuh dashboard, not the scale of the initial plan, so that the displayed severity matches what the analyst sees.

| Dashboard class | Wazuh levels | Expected response |
|---|---|---|
| Critical | 15 | Immediate response |
| High | 12 to 14 | Immediate investigation |
| Medium | 7 to 11 | Investigation within the day |
| Low | 0 to 6 | Periodic review |

Before our rules the dashboard showed 0 critical, 0 high, 178 medium and 662 low alerts over 24 hours: background noise, nothing actionable for an OT analyst.
