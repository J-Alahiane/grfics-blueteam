// Builds the full A-J defence deck in the same design as the Phases A-E deck.
// Usage: node build_deck.js  (needs pptxgenjs; run from a folder where it is installed)
const pptxgen = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

const FIG = path.join(__dirname, '..', 'rapport', 'assets', 'figures');
const ASSET = path.join(__dirname, '..', 'rapport', 'assets');
const C = { bg: '071433', card: '132B5E', deep: '0A1A40', blue: '3FA9F5', royal: '1E4FD8', orange: 'F5A623',
  red: 'E5484D', green: '2EC27E', ice: 'CADCFC', muted: '8FA6D6', white: 'FFFFFF', line: '3A5A9A' };
const HEAD = 'Bahnschrift', BODY = 'Segoe UI', MONO = 'Consolas';

const pptx = new pptxgen();
pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 in
pptx.title = 'Blue Team GRFICSv3 — Soutenance';
pptx.author = 'ALAHIANE, ALMA, AKKOUH, GAAMOUSSI, EL-BAKKOURI';

const png = (f) => { const b = fs.readFileSync(f); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; };
let n = 0;

function base(kicker, title, glyph) {
  const s = pptx.addSlide(); n++;
  s.background = { color: C.bg };
  if (glyph) s.addText(glyph, { x: 8.2, y: -0.1, w: 1.8, h: 1.6, fontFace: HEAD, fontSize: 110, bold: true, color: '0C1C45', align: 'right', valign: 'top', margin: 0 });
  s.addText(kicker.toUpperCase(), { x: 0.45, y: 0.3, w: 7, h: 0.25, fontFace: HEAD, fontSize: 10, bold: true, color: C.blue, charSpacing: 4, margin: 0 });
  s.addText(title, { x: 0.45, y: 0.55, w: 8.6, h: 0.6, fontFace: HEAD, fontSize: 25, bold: true, color: C.white, margin: 0, valign: 'middle' });
  s.addText('Projet 2A  ·  Blue Team sous GRFICSv3  ·  ENSA Kénitra', { x: 0.45, y: 5.28, w: 5, h: 0.22, fontFace: BODY, fontSize: 8, color: C.ice, margin: 0 });
  s.addText(String(n), { x: 8.25, y: 5.28, w: 0.4, h: 0.22, fontFace: BODY, fontSize: 8, color: C.ice, align: 'right', margin: 0 });
  const lw = 0.88, lh = lw * (594 / 1600);
  s.addImage({ path: path.join(ASSET, 'ensak-white.png'), x: 8.72, y: 5.2, w: lw, h: lh });
  return s;
}
const card = (s, x, y, w, h, fill = C.card) => s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, fill: { color: fill }, line: { color: fill }, rectRadius: 0.08 });
function shot(s, file, x, y, maxW, maxH, caption) {
  const d = png(path.join(FIG, file)); const r = Math.min(maxW / d.w, maxH / d.h);
  const w = d.w * r, h = d.h * r, ox = x + (maxW - w) / 2;
  s.addImage({ path: path.join(FIG, file), x: ox, y, w, h, line: { color: C.blue, width: 1 } });
  if (caption) s.addText(caption, { x, y: y + h + 0.05, w: maxW, h: 0.3, fontFace: BODY, italic: true, fontSize: 9, color: C.muted, align: 'center', margin: 0 });
}
function para(s, runs, x, y, w, h, size = 12, opts = {}) {
  s.addText(runs, { x, y, w, h, fontFace: BODY, fontSize: size, color: C.white, valign: 'top', margin: 0, paraSpaceAfter: 5, ...opts });
}
const B = (t, color) => ({ text: t, options: { bold: true, color: color || C.white } });
const T = (t, o = {}) => ({ text: t, options: o });
function table(s, head, rows, x, y, w, colW, size = 9.5) {
  const hd = head.map((t) => ({ text: t, options: { bold: true, color: C.blue, fontFace: HEAD, fontSize: size, border: [{ type: 'none' }, { type: 'none' }, { pt: 1.5, color: C.blue }, { type: 'none' }] } }));
  const body = rows.map((r) => r.map((t) => {
    const o = typeof t === 'object' && t.text !== undefined ? t : { text: String(t) };
    return { text: o.text, options: { color: C.white, fontFace: BODY, fontSize: size, border: [{ type: 'none' }, { type: 'none' }, { pt: 0.5, color: C.line }, { type: 'none' }], ...(o.options || {}) } };
  }));
  s.addTable([hd, ...body], { x, y, w, colW, margin: [0.04, 0.06, 0.04, 0.06] });
}

