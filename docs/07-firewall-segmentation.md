# 7. Firewall and segmentation

> **Covers:** phase H: the move from "allow all" to a default-deny matrix, the closed admin bridge and the closed DNS egress.  
> **Takeaway:** the attack surface goes from every flow between zones to three explicit flows, and HMI → PLC polling was never interrupted.

## Initial state (F-FW-1)

The firewall interface held a single rule: `0.0.0.0/0 → 0.0.0.0/0, all, ACCEPT`, commented "TEMP – allow all traffic for troubleshooting – DO NOT LEAVE IN PRODUCTION". The kernel's default DROP policy was therefore useless.

![Firewall before](images/27-firewall-before-allow-any.png)
*Before: one single "Allow-Any" rule marked DO NOT LEAVE IN PRODUCTION.*

## Applied flow matrix

Rules were entered in the router interface, applied, then persisted in `/etc/firewall/config.json` (volume `router_config`):

| # | Source | Destination | Port | Action | Justification |
|---|---|---|---|---|---|
| 1 | HMI 192.168.90.107 | PLC 192.168.95.2 | 502/tcp | ACCEPT | Flow M1, the only Modbus flow of the baseline |
| 2 | ICS zone 192.168.95.0/24 | Wazuh 192.168.90.20 | 1514/tcp | ACCEPT | EWS agent logs |
| 3 | ICS zone 192.168.95.0/24 | Wazuh 192.168.90.20 | 1515/tcp | ACCEPT | Agent enrolment |
| 4 | ICS zone 192.168.95.0/24 | 0.0.0.0/0 | all | DROP + log | Neutralises the hard-coded default-allow (F-FW-2) |
| none | Everything else | none | none | DROP + log | Default policy |

![Firewall after](images/28-firewall-after-matrix.png)
*After: the flow matrix in the firewall interface (3 ACCEPT, 1 DROP for the ICS zone).*

## Kernel-level result

`iptables -S FORWARD` shows `-P FORWARD DROP`, acceptance of established connections, rejection of invalid packets, our three flows, then an explicit `LOGDROP` for the ICS zone. It is placed **before** the `-s 192.168.95.0/24 -j ACCEPT` rule that the router inserts itself (F-FW-2), which becomes unreachable. A final `LOGDROP` closes the chain. Every drop is logged and reaches Wazuh (rule 100221, level 10). The full chain is in [`configs/iptables-forward.txt`](../configs/iptables-forward.txt).

![Kernel proof](images/29-kernel-proof-forward-chain.png)
*Kernel-level proof: FORWARD chain, persistent rules, dnsmasq in no-resolv and the admin bridge with `enable_icc=false`.*

## Admin bridge (F-NET-2)

The Docker network `grficsv3_a-grfics-admin` (172.18.0.0/16) linked every container: Kali could reach the PLC at `172.18.0.7:502` without passing the router, so without being seen by Suricata. The option `com.docker.network.bridge.enable_icc` is now `false`: containers no longer talk to each other on that bridge.

## DNS egress (F-NET-3)

Before the fix, the router's dnsmasq relayed OT host queries to 8.8.8.8 and 8.8.4.4.

![DNS before](images/30-dns-relay-before.png)
*F-NET-3 before: an EWS DNS query is relayed by the router to 8.8.4.4 and 8.8.8.8.*

A first attempt, an `address=/#/` rule added through the router's DNS interface, was not enough: the dnsmasq log still showed the query relayed after the change.

![DNS first attempt](images/31-dns-first-attempt-fails.png)
*First attempt `address=/#/`: dnsmasq still relays the query, hence the image rebuild in no-resolv.*

The fix rebuilds the router image with a `dnsmasq.conf` in `no-resolv` and no `server=` line: OT hosts no longer have a relay to the Internet.

## Process continuity

After applying the rules, the iptables counters show HMI → PLC traffic accepted, and the final health check validates the HMI → PLC link ([page 8](08-tests-and-results.md)).
