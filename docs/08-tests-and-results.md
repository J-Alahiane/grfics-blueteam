# 8. Tests and results

> **Covers:** phase I: the ten validation tests T1 to T10, with the evidence for each.  
> **Takeaway:** every protection was proved by a capture, and T9 shows one attack being blocked, detected and logged at once.

All ten tests passed on 1 December 2026, after the complete hardening. Attacks came from Kali against lab containers, on dedicated test accounts.

| # | Scenario | Expected | Result |
|---|---|---|---|
| T1 | Wazuh agents after hardening | 3/3 active | 3/3 active; the EWS agent crosses rule 1514 |
| T2 | SSH brute force (hydra) on `sshtest` | 100100 then critical 100102 | 100100 (10) then 100102 (15) |
| T3 | Admin login by key (`opsadmin`) | Informational alert only | 100103 (5), no 100101 |
| T4 | Modbus read, unauthorized source | G1 → 100201 | OK in 1 s |
| T5 | Modbus write from the DMZ | Critical escalation | G2 + G4 → 100210 (15) |
| T6 | Diagnostic function FC 8 | G3 | G1 + G3 + G4 + G6 |
| T7 | Request flood | G5 | 100205 (12) |
| T8 | Port scan of the ICS zone | G7 | 5 × 100207 |
| T9 | Same attack as T4, after hardening | Blocked and logged | Connection timed out; 100201 + 2 × 100221 |
| T10 | Bypass through the admin bridge | Closed | PLC unreachable through the bridge and the router |

Live detection details (T4 to T8):

| Test | Action | Suricata | Wazuh (level) | Delay |
|---|---|---|---|---|
| T4 | FC3 read of registers 10 to 13 | G1 | 100201 (10) | 1 s |
| T5 | FC6 write of register 10 with its current value (0 → 0, process unchanged) | G2 + G4 | 100204 (10), 100210 (15) | 1 s |
| T6 | Diagnostic FC 8, sub-function 0 (echo); the PLC answers with an exception | G1, G3, G4, G6 | 100201, 100203 (12), 100204, 100206 (7) | 1 s |
| T7 | 200 FC3 reads in 0.10 s (1,972 req/s) | G5 | 100205 (12) | 2 s |
| T8 | `nmap -sS --top-ports 100` on the PLC | 5 × G7 | 5 × 100207 (10) | under 1 s |

## Evidence

### Collection and SSH (T1 to T3)

![T1](images/32-t1-agents-after-hardening.png)
*T1: 3 agents active after hardening; counters of the FORWARD chain (DROP policy).*

The `sshtest` account gets a temporary random password, placed at the end of a list of 7 common passwords. Hydra finds it; Wazuh raises 100100 (repeated failures) then 100102 (success after brute force, critical). The account is locked again immediately (`passwd -l sshtest`). The password is redacted in the screenshot and in the logs.

![T2](images/33-t2-ssh-bruteforce.png)
*T2: hydra brute force on `sshtest`, alerts 100100 then 100102 (level 15), account locked again.*

![T3](images/34-t3-admin-key-login.png)
*T3: `opsadmin` login with an ed25519 key; only the informational alert 100103 (level 5) appears.*

### Modbus detection (T4 to T8)

![T4](images/20-t4-unauthorized-source.png)
*T4: read from an unauthorized source, detected by G1 and raised as 100201 in 1 s.*

![T5](images/21-t5-write-critical.png)
*T5: write from the DMZ (value unchanged), G2 + G4, then critical escalation 100210.*

![T6](images/22-t6-diagnostic.png)
*T6: diagnostic function FC 8; four rules fire, including the exception returned by the PLC.*

![T7](images/23-t7-flood.png)
*T7: flood of 200 requests in 0.10 s, detected by G5 (100205, level 12).*

![T8](images/24-t8-port-scan.png)
*T8: nmap scan of the PLC, five G7 / 100207 alerts.*

### Defence in depth (T9, T10)

The Modbus read from Kali fails (connection timed out). Suricata still sees the attempt (G1 → 100201) and the firewall logs two drops (100221, "Firewall: blocked Modbus attempt"). **The attack is detected even when it is blocked.**

![T9](images/35-t9-blocked-and-detected.png)
*T9: Modbus attempt blocked by the firewall, detected by Suricata (100201) and logged (100221).*

From Kali, PLC port 502 is closed on its admin-bridge address (172.18.0.7) as well as through the router (192.168.95.2). The last command of the capture, which prints the ICC option, failed on a quoting error; the value `enable_icc=false` is proved by the kernel-level evidence in [page 7](07-firewall-segmentation.md).

![T10](images/36-t10-admin-bridge-closed.png)
*T10: the PLC is no longer reachable from Kali, neither through the admin bridge nor through the router.*

### Final health check

**50 PASS, 1 WARN, 0 FAIL.** The two failures from before hardening (F-FW-1, F-NET-2) are fixed. The single warning concerns the location of `baseline.pcap` ([page 3](03-baseline.md)).

![Health check](images/37-healthcheck-final.png)
*Final health check: 50 PASS, 1 WARN, 0 FAIL.*

Raw terminal output for these runs is in [`logs/`](../logs/).

### Indicators

| Indicator | Value |
|---|---|
| Detection rate | 7 of 7 rules fire on their test scenario (100 %) |
| False positives | 614 → 5 alerts on 10 min of normal traffic (0.56 % of requests) |
| Detection delay | 1 s Suricata → Wazuh for T4, T5, T6; 2 s for T7 |
| Attack surface | From "all flows between zones" to 3 explicit flows; 2 bypass paths closed |
| Readability | Of 14 Modbus alerts in the test series, only 3 reach level 12 or more |