/* 1 — Cover */
{
  const s = pptx.addSlide(); n++;
  s.background = { color: 'FFFFFF' };
  s.addImage({ path: path.join(ASSET, 'terminal-texture.png'), x: 6.9, y: 0, w: 3.1, h: 5.625, sizing: { type: 'cover', w: 3.1, h: 5.625 } });
  s.addShape(pptx.ShapeType.rect, { x: 6.9, y: 0, w: 3.1, h: 5.625, fill: { color: C.bg, transparency: 35 }, line: { color: C.bg, transparency: 100 } });
  s.addImage({ path: path.join(ASSET, 'ensak-blue.png'), x: 0.5, y: 0.35, w: 2.6, h: 2.6 * (594 / 1600) });
  s.addText('PROJET 2A  ·  BLUE TEAM SOUS GRFICSv3', { x: 0.5, y: 1.78, w: 6, h: 0.25, fontFace: HEAD, fontSize: 11, bold: true, color: C.royal, charSpacing: 3, margin: 0 });
  s.addText("Détection et défense d'un laboratoire OT/ICS", { x: 0.5, y: 2.05, w: 6.2, h: 1.1, fontFace: HEAD, fontSize: 31, bold: true, color: '0B1F4B', margin: 0, valign: 'top' });
  s.addText('Soutenance finale  —  Phases A à J', { x: 0.5, y: 3.2, w: 6, h: 0.3, fontFace: BODY, italic: true, fontSize: 14, color: '4A5F8C', margin: 0 });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.5, y: 3.7, w: 6.1, h: 1.5, fill: { color: 'EEF3FC' }, line: { color: 'C9D6F2', width: 0.75 }, rectRadius: 0.08 });
  s.addText('RÉALISÉ PAR', { x: 0.7, y: 3.8, w: 2.6, h: 0.2, fontFace: HEAD, fontSize: 8.5, bold: true, color: C.royal, charSpacing: 3, margin: 0 });
  s.addText('ALAHIANE Jihad Mohamed\nALMA Omaima\nAKKOUH Hazem\nGAAMOUSSI Fatimazohra\nEL-BAKKOURI Mohamed Amine', { x: 0.7, y: 4.02, w: 2.8, h: 1.1, fontFace: BODY, fontSize: 10.5, color: '0B1F4B', margin: 0, valign: 'top' });
  s.addText('SUPERVISÉ PAR', { x: 3.7, y: 3.8, w: 2.6, h: 0.2, fontFace: HEAD, fontSize: 8.5, bold: true, color: C.royal, charSpacing: 3, margin: 0 });
  s.addText('M. Abdessalam AIT MADI', { x: 3.7, y: 4.02, w: 2.8, h: 0.25, fontFace: BODY, bold: true, fontSize: 12, color: '0B1F4B', margin: 0 });
  s.addText('ANNÉE UNIVERSITAIRE', { x: 3.7, y: 4.5, w: 2.6, h: 0.2, fontFace: HEAD, fontSize: 8.5, bold: true, color: C.royal, charSpacing: 3, margin: 0 });
  s.addText('2026-2027', { x: 3.7, y: 4.72, w: 2.8, h: 0.25, fontFace: BODY, bold: true, fontSize: 12, color: '0B1F4B', margin: 0 });
}

/* 2 — Contexte */
{
  const s = base('Contexte', 'Contexte et objectifs');
  para(s, [T("En OT, la disponibilité du procédé passe avant tout : chaque mesure de sécurité doit laisser l'usine tourner.", { italic: true, color: C.ice })], 0.45, 1.3, 9.1, 0.4, 13);
  [['01', 'Centraliser', 'Wazuh SIEM', "Collecter en un point les journaux du routeur, de la HMI, de l'EWS, du pare-feu et les alertes de l'IDS."],
   ['02', 'Détecter', 'Suricata IDS', 'Repérer en temps réel le trafic Modbus suspect vers le PLC : source inconnue, écriture, diagnostic, flood.'],
   ['03', 'Restreindre', 'Pare-feu et segmentation', "N'autoriser que les flux strictement nécessaires entre la zone de supervision et la zone procédé."]].forEach((c, i) => {
    const x = 0.45 + i * 3.08; card(s, x, 1.85, 2.95, 2.75);
    s.addText(c[0], { x: x + 0.22, y: 2.0, w: 1, h: 0.55, fontFace: HEAD, fontSize: 28, bold: true, color: C.blue, margin: 0 });
    s.addText(c[1], { x: x + 0.22, y: 2.65, w: 2.5, h: 0.35, fontFace: HEAD, fontSize: 18, bold: true, color: C.white, margin: 0 });
    s.addText(c[2], { x: x + 0.22, y: 3.02, w: 2.5, h: 0.25, fontFace: BODY, fontSize: 11, bold: true, color: C.blue, margin: 0 });
    s.addText(c[3], { x: x + 0.22, y: 3.35, w: 2.55, h: 1.1, fontFace: BODY, fontSize: 11, color: C.ice, margin: 0, valign: 'top' });
  });
  para(s, [B('Posture strictement défensive : ', C.orange), T('tests inoffensifs, rejeu hors ligne, comptes de test dédiés, aucun système hors du lab.')], 0.45, 4.78, 9.1, 0.3, 11.5);
}

/* 3 — Méthode */
{
  const s = base('Méthode', 'Une démarche en 10 phases');
  const ph = [['A', 'Cadrage'], ['B', 'Déploiement'], ['C', 'Baseline'], ['D', 'Wazuh'], ['E', 'SSH'], ['F', 'PCAP'], ['G', 'Suricata'], ['H', 'Pare-feu'], ['I', 'Validation'], ['J', 'Rapport']];
  ph.forEach((p, i) => {
    const x = 0.55 + i * 0.9;
    if (i) s.addShape(pptx.ShapeType.line, { x: x - 0.28, y: 2.35, w: 0.2, h: 0, line: { color: C.ice, width: 1, dashType: 'dash' } });
    s.addShape(pptx.ShapeType.ellipse, { x, y: 1.95, w: 0.72, h: 0.72, fill: { color: C.blue }, line: { color: C.blue } });
    s.addText(p[0], { x, y: 1.95, w: 0.72, h: 0.72, fontFace: HEAD, fontSize: 20, bold: true, color: C.bg, align: 'center', valign: 'middle', margin: 0 });
    s.addText(p[1], { x: x - 0.1, y: 2.75, w: 0.92, h: 0.25, fontFace: BODY, fontSize: 9.5, bold: true, color: C.white, align: 'center', margin: 0 });
  });
  card(s, 0.5, 3.55, 4.4, 1.3); card(s, 5.1, 3.55, 4.4, 1.3);
  para(s, [B('Principe : ', C.blue), T('baseline → détection → prévention → validation. Mesurer le normal avant de bloquer.')], 0.7, 3.7, 4.0, 1.0, 12);
  para(s, [B('Résultat : ', C.green), T('10 phases livrées, 10 tests sur 10 réussis, procédé jamais interrompu.')], 5.3, 3.7, 4.0, 1.0, 12);
}

