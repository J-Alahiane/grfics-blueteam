# 9. Findings and limits

> **Covers:** the seven weaknesses found in the lab, deviations from the initial plan, limits and next steps.  
> **Takeaway:** three of the seven findings were network paths nobody had drawn; the real inventory, not the documentation, exposed them.

## Security findings

Four are high severity, two medium and one is an architecture limit. Six are fixed; the last one is documented.

| Finding | Description | Severity | Phase | Status |
|---|---|---|---|---|
| F-NET-1 | macvlan on the VMware adapter in bridged mode: ICS segment exposed to the home network | High | C | Fixed (adapter set to NAT) |
| F-FW-1 | Unconditional `FORWARD ACCEPT` rule | High | H | Fixed (default-deny) |
| F-FW-2 | Hard-coded default-allow of the ICS zone inside the router | High | H | Neutralised (DROP placed before it) |
| F-NET-2 | Admin bridge bypassing router and IDS | High | H | Fixed (ICC disabled) |
| F-NET-3 | DNS relay from OT hosts to the Internet | Medium | H | Fixed (`no-resolv`) |
| F-NET-4 | "ARP flux": DMZ → ICS traffic invisible to Suricata | Medium | I | Fixed (ARP sysctl) |
| F-IDS-1 | Suricata does not see traffic internal to the ICS zone | Info | C | Documented limit |

**F-NET-4, found during the tests.** The router's DMZ and ICS interfaces are two macvlan on the same carrier. The router answered ARP for its DMZ address with its ICS MAC, so DMZ → ICS traffic entered through the wrong interface, invisible to Suricata ("ARP flux"). Fixed with `arp_ignore=1` and `arp_announce=2` on the router.

Three of these findings (F-NET-1, F-NET-2, F-NET-4) share one origin: a network path that existed without appearing on the diagram.

## Deviations from the initial plan

| Plan | Done | Reason |
|---|---|---|
| Built-in rule 5716 for SSH failures | 5760 | Wazuh 4.14 numbering |
| SID 9000001 to 9000006 (6 rules) | SID 1000001 to 1000007 (7 rules) | Added G6 (exception) and G7 (scan) |
| Plan severity scale (critical 13 to 15) | Dashboard scale (critical = 15) | Match what the analyst sees |
| EWS → PLC and EWS → router flows in the matrix | Absent | The EWS is in the ICS zone like the PLC: that traffic is not routed |
| T9: FIM alert; T10: rollback in under 5 min | T9: attack after hardening; T10: bypass | More convincing tests for segmentation |

## Limits

- **Intra-ICS blind spot (F-IDS-1).** Suricata only listens to traffic crossing the router. Flow M2 (PLC ↔ field devices, about 96 req/s, FC16 writes included) escapes it: an attacker already inside the ICS zone, for example on a compromised EWS, could write to the PLC unseen.
- **Detection without IDS blocking.** Suricata rules stay in `alert` mode; blocking is done by the firewall, not by Suricata in IPS mode.
- **No automatic response.** Wazuh Active Response (IP blocking after 100100), optional in the plan, was not enabled.
- **Evidence coverage.** Some plan actions have no screenshot: changing default passwords (router interface, Wazuh, OpenPLC, ScadaLTS), the HMI display after hardening, a triggered FIM alert, and the rollback time measurement.
- **Single-VM lab.** Results hold for this Docker environment; real equipment would bring other constraints (latency, proprietary protocols, maintenance windows). The ARP settings of F-NET-4 are not yet persistent.

## Perspectives

- Add a second sensor (Suricata or Zeek with its Modbus analyser) on the ICS segment to lift F-IDS-1.
- Move rules G1 and G2, which have no known false positive, to `drop` mode (IPS).
- Enable Wazuh Active Response to block the source IP of a brute force automatically.
- Replay adversary-emulation scenarios with Caldera, already present in the lab.
- Formalise the segmentation with the IEC 62443 zones and conduits model.

## Lessons

1. **Measure the normal before blocking anything.** The baseline gave every threshold and every allowed flow.
2. **Test offline.** `wazuh-logtest` and PCAP replay fixed several defects before they reached production.
3. **The real inventory beats the diagram.** Three of the seven findings were paths nobody had drawn.
