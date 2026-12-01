# 3. Baseline

> **Covers:** phase C: what normal traffic looks like and the four findings it exposed.  
> **Takeaway:** the baseline supplied every detection threshold and every allowed flow used later.

Normal traffic is simple and very regular: only the HMI speaks Modbus across the boundary, it only reads, at 1.5 requests per second. Any other source, any write and any diagnostic coming from the DMZ is abnormal by definition.

## Traffic profile

30 minutes of operation without restarts were captured on the router and on the field segment, then profiled in Wireshark.

| Flow | Source → destination | Function codes | Rate | Seen by Suricata |
|---|---|---|---|---|
| M1 | HMI 192.168.90.107 → PLC 192.168.95.2 port 502 | 1, 3, 4 (reads) | 1.5 req/s | Yes (crosses the router) |
| M2 | PLC 192.168.95.2 → 6 field devices .95.10 to .15 | 4 (read), 16 (write) | about 96 req/s | No (stays in the ICS zone) |

These values became the detection thresholds of phase G: a whitelist of function codes {1, 3, 4}, one authorized source, and a flood threshold far above 1.5 req/s.

## First findings

The baseline also exposed four security findings (details in [page 9](09-findings-and-limits.md)):

- **F-NET-1:** the lab macvlan networks were attached to the VMware adapter in bridged mode, which exposed the ICS segment to the home network. Fixed immediately by switching the adapter to NAT.
- **F-NET-2:** the Docker admin bridge reached the PLC without passing the router.
- **F-FW-1:** the firewall held a single "allow all" rule.
- **F-NET-3:** OT hosts could resolve Internet names through the router's dnsmasq.

The last three were handled in phase H, once detection was in place.

> **Note.** The baseline profile is committed, but the final health check still warns `baseline.pcap not captured yet`: the capture file is not where the script expects it (`pcaps/baseline.pcap`). This is the one WARN of the final run.