/* 4 — Architecture */
{
  const s = base('Phase B', 'Architecture réelle du laboratoire', 'B');
  const zone = (x, w, col, title, sub, nodes) => {
    s.addShape(pptx.ShapeType.roundRect, { x, y: 1.3, w, h: 2.95, fill: { color: C.card }, line: { color: col, width: 1.25, dashType: 'dash' }, rectRadius: 0.08 });
    s.addText(title, { x: x + 0.15, y: 1.37, w: w - 0.3, h: 0.28, fontFace: HEAD, fontSize: 13, bold: true, color: col, margin: 0 });
    s.addText(sub, { x: x + 0.15, y: 1.65, w: w - 0.3, h: 0.2, fontFace: MONO, fontSize: 9, color: C.ice, margin: 0 });
    nodes.forEach((nd, i) => {
      const y = 1.95 + i * 0.57; s.addShape(pptx.ShapeType.roundRect, { x: x + 0.15, y, w: w - 0.3, h: 0.5, fill: { color: C.deep }, line: { color: C.line, width: 0.75 }, rectRadius: 0.05 });
      s.addText([T(nd[0] + '\n', { bold: true, fontFace: HEAD, fontSize: 10.5, color: nd[2] || C.white }), T(nd[1], { fontFace: MONO, fontSize: 8, color: C.muted })], { x: x + 0.15, y, w: w - 0.3, h: 0.5, align: 'center', valign: 'middle', margin: 0 });
    });
  };
  zone(0.45, 3.5, C.blue, 'DMZ / Supervision', '192.168.90.0/24', [['HMI ScadaLTS', '.90.107 · polling 1,5 req/s'], ['Wazuh SIEM', '.90.20 · 3 agents, FIM'], ['Kali (test)', '.90.6 · tests offensifs', C.red], ['Caldera', '.90.250 · non utilisé', C.red]]);
  zone(6.05, 3.5, C.orange, 'ICS / Procédé', '192.168.95.0/24', [['PLC OpenPLC', '.95.2 · Modbus 502'], ['Poste ingénieur (EWS)', '.95.5 · agent Wazuh'], ['Simulation', '.95.45 · procédé 3D'], ['6 équipements terrain', '.95.10 à .15 · hors IDS']]);
  s.addShape(pptx.ShapeType.roundRect, { x: 4.2, y: 1.95, w: 1.6, h: 1.5, fill: { color: C.blue }, line: { color: C.blue }, rectRadius: 0.08 });
  s.addText([T('Routeur / pare-feu\n', { bold: true, fontFace: HEAD, fontSize: 11, color: C.bg }), T('.90.200 | .95.200\niptables · Suricata\ndnsmasq · SSH', { fontFace: MONO, fontSize: 8, color: C.bg })], { x: 4.2, y: 1.95, w: 1.6, h: 1.5, align: 'center', valign: 'middle', margin: 0 });
  s.addText('HMI → PLC 502 ⟶', { x: 4.0, y: 1.62, w: 2.0, h: 0.25, fontFace: HEAD, fontSize: 9.5, bold: true, color: C.blue, align: 'center', margin: 0 });
  s.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 4.4, w: 9.1, h: 0.6, fill: { color: C.card }, line: { color: C.red, width: 1.25, dashType: 'dash' }, rectRadius: 0.06 });
  para(s, [B("Pont d'administration Docker 172.18.0.0/16 "), T('reliait TOUS les conteneurs, Kali compris, sans passer par le routeur (F-NET-2)', { color: C.orange })], 0.65, 4.4, 8.7, 0.6, 11, { valign: 'middle' });
}

/* 5 — Phase B pannes */
{
  const s = base('Phase B', 'Remise en état du lab', 'B');
  [['01', 'Disque saturé à 99 %', 'Disque VMware étendu, growpart + resize2fs : 98 Go'], ['02', 'Indexeur Wazuh refusé', 'vm.max_map_count porté à 262144, persistant'], ['03', 'Runtime OpenPLC planté', 'Redémarrage du PLC : HMI → PLC de nouveau OK'], ['04', 'Pont Docker sans IP', 'NetworkManager ignore br-*, docker0, veth*']].forEach((p, i) => {
    const y = 1.3 + i * 0.82; card(s, 0.45, y, 4.7, 0.72);
    s.addText(p[0], { x: 0.6, y, w: 0.6, h: 0.72, fontFace: HEAD, fontSize: 20, bold: true, color: C.blue, valign: 'middle', margin: 0 });
    s.addText([T(p[1] + '\n', { bold: true, fontFace: HEAD, fontSize: 12.5 }), T(p[2], { fontSize: 10, color: C.ice })], { x: 1.25, y, w: 3.85, h: 0.72, fontFace: BODY, color: C.white, valign: 'middle', margin: 0 });
  });
  para(s, [B('Health check scripté : '), B('50 PASS · 1 WARN · 0 FAIL', C.green), T(' en fin de projet')], 0.45, 4.7, 4.7, 0.4, 11);
  shot(s, 'fig05.png', 5.4, 1.3, 4.15, 1.55, 'Les conteneurs du profil siem : healthy');
  shot(s, 'fig06.png', 5.4, 3.2, 4.15, 1.5, 'PLC : ports 502 et 8080 en écoute, HMI → PLC OK');
}

