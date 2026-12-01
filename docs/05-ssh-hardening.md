# 5. SSH hardening

> **Covers:** phase E: the hardened router image, the Wazuh SSH rules and the three defects found offline.  
> **Takeaway:** Wazuh separates the legitimate administrator from a successful brute force, which is rated critical (level 15).

## A hardened router image

No GRFICSv3 container exposed SSH. We built an image derived from the router, `grfics-router-ssh:local`, declared in a `docker-compose.override.yml`, so GRFICSv3 itself stays untouched. Port 22 is published only on `127.0.0.1:2222`, never on the VM network.

```text
# sshd_config.d/10-hardening.conf
PermitRootLogin no            MaxAuthTries 3
PasswordAuthentication no     PubkeyAuthentication yes
AllowUsers opsadmin sshtest   LoginGraceTime 30
LogLevel VERBOSE
```

- **opsadmin:** administrator, ed25519 key only.
- **sshtest:** dedicated detection-test account. A `Match` block (`sshd_match.conf`) lets it use a password; without it a brute force could not be tested. Its password is random and temporary, and the account is locked again after each test.
- **root:** refused, because it is not in `AllowUsers`.
- Logs go through rsyslog to `auth.log`, collected by the router's Wazuh agent.

![Router SSH image built](images/10-router-ssh-image-built.png)
*Image `grfics-router-ssh:local` built; SSH published only on `127.0.0.1:2222`.*

![SSH hardening verified](images/11-ssh-hardening-verified.png)
*Hardening verified: opsadmin enters with its key, root is refused (absent from `AllowUsers`).*

## Wazuh rules

The rules live in `local_rules.xml` (group `local,ssh,ot_security`):

| Rule | Level | Trigger | MITRE ATT&CK |
|---|---|---|---|
| 100100 | 10 | 5 authentication failures from the same source within 2 min | T1110 |
| 100101 | 12 | Successful login from a host outside the whitelist | T1078 |
| 100102 | 15 | Successful login right after a brute force | T1110, T1078 |
| 100103 | 5 | Admin login from the administration VM (172.18.0.1) | none |
| 100104 | 5 | Admin login from the EWS (192.168.95.5) | none |

## Three defects fixed thanks to offline tests

Each rule version was checked with `wazuh-analysisd -t` and then `wazuh-logtest` before loading.

1. **Rule number.** In Wazuh 4.14 an SSH password failure matches built-in rule **5760**, not 5716 as in the plan, so rule 100100 never fired (commit `8f62942`).
2. **False positive.** With `LogLevel VERBOSE`, sshd also writes an `Accepted key ... found at` line. It wrongly triggered 100101 on legitimate opsadmin logins, with an empty user (commit `2f50d2b`).
3. **Severity.** At level 14 a successful brute force showed only as "high" on the dashboard; it was raised to level 15 so it is classified critical (commit `2f51c53`).

![Offline validation](images/12-wazuh-logtest-ssh-rules.png)
*Offline validation with `wazuh-logtest`: 5 failures (5760), unauthorized login (100101), authorized admin (100103).*

## First live tests

Two series of three failures from the VM, then a successful login, produced 100100 then 100102. A login from Kali (192.168.90.6), outside the whitelist, produced level 12 rule 100101. Kali had no SSH client, so `openssh-client` was installed from the official Kali repository. Detection was re-validated in phase I (tests T2 and T3).

![Live brute force](images/13-ssh-bruteforce-alerts.png)
*Real test: failures in `auth.log` produce 100100 (level 10), then the success produces 100102.*

![Dashboard detail](images/14-wazuh-dashboard-ssh-alerts.png)
*Dashboard detail: 100102 (successful brute force) and the 100101 false positive on "Accepted key", fixed afterwards.*

![Kali SSH alert](images/15-kali-ssh-alert-100101.png)
*SSH login from Kali (192.168.90.6): level 12 alert 100101.*
