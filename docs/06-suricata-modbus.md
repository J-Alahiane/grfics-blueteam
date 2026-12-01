# 6. Suricata Modbus rules

> **Covers:** phases F and G: the capture analysis, false-positive tuning, signatures G1 to G7 and their Wazuh mapping.  
> **Takeaway:** seven whitelist-style signatures reach Wazuh in 1 to 2 seconds, and a write from an unauthorized host is escalated to critical.

## Phase F: what Suricata sees

Offline replay of normal traffic showed the built-in SCADA rules produced **614 false alerts in 10 minutes**. A targeted tuning brought them to **5**, which is 99.2 % less noise, without hiding any source other than the HMI.

`tcpdump -i eth2` on the router (the interface Suricata listens on) ran for 598 s: 4,349 packets, 7 packets/s on average, 9.9 kbit/s.

| Conversation | Frames | Role |
|---|---|---|
| HMI 192.168.90.107 ↔ PLC 192.168.95.2 | 2,699 | Modbus polling (flow M1) |
| Router 192.168.90.200 ↔ Wazuh 192.168.90.20 | 1,407 | Router Wazuh agent |
| EWS 192.168.95.5 ↔ Wazuh 192.168.90.20 | 123 | EWS Wazuh agent |
| HMI ↔ router | 8 | Service traffic |
| 192.168.131.1 → multicast | 2 | VMware host, documented leftover of F-NET-1 |

![eth2 capture](images/16-eth2-capture-stats.png)
*10-minute capture on `eth2`: statistics, IPv4 conversations and protocol hierarchy (1,800 Modbus frames).*

### Modbus profile

With `tshark` and the filter `modbus && tcp.dstport==502`: 900 requests, all from the HMI to the single PLC (300 × FC1 at address 0, 300 × FC3 at address 10, 300 × FC4 at address 100); 0 writes (FC 5, 6, 15, 16), 0 diagnostics (FC 8), 0 exceptions; 900 / 598 s = **1.50 req/s**, which confirms the phase C baseline. DNS requests seen on the router (Wazuh to `cti.wazuh.com`, the HMI to `javamelody.org`) show the OT hosts' path to the Internet: finding F-NET-3.

![Modbus profile](images/17-modbus-profile.png)
*Modbus profile: 3 × 300 HMI reads, 0 write, diagnostic or exception, 1.50 req/s.*

### False-positive tuning

`tests/replay_suricata.sh` replays the capture in Suricata on the router:

| Replay | Alerts | Detail |
|---|---|---|
| Before (built-in rules only) | 614 | 600 × SID 2250008 "Modbus Data mismatch" + 14 × SID 1111012 "Incorrect Packet Length" |
| After (`custom.rules` + `threshold.config`) | 5 | 5 × SID 1111012, HMI → PLC |

`threshold.config` suppresses these two signatures **only for the HMI address** ([`configs/threshold.config`](../configs/threshold.config)). They stay active for every other source and still fire during the Kali attacks. Residual rate: 5 alerts for 900 normal requests, **0.56 %**, under the 1 % target.

> **Caveat.** The replay script copies only `custom.rules` to the router, so it probably does not apply `threshold.config`. The figure of 5 is therefore an upper bound; in production the file is loaded.

![Replay 614 to 5](images/18-suricata-replay-614-to-5.png)
*Offline replay: 614 alerts before tuning, 5 after; content of `threshold.config`.*

## Phase G: the whitelist approach

Rather than listing known attacks, the rules describe the normal (one source, three read codes, 1.5 req/s) and flag every deviation. Each signature (SID 1000001 to 1000007) is tied to a Wazuh rule that sets the level and the technique.

| Rule | Detects | SID | Wazuh | Level | ICS technique |
|---|---|---|---|---|---|
| G1 | Modbus connection to the PLC from a source other than the HMI | 1000001 | 100201 | 10 | T0886 |
| G2 | Modbus write from the DMZ | 1000002 | 100202 | 12 | T0855 |
| G3 | Diagnostic function (FC 8) | 1000003 | 100203 | 12 | T0814 |
| G4 | Function code outside the whitelist {1, 3, 4} | 1000004 | 100204 | 10 | T0888 |
| G5 | Flood: more than 20 req/s (40 requests in 2 s) | 1000005 | 100205 | 12 | T0814 |
| G6 | PLC exception response | 1000006 | 100206 | 7 | none |
| G7 | Port scan of the ICS zone | 1000007 | 100207 | 10 | T0846 |
| Correlation | Write by a host already flagged as unauthorized | none | 100210 | 15 | Critical |

Signature messages are listed in [`configs/suricata-signature-messages.txt`](../configs/suricata-signature-messages.txt).

### Offline validation

Sample Suricata events passed through `wazuh-logtest` give the expected chain: G1 → 100201 (level 10), then the write that follows → correlation 100210 (level 15).

![Offline Modbus validation](images/19-wazuh-logtest-modbus.png)
*Offline validation: G1 → 100201 (level 10), then write → 100210 (level 15).*

### Live tests from Kali

`tests/run_test.sh` launches the attack from Kali (192.168.90.6), then prints the Suricata (`fast.log`) and Wazuh (`alerts.json`) alerts it produced. Results and evidence are in [Tests and results](08-tests-and-results.md) (T4 to T8).

### Analyst readability

In the dashboard the filter `rule.groups:modbus` groups the 14 alerts of the test series. The filter `rule.level >= 12` keeps only three: the flood, the diagnostic and the critical write. The analyst knows immediately what to investigate first.

![Threat hunting, Modbus](images/25-threat-hunting-modbus.png)
*Wazuh Threat Hunting, filter `rule.groups:modbus`: 14 alerts during the test series.*

![Threat hunting, level 12+](images/26-threat-hunting-level12.png)
*Same view filtered on level 12 or more: the 3 high and critical alerts stand out from the noise.*