/* 6 — Baseline */
{
  const s = base('Phase C', 'Baseline : le trafic normal', 'C');
  card(s, 0.45, 1.3, 2.85, 1.35); card(s, 3.45, 1.3, 2.85, 1.35);
  s.addText('1,5', { x: 0.65, y: 1.35, w: 2.4, h: 0.75, fontFace: HEAD, fontSize: 44, bold: true, color: C.blue, margin: 0 });
  s.addText('requête / s : seule la HMI parle Modbus à travers la frontière, en lecture seule', { x: 0.65, y: 2.1, w: 2.5, h: 0.5, fontFace: BODY, fontSize: 10, color: C.white, margin: 0, valign: 'top' });
  s.addText('{1, 3, 4}', { x: 3.65, y: 1.35, w: 2.5, h: 0.75, fontFace: HEAD, fontSize: 36, bold: true, color: C.green, margin: 0 });
  s.addText('codes fonction légitimes : devenus la liste blanche des règles de la phase G', { x: 3.65, y: 2.1, w: 2.5, h: 0.5, fontFace: BODY, fontSize: 10, color: C.white, margin: 0, valign: 'top' });
  table(s, ['Flux', 'Source → destination', 'Débit', 'Vu par Suricata'], [['M1', 'HMI .90.107 → PLC .95.2:502', '1,5 req/s', { text: 'Oui', options: { color: C.green, bold: true } }], ['M2', 'PLC → 6 équipements terrain', '≈ 96 req/s', { text: 'Non (intra-ICS)', options: { color: C.orange, bold: true } }]], 0.45, 2.95, 5.85, [0.55, 2.7, 1.0, 1.6], 10);
  card(s, 6.5, 1.3, 3.05, 3.55);
  s.addText('4 constats dès la baseline', { x: 6.68, y: 1.4, w: 2.8, h: 0.3, fontFace: HEAD, fontSize: 13, bold: true, color: C.blue, margin: 0 });
  para(s, [B('F-NET-1 ', C.orange), T('segment ICS exposé au réseau domestique : corrigé (NAT)\n'), B('F-NET-2 ', C.orange), T("pont d'administration contournant le routeur\n"), B('F-FW-1 ', C.orange), T('pare-feu « tout autoriser »\n'), B('F-NET-3 ', C.orange), T('relais DNS vers Internet')], 6.68, 1.8, 2.75, 2.9, 10.5);
  para(s, [T('Les trois derniers sont traités en phase H, une fois la détection en place.', { italic: true, color: C.ice })], 0.45, 4.3, 5.85, 0.5, 11);
}

/* 7 — Wazuh */
{
  const s = base('Phase D', 'Intégration Wazuh SIEM', 'D');
  card(s, 0.45, 1.3, 2.2, 1.35); card(s, 2.8, 1.3, 2.2, 1.35);
  s.addText('3/3', { x: 0.65, y: 1.35, w: 1.9, h: 0.8, fontFace: HEAD, fontSize: 42, bold: true, color: C.green, margin: 0 });
  s.addText('agents actifs : router, HMI, EWS', { x: 0.65, y: 2.15, w: 1.9, h: 0.45, fontFace: BODY, fontSize: 10.5, margin: 0, color: C.white, valign: 'top' });
  s.addText('3', { x: 3.0, y: 1.35, w: 1.9, h: 0.8, fontFace: HEAD, fontSize: 42, bold: true, color: C.blue, margin: 0 });
  s.addText('répertoires surveillés en temps réel (FIM)', { x: 3.0, y: 2.15, w: 1.9, h: 0.45, fontFace: BODY, fontSize: 10.5, margin: 0, color: C.white, valign: 'top' });
  para(s, [B('Routeur : '), T('alertes Suricata, rejets pare-feu, auth.log\n'), B('HMI / EWS : '), T('journaux système\n'), B('FIM : '), T('/etc/firewall, /etc/suricata, /etc/ssh\n'), B('agent.conf central '), T('sur le manager : persiste à la recréation des conteneurs')], 0.45, 2.9, 4.6, 1.9, 11.5);
  shot(s, 'fig09.png', 5.3, 1.3, 4.25, 2.4, 'Wazuh : router, scadalts et EWS actifs (4.14.7)');
  para(s, [T('Choix : alertes Suricata plutôt que eve.json, pour ne pas noyer le SIEM sous les milliers d’événements Modbus normaux.', { italic: true, color: C.ice })], 5.3, 4.1, 4.25, 0.8, 10.5);
}

/* 8 — SSH */
{
  const s = base('Phase E', 'Un routeur avec SSH durci et reproductible', 'E');
  card(s, 0.45, 1.3, 4.3, 2.55, C.deep);
  s.addText([T('# sshd_config.d/10-hardening.conf\n', { color: C.ice }), T('PermitRootLogin ', { color: C.blue }), T('no\n'), T('MaxAuthTries ', { color: C.blue }), T('3\n'), T('PasswordAuthentication ', { color: C.blue }), T('no\n'), T('PubkeyAuthentication ', { color: C.blue }), T('yes\n'), T('AllowUsers ', { color: C.blue }), T('opsadmin sshtest\n'), T('LoginGraceTime ', { color: C.blue }), T('30\n'), T('LogLevel ', { color: C.blue }), T('VERBOSE')], { x: 0.65, y: 1.4, w: 4.0, h: 2.35, fontFace: MONO, fontSize: 11, color: C.white, margin: 0, valign: 'middle' });
  para(s, [B('opsadmin : ', C.blue), T('administrateur, clé ed25519 uniquement\n'), B('sshtest : ', C.blue), T('compte dédié aux tests de détection\n'), B('root : ', C.blue), T('refusé (absent d’AllowUsers)\n'), T('Exposé seulement sur '), B('127.0.0.1:2222', C.orange), T('\nrsyslog → auth.log → Wazuh')], 0.45, 4.0, 4.3, 1.2, 10);
  shot(s, 'fig12.png', 5.0, 1.3, 4.55, 2.3, 'opsadmin par clé accepté, root refusé');
  para(s, [T('Image dérivée du routeur dans un docker-compose.override.yml : GRFICSv3 reste intact.', { italic: true, color: C.ice })], 5.0, 4.0, 4.55, 0.6, 11);
}

/* 9 — Règles + défauts */
{
  const s = base('Phase E', 'Ce que les tests hors ligne ont révélé', 'E');
  [['01', 'Version de Wazuh', '« Failed password » correspond à la règle 5760 en 4.14, pas 5716 comme dans le plan.', 'Règle 100100 corrigée avant chargement'],
   ['02', 'Faux positif', 'LogLevel VERBOSE produit des lignes « Accepted key » sans IP : 2 fausses alertes de niveau 12 par connexion admin.', 'Filtrage sur les vraies lignes de connexion'],
   ['03', 'Échelle de sévérité', 'Le tableau de bord Wazuh ne classe « critique » que le niveau 15.', '100102 passée au niveau 15']].forEach((c, i) => {
    const x = 0.45 + i * 3.08; card(s, x, 1.3, 2.95, 3.2);
    s.addText(c[0], { x: x + 0.22, y: 1.4, w: 1, h: 0.55, fontFace: HEAD, fontSize: 30, bold: true, color: C.blue, margin: 0 });
    s.addText(c[1], { x: x + 0.22, y: 2.05, w: 2.55, h: 0.35, fontFace: HEAD, fontSize: 15, bold: true, margin: 0, color: C.white });
    s.addText(c[2], { x: x + 0.22, y: 2.45, w: 2.55, h: 1.15, fontFace: BODY, fontSize: 10.5, color: C.ice, margin: 0, valign: 'top' });
    s.addText('Correction : ' + c[3], { x: x + 0.22, y: 3.7, w: 2.55, h: 0.65, fontFace: BODY, fontSize: 10.5, bold: true, color: C.blue, margin: 0, valign: 'top' });
  });
  para(s, [B('Méthode retenue : ', C.orange), T("tester hors ligne d'abord (wazuh-logtest, rejeu PCAP), puis activer dans l'environnement réel.")], 0.45, 4.7, 9.1, 0.4, 12);
}

/* 10 — Règles SSH */
{
  const s = base('Phase E', 'Règles Wazuh personnalisées : SSH', 'E');
  table(s, ['Règle', 'Niv.', 'Déclencheur', 'MITRE'], [
    [{ text: '100100', options: { bold: true } }, '10', '5 échecs d’authentification depuis la même source en 2 min', 'T1110'],
    [{ text: '100101', options: { bold: true } }, '12', 'Connexion réussie depuis un hôte hors liste blanche', 'T1078'],
    [{ text: '100102', options: { bold: true } }, { text: '15', options: { color: C.red, bold: true } }, 'Connexion réussie juste après une force brute', 'T1110, T1078'],
    [{ text: '100103', options: { bold: true } }, '5', 'Connexion admin depuis la VM d’administration', '—'],
    [{ text: '100104', options: { bold: true } }, '5', 'Connexion admin depuis l’EWS', '—']], 0.45, 1.3, 9.1, [1.0, 0.7, 5.8, 1.6], 11);
  shot(s, 'fig14.png', 0.45, 3.35, 9.1, 1.45, 'Test réel : les échecs produisent 100100, puis le succès produit 100102');
}

/* 11 — Phase F capture */
{
  const s = base('Phase F', 'Analyse du trafic vu par Suricata', 'F');
  [['4 349', 'paquets sur eth2 en 598 s', C.blue], ['900', 'requêtes Modbus, toutes HMI → PLC', C.blue], ['0', 'écriture, diagnostic ou exception', C.green]].forEach((k, i) => {
    const x = 0.45 + i * 1.62; card(s, x, 1.3, 1.52, 1.5);
    s.addText(k[0], { x: x + 0.1, y: 1.38, w: 1.35, h: 0.6, fontFace: HEAD, fontSize: 24, bold: true, color: k[2], margin: 0 });
    s.addText(k[1], { x: x + 0.1, y: 2.0, w: 1.35, h: 0.7, fontFace: BODY, fontSize: 9.5, color: C.white, margin: 0, valign: 'top' });
  });
  para(s, [B('300 × FC1 · 300 × FC3 · 300 × FC4\n', C.blue), T('1,50 requête/s : la baseline de la phase C est confirmée.\n\n'), T('Les requêtes DNS vues sur le routeur montrent le chemin de sortie Internet des hôtes OT : constat F-NET-3.', { color: C.ice, italic: true })], 0.45, 3.0, 4.8, 1.9, 11.5);
  shot(s, 'fig17.png', 5.5, 1.3, 4.05, 3.5, 'Capture de 10 min : statistiques et hiérarchie des protocoles');
}

/* 12 — 614 → 5 */
{
  const s = base('Phase F', 'Réglage des faux positifs', 'F');
  card(s, 0.45, 1.3, 2.1, 1.5); card(s, 2.7, 1.3, 2.1, 1.5);
  s.addText('614', { x: 0.6, y: 1.38, w: 1.8, h: 0.8, fontFace: HEAD, fontSize: 44, bold: true, color: C.red, margin: 0 });
  s.addText('alertes avant réglage', { x: 0.6, y: 2.2, w: 1.8, h: 0.5, fontFace: BODY, fontSize: 10.5, margin: 0, color: C.white, valign: 'top' });
  s.addText('5', { x: 2.85, y: 1.38, w: 1.8, h: 0.8, fontFace: HEAD, fontSize: 44, bold: true, color: C.green, margin: 0 });
  s.addText('après threshold.config', { x: 2.85, y: 2.2, w: 1.8, h: 0.5, fontFace: BODY, fontSize: 10.5, margin: 0, color: C.white, valign: 'top' });
  para(s, [B('−99,2 % de bruit, ', C.green), T('soit 0,56 % de faux positifs (objectif < 1 %).\n\n'), T('Les signatures ne sont supprimées que pour l’adresse de la HMI : elles restent actives pour toute autre source.', { color: C.ice })], 0.45, 3.0, 4.35, 1.9, 11.5);
  shot(s, 'fig19.png', 5.0, 1.3, 4.55, 3.4, 'Rejeu hors ligne : 614 alertes avant, 5 après');
}

/* 13 — G1-G7 */
{
  const s = base('Phase G', 'Sept signatures Suricata Modbus', 'G');
  const lv = (v) => ({ text: String(v), options: { bold: true, color: v >= 15 ? C.red : v >= 12 ? C.orange : C.blue } });
  table(s, ['Règle', 'Détecte', 'Wazuh', 'Niv.', 'ICS'], [
    ['G1', 'Connexion Modbus au PLC depuis une source ≠ HMI', '100201', lv(10), 'T0886'],
    ['G2', 'Écriture Modbus depuis la DMZ', '100202', lv(12), 'T0855'],
    ['G3', 'Fonction de diagnostic (FC 8)', '100203', lv(12), 'T0814'],
    ['G4', 'Code fonction hors liste blanche {1, 3, 4}', '100204', lv(10), 'T0888'],
    ['G5', 'Inondation : plus de 20 req/s', '100205', lv(12), 'T0814'],
    ['G6', 'Réponse d’exception du PLC', '100206', lv(7), '—'],
    ['G7', 'Balayage de ports de la zone ICS', '100207', lv(10), 'T0846'],
    [{ text: 'Corrél.', options: { bold: true } }, { text: 'Écriture par un hôte déjà signalé non autorisé', options: { bold: true } }, { text: '100210', options: { bold: true } }, lv(15), { text: 'Critique', options: { color: C.red, bold: true } }]], 0.45, 1.25, 9.1, [0.85, 5.15, 1.1, 0.7, 1.3], 11);
  para(s, [B('Approche par liste blanche : ', C.blue), T('les règles décrivent le normal (une source, trois codes de lecture, 1,5 req/s) et signalent tout écart.')], 0.45, 4.6, 9.1, 0.5, 11.5);
}

/* 14 — Tests Kali */
{
  const s = base('Phase G', 'Validation en direct depuis Kali', 'G');
  table(s, ['Test', 'Action', 'Wazuh', 'Délai'], [
    [{ text: 'T4', options: { bold: true, color: C.blue } }, 'Lecture FC3 depuis une source non autorisée', '100201', '1 s'],
    [{ text: 'T5', options: { bold: true, color: C.blue } }, 'Écriture FC6 (valeur inchangée)', { text: '100210 (15)', options: { color: C.red, bold: true } }, '1 s'],
    [{ text: 'T6', options: { bold: true, color: C.blue } }, 'Diagnostic FC 8', '100203, 100204, 100206', '1 s'],
    [{ text: 'T7', options: { bold: true, color: C.blue } }, '200 lectures en 0,10 s', '100205 (12)', '2 s'],
    [{ text: 'T8', options: { bold: true, color: C.blue } }, 'nmap -sS --top-ports 100', '5 × 100207', '< 1 s']], 0.45, 1.3, 4.9, [0.55, 2.2, 1.4, 0.55], 9.5);
  para(s, [B('Alerte Suricata → alerte Wazuh en 1 à 2 secondes.', C.green)], 0.45, 4.1, 4.9, 0.4, 12);
  shot(s, 'fig22.png', 5.55, 1.3, 4.0, 1.8, 'T5 : écriture depuis la DMZ, escalade critique 100210');
  shot(s, 'fig24.png', 5.55, 3.4, 4.0, 1.4, 'T7 : inondation détectée par G5');
}

/* 15 — Lisibilité */
{
  const s = base('Phase G', "Lisibilité pour l'analyste", 'G');
  card(s, 0.45, 1.3, 3.0, 1.3); card(s, 0.45, 2.75, 3.0, 1.3);
  s.addText('14', { x: 0.65, y: 1.33, w: 1.2, h: 0.7, fontFace: HEAD, fontSize: 40, bold: true, color: C.blue, margin: 0 });
  s.addText('alertes Modbus pendant la série de tests (rule.groups:modbus)', { x: 0.65, y: 2.0, w: 2.7, h: 0.55, fontFace: BODY, fontSize: 10, margin: 0, color: C.white, valign: 'top' });
  s.addText('3', { x: 0.65, y: 2.78, w: 1.2, h: 0.7, fontFace: HEAD, fontSize: 40, bold: true, color: C.orange, margin: 0 });
  s.addText('seulement au niveau 12 ou plus : inondation, diagnostic, écriture critique', { x: 0.65, y: 3.45, w: 2.7, h: 0.55, fontFace: BODY, fontSize: 10, margin: 0, color: C.white, valign: 'top' });
  para(s, [T('L’analyste sait immédiatement quoi investiguer en premier.', { italic: true, color: C.ice })], 0.45, 4.25, 3.0, 0.6, 11.5);
  shot(s, 'fig26.png', 3.7, 1.3, 5.85, 1.75, 'Filtre rule.groups:modbus : 14 alertes');
  shot(s, 'fig27.png', 3.7, 3.3, 5.85, 1.55, 'Filtre niveau ≥ 12 : les 3 alertes haute et critique');
}

/* 16 — Pare-feu avant/après */
{
  const s = base('Phase H', 'Pare-feu : de « tout autoriser » à 3 flux', 'H');
  s.addText('AVANT', { x: 0.45, y: 1.25, w: 3, h: 0.25, fontFace: HEAD, fontSize: 11, bold: true, color: C.red, charSpacing: 3, margin: 0 });
  s.addText('APRÈS', { x: 5.1, y: 1.25, w: 3, h: 0.25, fontFace: HEAD, fontSize: 11, bold: true, color: C.green, charSpacing: 3, margin: 0 });
  shot(s, 'fig28.png', 0.45, 1.55, 4.45, 2.6, 'Une seule règle « Allow-Any » : DO NOT LEAVE IN PRODUCTION');
  shot(s, 'fig29.png', 5.1, 1.55, 4.45, 2.6, '3 ACCEPT justifiés + 1 DROP pour la zone ICS');
  para(s, [B('Politique refusée par défaut : ', C.blue), T('tout le reste est rejeté et journalisé (règle Wazuh 100221, niveau 10).')], 0.45, 4.5, 9.1, 0.5, 12);
}

/* 17 — Matrice de flux */
{
  const s = base('Phase H', 'Matrice de flux appliquée', 'H');
  const ok = { text: 'ACCEPT', options: { bold: true, color: C.green } }, ko = { text: 'DROP + journal', options: { bold: true, color: C.red } };
  table(s, ['#', 'Source', 'Destination', 'Port', 'Action', 'Justification'], [
    ['1', 'HMI .90.107', 'PLC .95.2', '502', ok, 'Flux M1, seul flux Modbus de la baseline'],
    ['2', 'Zone ICS', 'Wazuh .90.20', '1514', ok, 'Journaux de l’agent EWS'],
    ['3', 'Zone ICS', 'Wazuh .90.20', '1515', ok, 'Enrôlement des agents'],
    ['4', 'Zone ICS', '0.0.0.0/0', 'tous', ko, 'Neutralise le default-allow codé en dur (F-FW-2)'],
    ['—', 'Tout le reste', '—', '—', ko, 'Politique par défaut']], 0.45, 1.3, 9.1, [0.4, 1.3, 1.5, 0.7, 1.4, 3.8], 10.5);
  shot(s, 'fig30.png', 0.45, 3.35, 9.1, 1.5, 'Preuve au niveau noyau : FORWARD DROP, règles persistantes, dnsmasq no-resolv, enable_icc=false');
}

/* 18 — Ponts fermés */
{
  const s = base('Phase H', 'Deux contournements fermés', 'H');
  card(s, 0.45, 1.3, 4.45, 1.7); card(s, 5.1, 1.3, 4.45, 1.7);
  para(s, [B("F-NET-2 · Pont d'administration\n", C.blue), T('Kali joignait le PLC sur 172.18.0.7:502 sans passer par le routeur, donc sans être vu par Suricata.\n'), B('Correction : enable_icc=false', C.green)], 0.65, 1.4, 4.05, 1.55, 10.5);
  para(s, [B('F-NET-3 · Sortie DNS\n', C.blue), T('dnsmasq relayait les requêtes OT vers 8.8.8.8. Le premier essai (address=/#/) n’a pas suffi.\n'), B('Correction : image routeur en no-resolv', C.green)], 5.3, 1.4, 4.05, 1.55, 10.5);
  shot(s, 'fig31.png', 0.45, 3.2, 4.45, 1.45, 'Avant : requête de l’EWS relayée vers 8.8.4.4');
  shot(s, 'fig32.png', 5.1, 3.2, 4.45, 1.45, 'Premier essai : dnsmasq relaie encore');
  para(s, [B('Le polling HMI → PLC n’a jamais été interrompu.', C.green)], 0.45, 4.85, 9.1, 0.3, 11.5);
}

/* 19 — Matrice T1-T10 */
{
  const s = base('Phase I', 'Matrice de tests T1 à T10', 'I');
  const ck = { text: '✓', options: { color: C.green, bold: true, align: 'center' } };
  table(s, ['Test', 'Scénario', 'Obtenu', ''], [
    ['T1', 'Agents Wazuh après durcissement', '3/3 actifs', ck], ['T2', 'Force brute SSH (hydra)', '100100 puis 100102 (15)', ck],
    ['T3', 'Connexion admin par clé', '100103 (5), aucune 100101', ck], ['T4', 'Lecture Modbus, source non autorisée', 'G1 → 100201 en 1 s', ck],
    ['T5', 'Écriture Modbus depuis la DMZ', 'G2 + G4 → 100210 (15)', ck], ['T6', 'Fonction de diagnostic FC 8', 'G1 + G3 + G4 + G6', ck],
    ['T7', 'Inondation de requêtes', '100205 (12)', ck], ['T8', 'Balayage de ports', '5 × 100207', ck],
    ['T9', 'Même attaque que T4, après durcissement', 'bloquée ; 100201 + 2 × 100221', ck], ['T10', "Contournement par le pont d'administration", 'PLC injoignable', ck]].map((r) => { r[0] = { text: r[0], options: { bold: true, color: C.blue } }; return r; }),
    0.45, 1.25, 9.1, [0.6, 4.1, 3.6, 0.8], 10.5);
}

/* 20 — T9 / T10 */
{
  const s = base('Phase I', 'Défense en profondeur : T9 et T10', 'I');
  para(s, [B('T9 · ', C.blue), T('La lecture Modbus depuis Kali échoue (connexion expirée), pourtant '), B('Suricata la voit'), T(' (100201) et '), B('le pare-feu la journalise'), T(' (2 × 100221).')], 0.45, 1.3, 4.4, 1.0, 11);
  shot(s, 'fig36.png', 0.45, 2.3, 4.4, 2.2, 'T9 : bloquée, détectée et journalisée');
  para(s, [B('T10 · ', C.blue), T('Le port 502 du PLC est fermé depuis Kali, '), B('par le pont d’administration comme par le routeur'), T('.')], 5.15, 1.3, 4.4, 1.0, 11);
  shot(s, 'fig37.png', 5.15, 2.3, 4.4, 2.2, 'T10 : le PLC n’est plus joignable depuis Kali');
  para(s, [B('Une attaque est détectée même quand elle est bloquée.', C.green)], 0.45, 4.8, 9.1, 0.3, 12);
}

/* 21 — Constats */
{
  const s = base('Constats', 'Sept faiblesses du laboratoire révélées', null);
  const g = (t) => ({ text: t, options: { color: C.green, bold: true } });
  table(s, ['Constat', 'Description', 'Gravité', 'État'], [
    ['F-NET-1', 'macvlan sur carte VMware en pont : ICS exposé au réseau domestique', { text: 'Élevée', options: { color: C.red, bold: true } }, g('Corrigé (NAT)')],
    ['F-FW-1', 'Règle FORWARD ACCEPT inconditionnelle', { text: 'Élevée', options: { color: C.red, bold: true } }, g('Corrigé')],
    ['F-FW-2', 'Default-allow de la zone ICS codé en dur dans le routeur', { text: 'Élevée', options: { color: C.red, bold: true } }, g('Neutralisé')],
    ['F-NET-2', "Pont d'administration contournant routeur et IDS", { text: 'Élevée', options: { color: C.red, bold: true } }, g('Corrigé (ICC off)')],
    ['F-NET-3', 'Relais DNS des hôtes OT vers Internet', { text: 'Moyenne', options: { color: C.orange, bold: true } }, g('Corrigé')],
    ['F-NET-4', '« ARP flux » : trafic DMZ → ICS invisible pour Suricata', { text: 'Moyenne', options: { color: C.orange, bold: true } }, g('Corrigé (sysctl)')],
    ['F-IDS-1', 'Suricata ne voit pas le trafic interne à la zone ICS', { text: 'Info', options: { color: C.blue, bold: true } }, { text: 'Limite documentée', options: { color: C.ice } }]].map((r) => { r[0] = { text: r[0], options: { bold: true } }; return r; }),
    0.45, 1.25, 9.1, [1.0, 5.1, 1.0, 2.0], 10.5);
  para(s, [T("Trois de ces constats avaient la même origine : un chemin réseau qui existait sans figurer sur le schéma. ", { color: C.ice }), B("L'inventaire réel, pas la documentation, les a révélés.", C.orange)], 0.45, 4.5, 9.1, 0.6, 11.5);
}

/* 22 — Indicateurs */
{
  const s = base('Bilan', 'Résultats : tous les critères atteints', null);
  [['10/10', 'tests T1–T10 réussis', C.green], ['1–2 s', 'alerte Suricata → alerte Wazuh (objectif < 60 s)', C.blue], ['7', 'signatures Modbus (objectif ≥ 5)', C.blue],
   ['0,56 %', 'faux positifs : 614 → 5 alertes', C.green], ['3 flux', 'justifiés, au lieu de « tout autoriser »', C.orange], ['50 PASS', 'health check final : 1 WARN, 0 FAIL', C.green]].forEach((k, i) => {
    const x = 0.45 + (i % 3) * 3.08, y = 1.35 + Math.floor(i / 3) * 1.7; card(s, x, y, 2.95, 1.5);
    s.addText(k[0], { x: x + 0.2, y: y + 0.1, w: 2.6, h: 0.75, fontFace: HEAD, fontSize: 36, bold: true, color: k[2], margin: 0 });
    s.addText(k[1], { x: x + 0.2, y: y + 0.88, w: 2.6, h: 0.5, fontFace: BODY, fontSize: 10.5, color: C.white, margin: 0, valign: 'top' });
  });
  para(s, [B('Une attaque Modbus depuis la DMZ est aujourd’hui bloquée, vue et classée en une à deux secondes, sans jamais interrompre le procédé.', C.ice)], 0.45, 4.8, 9.1, 0.4, 11);
}

/* 23 — Limites & perspectives */
{
  const s = base('Retour d’expérience', 'Limites et perspectives', null);
  card(s, 0.45, 1.3, 4.45, 3.5); card(s, 5.1, 1.3, 4.45, 3.5);
  s.addText('Limites', { x: 0.65, y: 1.4, w: 4, h: 0.35, fontFace: HEAD, fontSize: 16, bold: true, color: C.orange, margin: 0 });
  para(s, [B('Angle mort intra-ICS : '), T('le flux PLC ↔ terrain (96 req/s) échappe à Suricata\n'), B('IDS sans blocage : '), T('règles en mode alert, blocage par le pare-feu\n'), B('Pas d’Active Response '), T('Wazuh\n'), B('Lab mono-VM : '), T('pas de contraintes de latence ni de protocoles propriétaires')], 0.65, 1.85, 4.05, 2.9, 11);
  s.addText('Perspectives', { x: 5.3, y: 1.4, w: 4, h: 0.35, fontFace: HEAD, fontSize: 16, bold: true, color: C.blue, margin: 0 });
  para(s, [T('Second capteur (Suricata ou Zeek) sur le segment ICS\n'), T('Règles G1 et G2 en mode drop (IPS)\n'), T('Active Response : blocage de l’IP après force brute\n'), T('Scénarios d’émulation d’adversaire avec Caldera\n'), T('Segmentation IEC 62443 : zones et conduits')], 5.3, 1.85, 4.05, 2.9, 11);
}

/* 24 — Merci */
{
  const s = pptx.addSlide(); n++;
  s.background = { color: C.bg };
  card(s, 0.45, 0.95, 9.1, 3.3);
  s.addText('Merci pour votre attention', { x: 0.7, y: 1.35, w: 8.6, h: 1.4, fontFace: HEAD, fontSize: 46, bold: true, color: C.white, align: 'center', valign: 'middle', margin: 0 });
  s.addText('Des questions ?', { x: 0.7, y: 2.85, w: 8.6, h: 0.5, fontFace: BODY, italic: true, fontSize: 18, color: C.blue, align: 'center', margin: 0 });
  s.addText('github.com/J-Alahiane/grfics-blueteam', { x: 0.7, y: 3.5, w: 8.6, h: 0.35, fontFace: MONO, fontSize: 12, color: C.ice, align: 'center', margin: 0 });
  s.addText('Projet 2A  ·  Blue Team sous GRFICSv3  ·  ENSA Kénitra', { x: 0.45, y: 5.28, w: 5, h: 0.22, fontFace: BODY, fontSize: 8, color: C.ice, margin: 0 });
  s.addImage({ path: path.join(ASSET, 'ensak-white.png'), x: 8.72, y: 5.2, w: 0.88, h: 0.88 * (594 / 1600) });
}

pptx.writeFile({ fileName: path.join(__dirname, 'Soutenance_Projet2A_BlueTeam_GRFICSv3.pptx') }).then((f) => console.log('written', f, n, 'slides'));
