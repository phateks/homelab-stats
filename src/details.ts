import { html, nothing, svg, TemplateResult } from "lit";
import { HomeAssistant } from "custom-card-helpers";
import { chipLabel, DeviceCfg, GatewayCfg, HomelabCardConfig, Sev, WanInfo } from "./types";
import { fmtGb, fmtRate, Model, requestAction, stateLabel, wanInfo } from "./model";
import { blockHead } from "./render";

/** The four tile windows. Each one shows only its own data. */
export type DetailView = "internet" | "proxmox" | "gateway" | "remote";

export const DETAIL_TITLES: Record<DetailView, string> = {
  internet: "Internet",
  proxmox: "Proxmox",
  gateway: "UCG Ultra",
  remote: "Dobro",
};

export const DETAIL_ICONS: Record<DetailView, string> = {
  internet: "mdi:web",
  proxmox: "mdi:server",
  gateway: "mdi:router-network",
  remote: "mdi:office-building-marker-outline",
};

const NO_VALUE = new Set(["unavailable", "unknown", ""]);
const OK_STATES = new Set(["connected", "online", "on"]);

type Reg = Record<string, { device_id?: string; platform?: string; hidden?: boolean }>;
type Devs = Record<string, { config_entries?: string[]; connections?: [string, string][]; identifiers?: [string, string][]; name?: string; name_by_user?: string; model?: string; parent_device_id?: string | null; via_device_id?: string | null }>;
const isWlan = (d?: { model?: string }) => /wlan/i.test(d?.model ?? "");

/** Everything a detail view needs, plus the actions it can trigger. */
export interface DetailCtx {
  hass: HomeAssistant;
  config: HomelabCardConfig;
  model: Model;
  /** 24h history for the internet latency sensors (filled by the dialog). */
  history: Record<string, number[]>;
  expanded: string;
  requested: Set<string>;
  pressed: Set<string>;
  onExpand: (id: string) => void;
  /** Set by detailView. */
  view?: string;
  /** Name of the gateway, for its tab. */
  title?: string;
  onRequest: (action: string, arg: string) => void;
  onPress: (entity: string, domain: "button" | "update" | "light" | "switch") => void;
}

// ---------- entity helpers ----------
function reg(h: HomeAssistant): Reg {
  return ((h as unknown as { entities?: Reg }).entities ?? {}) as Reg;
}
function devs(h: HomeAssistant): Devs {
  return ((h as unknown as { devices?: Devs }).devices ?? {}) as Devs;
}
function st(h: HomeAssistant, id?: string) {
  return id ? h.states[id] : undefined;
}
function num(h: HomeAssistant, id?: string): number | undefined {
  const s = st(h, id);
  if (!s || NO_VALUE.has(s.state)) return undefined;
  const n = parseFloat(s.state);
  return isNaN(n) ? undefined : n;
}
/** Corrections from the card config for the device behind `id` (keyed by its `<x>_clients` sensor). */
let deviceCfg: Record<string, DeviceCfg> = {};
const glob = (pattern: string) => new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`);
function cfgFor(h: HomeAssistant, id: string): DeviceCfg | undefined {
  if (deviceCfg[id]) return deviceCfg[id];
  // the same device may be reached through another of its entities (cpu, state, ...)
  const r = reg(h);
  const dev = r[id]?.device_id;
  const key = Object.keys(deviceCfg).find((k) => !!dev && r[k]?.device_id === dev);
  return key ? deviceCfg[key] : undefined;
}

/**
 * All entities of the device behind `id`. Rules, in order:
 *  1. the entities on its HA device;
 *  2. the entities on its child devices (HA 2026.12+: UniFi puts each switch/gateway port on its own child device);
 *  3. UniFi entities whose id starts with the device's name (sensor.usw_ultra_60w_…), in case the frontend
 *     doesn't expose the parent link;
 *  4. `devices.<clients sensor>.include` from the card config, minus `exclude`.
 */
function siblings(h: HomeAssistant, id?: string): string[] {
  const r = reg(h);
  const d = devs(h);
  const dev = id ? r[id]?.device_id : undefined;
  if (!id) return [];
  const family = new Set(dev ? [dev] : []);
  if (dev) for (const [devId, dv] of Object.entries(d)) if (dv.parent_device_id === dev) family.add(devId);
  const platform = r[id]?.platform;
  const stem = platform === "unifi" ? id.split(".")[1]?.replace(/_(clients|cpu_utilization|memory_utilization|state|uptime)$/, "") : "";
  const sameStem = (e: string) => !!stem && r[e].platform === platform && e.split(".")[1].startsWith(`${stem}_`);
  const found = new Set(Object.keys(r).filter((e) => !r[e].hidden && (family.has(r[e].device_id ?? "") || sameStem(e))));
  const cfg = cfgFor(h, id);
  if (cfg?.include?.length) {
    const inc = cfg.include.map(glob);
    for (const e of new Set([...Object.keys(r), ...Object.keys(h.states)])) if (inc.some((re) => re.test(e))) found.add(e);
  }
  const exc = (cfg?.exclude ?? []).map(glob);
  return [...found].filter((e) => !exc.some((re) => re.test(e)));
}
function pick(ids: string[], re: RegExp): string | undefined {
  return ids.find((e) => re.test(e));
}
function fmt(v: number | undefined, d = 0): string {
  return v === undefined ? "—" : v.toFixed(d);
}
function temp(h: HomeAssistant, id?: string): number | undefined {
  const t = num(h, id);
  return t !== undefined && Math.abs(t) > 200 ? t / 1000 : t;
}
/** Uptime sensors come as a boot timestamp or as seconds. */
function uptime(h: HomeAssistant, id?: string): string {
  const s = st(h, id);
  if (!s || NO_VALUE.has(s.state)) return "—";
  let sec: number;
  const n = Number(s.state);
  if (!isNaN(n)) sec = n;
  else {
    const t = Date.parse(s.state);
    if (isNaN(t)) return s.state;
    sec = (Date.now() - t) / 1000;
  }
  const d = Math.floor(sec / 86400);
  const hr = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return d ? `${d}z ${hr}h` : hr ? `${hr}h ${m}m` : `${m}m`;
}
function sevOf(state?: string): Sev {
  if (!state || NO_VALUE.has(state)) return "crit";
  return OK_STATES.has(state) ? "ok" : ["disconnected", "offline", "off"].includes(state) ? "crit" : "warn";
}
function pill(sev: Sev, text: string): TemplateResult {
  return html`<span class="pill ${sev}">${text}</span>`;
}
function metric(label: string, value: string, sub = "", sev: Sev | "" = ""): TemplateResult {
  return html`<div class="dm"><span class="dm-l">${label}</span><span class="dm-v ${sev}">${value}</span>${sub ? html`<span class="dm-s">${sub}</span>` : nothing}</div>`;
}
function row(label: TemplateResult | string, value: TemplateResult | string): TemplateResult {
  return html`<div class="drow"><span>${label}</span><span>${value}</span></div>`;
}
function bar(label: string, pct: number | undefined, right: string): TemplateResult {
  const p = Math.min(100, Math.max(0, pct ?? 0));
  return html`<div class="dbar">
    <div class="dbar-h"><span>${label}</span><span>${right}</span></div>
    <div class="bar"><i style="width:${p}%" class=${p >= 90 ? "hot" : p >= 80 ? "warm" : ""}></i></div>
  </div>`;
}
function cleanName(h: HomeAssistant, id: string, strip: RegExp): string {
  const fn = (st(h, id)?.attributes.friendly_name as string | undefined) ?? id;
  return fn.replace(strip, "").trim();
}

// ---------- internet ----------
function latencyIds(h: HomeAssistant, cfg: HomelabCardConfig): string[] {
  const main = (cfg.internet ?? {}).latency;
  const sib = siblings(h, main).filter((e) => /_wan_latency$/.test(e) && !!h.states[e]);
  const out = sib.length ? sib : [main];
  if (main && !out.includes(main)) out.unshift(main);
  return out.filter((x): x is string => !!x);
}
function trafficIds(h: HomeAssistant, src?: { down?: string; up?: string }): string[] {
  return [src?.down, src?.up].filter((x): x is string => !!x && !!h.states[x]);
}
export function internetHistoryIds(h: HomeAssistant, cfg: HomelabCardConfig): string[] {
  // the dialog loads one history set for all windows: latency + traffic of every site with a WAN monitor
  return [...latencyIds(h, cfg), ...trafficIds(h, cfg.internet), ...trafficIds(h, cfg.remote), ...trafficIds(h, cfg.gateway)];
}

const LINE_COLORS = ["#4fd1a5", "#6aa8ff", "#e0b25a", "#c58af9"];

function latencyChart(ids: string[], hist: Record<string, number[]>, unit = "ms", colors = LINE_COLORS): TemplateResult {
  const series = ids.map((id) => hist[id] ?? []).filter((v) => v.length > 1);
  if (!series.length) return html`<div class="muted">Se încarcă istoricul…</div>`;
  const all = series.flat();
  const max = Math.max(...all) * 1.1 || 1;
  const W = 300, H = 60;
  return html`<div class="dchart-wrap">
    <span class="ax ax-top">${max >= 10 ? max.toFixed(0) : max.toFixed(1)} ${unit}</span>
    <span class="ax ax-bot">0 ${unit}</span>
    <span class="ax ax-l">acum 24h</span>
    <span class="ax ax-r">acum</span>
    <svg class="dchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label=${unit === "ms" ? "Latență WAN 24h" : "Trafic WAN 24h"}>
    ${ids.map((id, i) => {
      const v = hist[id] ?? [];
      if (v.length < 2) return nothing;
      const pts = v.map((x, j) => `${((j / (v.length - 1)) * W).toFixed(1)},${(H - (x / max) * (H - 4)).toFixed(1)}`).join(" ");
      return svg`<polyline points=${pts} fill="none" stroke=${colors[i % colors.length]} stroke-width="1.5" vector-effect="non-scaling-stroke"></polyline>`;
    })}
  </svg></div>`;
}

/** "3z 4h" / "4h 12m" / "12m" */
function dur(sec: number): string {
  const d = Math.floor(sec / 86400), hh = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  return d ? `${d}z ${hh}h` : hh ? `${hh}h ${m}m` : `${m}m ${Math.floor(sec % 60)}s`;
}
function bytes(b?: number | null): string {
  if (b === undefined || b === null) return "—";
  return b >= 1e9 ? `${(b / 1e9).toFixed(1)} GB` : b >= 1e6 ? `${(b / 1e6).toFixed(0)} MB` : `${(b / 1e3).toFixed(0)} kB`;
}
function since(ts: string): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
const TRAFFIC_COLORS = ["#6aa8ff", "#4fd1a5"];

/** Traffic, data usage, WAN port, speedtest, outages and OpenVPN from homelab-wan.service. */
function wanBlocks(c: DetailCtx, w: WanInfo, src: { down?: string; up?: string } = {}, withLink = false): TemplateResult {
  const h = c.hass;
  const tIds = trafficIds(h, src);
  const p = w.port ?? {};
  const errs = [p.rx_errors, p.tx_errors, p.rx_dropped, p.tx_dropped].map((x) => x ?? 0);
  const days = [...(w.days ?? [])].reverse().slice(0, 7);
  const vpn = w.vpn ?? {};
  const ovpn = vpn.openvpn ?? [];
  const sp = w.speedtest;
  return html`
    ${blockHead("mdi:swap-vertical", "Trafic", "live", w.peak24 ? `vârf 24h ↓ ${fmtRate(w.peak24.down ?? 0)} · ↑ ${fmtRate(w.peak24.up ?? 0)} Mbps` : "")}
    <div class="dgrid">
      ${metric("Download", w.down !== undefined ? `${fmtRate(num(h, src.down) ?? w.down)} Mbps` : "—")}
      ${metric("Upload", w.up !== undefined ? `${fmtRate(num(h, src.up) ?? w.up)} Mbps` : "—")}
      ${w.availability !== undefined && w.availability !== null ? metric("Disponibil 24h", `${fmt(w.availability, w.availability % 1 ? 1 : 0)}%`, `${w.outages_24h ?? 0} căderi`, w.availability >= 99.9 ? "ok" : w.availability >= 99 ? "warn" : "crit") : nothing}
      ${sp ? metric("Speedtest", `${fmtRate(sp.down ?? 0)} / ${fmtRate(sp.up ?? 0)}`, `Mbps · ${sp.ping ?? "?"} ms${sp.at ? ` · ${since(sp.at).slice(6)}` : ""}`) : nothing}
    </div>
    ${tIds.length ? html`${latencyChart(tIds, c.history, "Mbps", TRAFFIC_COLORS)}
      <div class="legend"><span><i style="background:${TRAFFIC_COLORS[0]}"></i>download</span><span><i style="background:${TRAFFIC_COLORS[1]}"></i>upload</span><span class="muted">ultimele 24h</span></div>` : nothing}
    ${w.usage
      ? html`${blockHead("mdi:database-arrow-down", "Consum de date", "", "")}
          ${w.usage.today ? row("Azi", html`${fmtGb(w.usage.today.rx + w.usage.today.tx)} <span class="muted">↓ ${fmtGb(w.usage.today.rx)} · ↑ ${fmtGb(w.usage.today.tx)}</span>`) : nothing}
          ${days.map((d) => row(since(`${d.d}T12:00:00`).slice(0, 5), html`${fmtGb(d.rx + d.tx)} <span class="muted">↓ ${fmtGb(d.rx)} · ↑ ${fmtGb(d.tx)}</span>`))}
          ${w.usage.month ? row("Luna asta", html`${fmtGb(w.usage.month.rx + w.usage.month.tx)} <span class="muted">↓ ${fmtGb(w.usage.month.rx)} · ↑ ${fmtGb(w.usage.month.tx)}</span>`) : nothing}`
      : nothing}
    ${p.speed !== undefined
      ? html`${blockHead("mdi:ethernet", "Port WAN", "", `${p.idx ? `port ${p.idx}` : p.name ?? ""}`)}
          ${row("Legătură", pill(p.up === false ? "crit" : "ok", `${p.speed >= 1000 ? `${p.speed / 1000} Gbps` : `${p.speed} Mbps`}${p.full_duplex ? ", full duplex" : ", half duplex"}${p.media ? ` · ${p.media}` : ""}`))}
          ${row("Erori / pierderi", pill(errs[0] + errs[1] ? "warn" : "ok", `rx ${errs[0]} · tx ${errs[1]} / rx ${errs[2]} · tx ${errs[3]}`))}
          <div class="muted">Totaluri de la pornirea gateway-ului. Câteva pachete pierdute sunt normale; verificarea de dimineață semnalează doar creșterile.</div>`
      : nothing}
    ${blockHead("mdi:alert-outline", "Căderi WAN", "", "ultimele 7 zile")}
    ${(w.outages ?? []).length
      ? (w.outages ?? []).map((o) => row(`${since(o.ts)}${o.site ? ` · ${o.site}` : " · WAN"}`, pill(o.duration_s >= 300 ? "crit" : "warn", `offline ${dur(o.duration_s)}`)))
      : html`<div class="muted">Nicio cădere înregistrată.</div>`}
    ${(w.sites ?? []).length
      ? html`${blockHead("mdi:transit-connection-variant", "Alte site-uri", "live", "ping prin tunel")}
          ${(w.sites ?? []).map((x) => row(x.name, x.up
            ? pill(x.loss ? "warn" : "ok", `online · ${x.latency ?? "?"} ms${x.loss ? ` · ${x.loss}% pierderi` : ""}`)
            : pill("crit", `offline${x.since ? ` de ${dur(Date.now() / 1000 - x.since)}` : ""}`)))}`
      : nothing}
    ${ovpn.length
      ? html`${blockHead("mdi:vpn", "VPN", "live", ovpn.length ? `${vpn.active ?? 0} conectați` : "")}
          ${ovpn.map((o) => row(o.name, pill(o.enabled ? "ok" : "warn", o.enabled ? "activ" : "oprit")))}
          ${(vpn.clients ?? []).map((cl) => row(cl.name, html`<span class="muted">${[cl.ip, cl.uptime ? `de ${dur(cl.uptime)}` : "", cl.rx || cl.tx ? `↓ ${bytes(cl.tx)} ↑ ${bytes(cl.rx)}` : ""].filter(Boolean).join(" · ")}</span>`))}
          ${ovpn.length && !(vpn.clients ?? []).length ? html`<div class="muted">Niciun client conectat acum.</div>` : nothing}
`
      : nothing}
    ${withLink
      ? html`${blockHead("mdi:lan-connect", "Legătura WAN", "", "")}
          ${row("Stare WAN", pill(w.status === "offline" ? "crit" : w.status === "degradat" ? "warn" : "ok", w.status === "online" ? "conectat" : w.status ?? "?"))}
          ${w.isp ? row("Furnizor", `${w.isp}${w.type ? ` · ${w.type}` : ""}`) : nothing}
          ${w.ip ? row("IP public", w.ip) : nothing}
          ${w.uptime_s ? row("Conectat neîntrerupt", dur(w.uptime_s)) : nothing}
          ${w.latency !== undefined && w.latency !== null ? row("Latență medie 24h", `${w.latency} ms`) : nothing}`
      : nothing}
  `;
}

function internetView(c: DetailCtx): TemplateResult {
  const h = c.hass;
  const wan = c.model.wan;
  const inet = (c.config.internet ?? {});
  const ids = latencyIds(h, c.config);
  const wanState = st(h, inet.status)?.state;
  const now = ids.map((id) => num(h, id)).filter((v): v is number => v !== undefined);
  const hist = ids.flatMap((id) => c.history[id] ?? []);
  const avg = hist.length ? hist.reduce((a, b) => a + b, 0) / hist.length : undefined;
  const check = c.model.report?.checks.find((x) => x.id === "internet");
  const name = (id: string) => {
    const m = id.match(/_([a-z0-9]+)_wan_latency$/);
    return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : cleanName(h, id, /\s*WAN latency$/i);
  };
  return html`
    <div class="dgrid">
      ${ids.map((id) => {
        const v = num(h, id);
        return metric(name(id), v === undefined ? "—" : `${fmt(v)} ms`, "acum", v === undefined ? "crit" : v > 100 ? "warn" : "ok");
      })}
      ${metric("Medie 24h", avg === undefined ? "—" : `${fmt(avg)} ms`, hist.length ? `min ${fmt(Math.min(...hist))} · max ${fmt(Math.max(...hist))}` : "")}
    </div>
    ${latencyChart(ids, c.history)}
    <div class="legend">
      ${ids.map((id, i) => html`<span><i style="background:${LINE_COLORS[i % LINE_COLORS.length]}"></i>${name(id)}</span>`)}
      <span class="muted">ultimele 24h</span>
    </div>
    ${wan ? wanBlocks(c, wan, c.config.internet) : nothing}
    ${blockHead("mdi:lan-connect", "Legătura", "", "")}
    ${row("Stare WAN", wan
      ? pill(wan.status === "offline" ? "crit" : wan.status === "degradat" ? "warn" : "ok", wan.status === "online" ? "conectat" : wan.status ?? "?")
      : pill(sevOf(wanState), wanState && OK_STATES.has(wanState) ? "conectat" : stateLabel(wanState ?? "offline")))}
    ${wan?.isp ? row("Furnizor", `${wan.isp}${wan.type ? ` · ${wan.type}` : ""}`) : nothing}
    ${wan?.ip ? row("IP public", wan.ip) : nothing}
    ${wan?.uptime_s ? row("Conectat neîntrerupt", dur(wan.uptime_s)) : nothing}
    ${check ? row(`Verificarea de dimineață · ${check.title}`, pill(check.status, `${check.value ?? check.status}`)) : nothing}
    ${(c.model.report?.checks ?? []).filter((x) => x.id.startsWith("wan_")).map((x) => row(`Verificarea de dimineață · ${x.title}`, pill(x.status, `${x.value}`)))}
    ${now.length === 0 ? html`<div class="muted">Senzorii de latență nu răspund: internetul pare căzut.</div>` : nothing}
    <div class="muted">${wan ? `Date de la gateway (homelab-wan), actualizate ${since(wan.ts ?? new Date().toISOString())}. ` : ""}Doar date despre legătura la internet.${c.config.gateway && (c.config.gateway as { show?: boolean }).show !== false ? ` Detaliile routerului sunt la ${c.config.gateway.name ?? "router"}.` : ""}</div>
  `;
}

// ---------- proxmox ----------
interface GuestRow {
  base: string;
  name: string;
  vmid: string;
  kind: string;
  on: boolean;
  cpu?: number;
  mem?: number;
  memGb?: number;
  disk?: number;
  diskTxt: string;
  up: string;
  netIn?: number;
  netOut?: number;
}

function guestRows(h: HomeAssistant, model: Model): GuestRow[] {
  const d = devs(h);
  const r = reg(h);
  return model.guests.map((g) => {
    const base = g.id.replace(/^binary_sensor\./, "").replace(/_status$/, "");
    const dev = r[g.id]?.device_id;
    const ident = (dev ? d[dev]?.identifiers ?? [] : []).map((x) => x[1]).find((x) => /_(container|qemu|vm)_\d+$/.test(x)) ?? "";
    const m = ident.match(/_(container|qemu|vm)_(\d+)$/);
    const du = num(h, `sensor.${base}_disk_usage`);
    const dmax = num(h, `sensor.${base}_max_disk_usage`);
    return {
      base,
      name: g.name,
      vmid: m?.[2] ?? "",
      kind: m ? (m[1] === "container" ? "LXC" : "VM") : "",
      on: g.on,
      cpu: g.cpu,
      mem: g.mem,
      memGb: num(h, `sensor.${base}_memory_usage`),
      disk: du !== undefined && dmax ? (du / dmax) * 100 : undefined,
      diskTxt: du !== undefined && dmax ? `${fmt(du, 1)} / ${fmt(dmax, 0)} GiB` : "—",
      up: uptime(h, `sensor.${base}_uptime`),
      netIn: num(h, `sensor.${base}_network_input`),
      netOut: num(h, `sensor.${base}_network_output`),
    };
  });
}

let pveSort: "cpu" | "mem" | "disk" | "id" = "cpu";

function proxmoxView(c: DetailCtx): TemplateResult {
  const h = c.hass;
  const p = (c.config.proxmox ?? {});
  const sib = siblings(h, p.cpu);
  const memGb = num(h, pick(sib, /_memory_usage$/));
  const memMax = num(h, pick(sib, /_max_memory_usage$/));
  const du = num(h, pick(sib, /_disk_usage$/));
  const dmax = num(h, pick(sib, /_max_disk_usage$/));
  const cores = num(h, pick(sib, /_max_cpu$/));
  const lastBackup = st(h, pick(sib, /_last_backup$/))?.state;
  const backupBad = st(h, pick(sib, /_backup_status$/))?.state === "on";
  const host = c.model.report?.updates.find((u) => u.id === "host");
  const rows = guestRows(h, c.model);
  const sorted = [...rows].sort((a, b) =>
    pveSort === "id" ? Number(a.vmid) - Number(b.vmid) : ((pveSort === "cpu" ? b.cpu : pveSort === "mem" ? b.mem : b.disk) ?? -1) - ((pveSort === "cpu" ? a.cpu : pveSort === "mem" ? a.mem : a.disk) ?? -1)
  );
  const on = rows.filter((x) => x.on).length;
  const storage = (c.model.report?.checks ?? [])
    .filter((x) => x.id.startsWith("store_") || x.id === "lvm_thin" || x.id === "rootfs")
    .filter((x) => !isNaN(parseFloat(String(x.value))))
    .sort((a, b) => parseFloat(String(b.value)) - parseFloat(String(a.value)));
  const lb = lastBackup && !NO_VALUE.has(lastBackup) ? new Date(lastBackup) : undefined;
  const th = (k: typeof pveSort, label: string) =>
    html`<button class="th ${pveSort === k ? "on" : ""}" @click=${(e: Event) => { e.stopPropagation(); pveSort = k; c.onExpand(c.expanded); }}>${label}${pveSort === k && k !== "id" ? " ↓" : ""}</button>`;
  return html`
    <div class="dgrid">
      ${metric("CPU", `${fmt(num(h, p.cpu))}%`, cores ? `${fmt(cores)} nuclee` : "")}
      ${metric("RAM", `${fmt(num(h, p.memory))}%`, memGb !== undefined && memMax ? `${fmt(memGb, 1)} / ${fmt(memMax, 1)} GiB` : "", (num(h, p.memory) ?? 0) >= 90 ? "warn" : "")}
      ${metric("Disk root", du !== undefined && dmax ? `${fmt((du / dmax) * 100)}%` : "—", du !== undefined && dmax ? `${fmt(du)} / ${fmt(dmax)} GiB` : "")}
      ${metric("Uptime", uptime(h, pick(sib, /_uptime$/)), host?.installed ? `PVE ${host.installed}` : "")}
      ${!pick(sib, /_last_backup$/) ? nothing : metric("Ultimul backup", lb ? lb.toLocaleDateString("ro-RO", { day: "2-digit", month: "2-digit" }) + " " + lb.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" }) : "—", backupBad ? "cu erori" : "OK", backupBad ? "crit" : "ok")}
    </div>
    ${blockHead("mdi:server", "Guest-uri", "live", `${on}/${rows.length} pornite`, on === rows.length ? "ok" : "warn")}
    <div class="gtable">
      <div class="gh">${th("id", "ID")}<span>Nume</span>${th("cpu", "CPU")}${th("mem", "RAM")}${th("disk", "Disk")}</div>
      ${sorted.map((g) => {
        const open = c.expanded === g.base;
        const reqKey = `${g.on ? "restart_guest" : "start_guest"}:${g.vmid}`;
        return html`<div class="gr ${open ? "open" : ""} ${g.on ? "" : "off"}" @click=${(e: Event) => { e.stopPropagation(); c.onExpand(open ? "" : g.base); }}>
            <span class="gid">${g.vmid}</span>
            <span class="gname"><span class="dot ${g.on ? "ok" : "crit"}"></span>${g.name}<span class="gk">${g.kind}</span></span>
            <span>${g.on ? `${fmt(g.cpu)}%` : "—"}</span>
            <span class=${(g.mem ?? 0) >= 90 ? "warn" : ""}>${g.on ? `${fmt(g.mem)}%` : "—"}</span>
            <span class=${(g.disk ?? 0) >= 90 ? "warn" : ""}>${g.disk !== undefined ? `${fmt(g.disk)}%` : "—"}</span>
          </div>
          ${open
            ? html`<div class="gx">
                ${row("Stare", pill(g.on ? "ok" : "crit", g.on ? "pornit" : "oprit"))}
                ${row("Uptime", g.up)}
                ${row("RAM", g.memGb !== undefined ? `${fmt(g.memGb, 2)} GiB (${fmt(g.mem)}%)` : "—")}
                ${row("Disk", g.diskTxt)}
                ${row("Rețea (total)", g.netIn !== undefined ? `↓ ${fmt(g.netIn, 1)} GiB · ↑ ${fmt(g.netOut, 1)} GiB` : "—")}
                ${g.vmid && g.vmid !== "112"
                  ? html`<div class="gx-act">
                      ${c.requested.has(reqKey)
                        ? html`<span class="muted">cerut · aprobi pe telefon</span>`
                        : html`<button class="btn sm" @click=${(e: Event) => { e.stopPropagation(); c.onRequest(g.on ? "restart_guest" : "start_guest", g.vmid); }}>
                            <ha-icon icon=${g.on ? "mdi:restart" : "mdi:play"}></ha-icon>${g.on ? "Repornește" : "Pornește"}
                          </button>
                          <span class="muted">${g.on ? "cere aprobare pe telefon" : ""}</span>`}
                    </div>`
                  : nothing}
              </div>`
            : nothing}`;
      })}
    </div>
    ${storage.length
      ? html`${blockHead("mdi:database", "Stocare", "08:00", "")}
          <div class="dbars">${storage.map((s) => bar(chipLabel(s), parseFloat(String(s.value)), String(s.value ?? "")))}</div>`
      : nothing}
  `;
}

// ---------- UniFi gateways ----------
function ssidsOf(h: HomeAssistant, gwEntity?: string): { id: string; name: string; clients?: number; on: boolean }[] {
  const r = reg(h);
  const d = devs(h);
  const dev = gwEntity ? r[gwEntity]?.device_id : undefined;
  const entries = new Set(dev ? d[dev]?.config_entries ?? [] : []);
  if (!entries.size) return [];
  // One row per WLAN; UniFi sometimes leaves an old, unavailable duplicate device behind.
  const byName = new Map<string, { id: string; name: string; clients?: number; on: boolean; live: boolean }>();
  for (const [devId, dv] of Object.entries(d)) {
    if (!isWlan(dv) || !(dv.config_entries ?? []).some((e) => entries.has(e))) continue;
    const ents = Object.keys(r).filter((e) => r[e].device_id === devId);
    const sensor = ents.find((e) => e.startsWith("sensor."));
    if (!sensor) continue;
    const sw = ents.find((e) => e.startsWith("switch."));
    const name = dv.name_by_user ?? dv.name ?? sensor;
    const live = !!h.states[sensor] && !NO_VALUE.has(h.states[sensor].state);
    const item = { id: sensor, name, clients: num(h, sensor), on: st(h, sw)?.state !== "off", live };
    const prev = byName.get(name.toLowerCase());
    if (!prev || (!prev.live && live)) byName.set(name.toLowerCase(), item);
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
}

interface SiteDev { id: string; name: string; state?: string; clients?: number; upd?: string }

function siteDevicesOf(h: HomeAssistant, gwClients?: string): SiteDev[] {
  const r = reg(h);
  const d = devs(h);
  const dev = gwClients ? r[gwClients]?.device_id : undefined;
  const entries = new Set(dev ? d[dev]?.config_entries ?? [] : []);
  if (!entries.size) return [];
  return Object.keys(r)
    .filter((id) => r[id].platform === "unifi" && /^sensor\..+_clients$/.test(id) && r[id].device_id !== dev)
    .filter((id) => {
      const dv = d[r[id].device_id ?? ""];
      return !isWlan(dv) && (dv?.config_entries ?? []).some((e) => entries.has(e));
    })
    .map((id) => {
      const sib = siblings(h, id);
      const upd = pick(sib, /^update\./);
      return {
        id,
        name: cleanName(h, id, /\s*clients$/i),
        state: st(h, pick(sib, /^sensor\..+_state$/))?.state,
        clients: num(h, id),
        upd: upd ? st(h, upd)?.state : undefined,
      };
    })
    .sort((a, b) => Number(sevOf(a.state) === "ok") - Number(sevOf(b.state) === "ok") || a.name.localeCompare(b.name));
}

const devTab: Record<string, string> = {};

/** Firmware state with Update button, plus Restart. */
function fwBar(c: DetailCtx, sib: string[]): TemplateResult {
  const h = c.hass;
  const updId = pick(sib, /^update\./);
  const upd = st(h, updId);
  const installed = upd?.attributes.installed_version as string | undefined;
  const latest = upd?.attributes.latest_version as string | undefined;
  const updating = !!upd?.attributes.in_progress;
  const restartId = pick(sib, /^button\..+_restart$/);
  const pressed = (id?: string) => !!id && c.pressed.has(id);
  if (!updId && !restartId) return html``;
  return html`<div class="fw">
      <span>${installed ? `Firmware ${installed}` : "Firmware necunoscut"}</span>
      ${updating || pressed(updId)
        ? html`<span class="pill warn">se actualizează…</span>`
        : upd?.state === "on" && updId
        ? html`<button class="btn sm warnb" @click=${(e: Event) => { e.stopPropagation(); c.onPress(updId, "update"); }}>
            <ha-icon icon="mdi:download"></ha-icon>Actualizează la ${latest}
          </button>`
        : updId && installed
        ? html`<span class="pill ok">La zi</span>`
        : nothing}
      ${restartId
        ? pressed(restartId)
          ? html`<span class="pill warn">repornește…</span>`
          : html`<button class="btn sm" @click=${(e: Event) => { e.stopPropagation(); c.onPress(restartId, "button"); }}>
              <ha-icon icon="mdi:restart"></ha-icon>Repornește
            </button>`
        : nothing}
    </div>`;
}

/** The PoE port whose popup is open (entity id of its power sensor). */
let portPopup = "";

/**
 * WiFi clients of an access point, from the UniFi client trackers (attributes ap_mac / essid / radio),
 * matched by the AP's MAC in the device registry. Empty for switches and gateways without clients.
 */
function apClientsTpl(h: HomeAssistant, clientsId: string): TemplateResult | typeof nothing {
  const r = reg(h);
  const dev = r[clientsId]?.device_id;
  const mac = (dev ? devs(h)[dev]?.connections ?? [] : []).find((x) => x[0] === "mac")?.[1]?.toLowerCase();
  if (!mac) return nothing;
  const cl = Object.keys(h.states)
    .filter((e) => e.startsWith("device_tracker.") && r[e]?.platform === "unifi")
    .map((e) => h.states[e])
    .filter((s) => s.state === "home" && !s.attributes.is_wired && String(s.attributes.ap_mac ?? "").toLowerCase() === mac);
  if (!cl.length) return nothing;
  const BAND: Record<string, string> = { ng: "2.4 GHz", na: "5 GHz", "6e": "6 GHz" };
  const bands = (l: typeof cl) => {
    const m = new Map<string, number>();
    for (const s of l) { const k = BAND[String(s.attributes.radio)] ?? String(s.attributes.radio ?? "?"); m.set(k, (m.get(k) ?? 0) + 1); }
    return [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => `${k}: ${n}`).join(" · ");
  };
  const bySsid = new Map<string, typeof cl>();
  for (const s of cl) { const k = String(s.attributes.essid ?? "?"); bySsid.set(k, [...(bySsid.get(k) ?? []), s]); }
  return html`${blockHead("mdi:wifi", "Clienți WiFi", "live", bands(cl))}
    ${[...bySsid].sort((a, b) => a[0].localeCompare(b[0])).map(([ssid, l]) =>
      row(ssid, html`<span title=${l.map((s) => String(s.attributes.friendly_name ?? s.entity_id)).sort().join("\n")}>${l.length} ${l.length === 1 ? "client" : "clienți"}<span class="muted"> · ${bands(l)}</span></span>`)
    )}`;
}

/** A UniFi switch or access point: state, firmware, PoE ports, LED. */
function devicePanel(c: DetailCtx, clientsId: string): TemplateResult {
  const h = c.hass;
  const sib = siblings(h, clientsId);
  const state = st(h, pick(sib, /^sensor\..+_state$/))?.state;
  const cpu = num(h, pick(sib, /_cpu_utilization$/));
  const mem = num(h, pick(sib, /_memory_utilization$/));
  const t = temp(h, pick(sib, /_temperature$/));
  const clients = num(h, clientsId);
  const suffix = (e: string) => Number(e.match(/_(\d+)$/)?.[1] ?? 1);
  const poe = sib
    .filter((e) => /^sensor\..+_poe_power(_\d+)?$/.test(e))
    .sort((a, b) => suffix(a) - suffix(b))
    .map((e, i) => {
      const sfx = e.match(/_poe_power(_\d+)?$/)?.[1] ?? "";
      const stem = e.slice(7).replace(/_poe_power(_\d+)?$/, "");
      const has = (id: string) => (sib.includes(id) ? id : undefined);
      const poeSw = has(`switch.${stem}_poe${sfx}`);
      const portSw = has(`switch.${stem}${sfx}`);
      return {
        id: e,
        n: i + 1,
        w: num(h, e),
        cycle: has(`button.${stem}_power_cycle${sfx}`),
        poeSw,
        portSw,
        speed: has(`sensor.${stem}_link_speed${sfx}`),
        poeOn: poeSw ? st(h, poeSw)?.state !== "off" : true,
        portOn: portSw ? st(h, portSw)?.state !== "off" : true,
      };
    });
  const poeSpeedIds = new Set(poe.map((p) => p.speed).filter(Boolean));
  const speeds = sib
    .filter((e) => /^sensor\..+_link_speed(_\d+)?$/.test(e) && !/poe_in/.test(e) && !!h.states[e] && !poeSpeedIds.has(e))
    .sort((a, b) => suffix(a) - suffix(b));
  const spd = (id?: string) => {
    const v = num(h, id);
    return v === undefined ? "—" : !v ? "neconectat" : v >= 1000 ? `${fmt(v / 1000, v % 1000 ? 1 : 0)} Gbps` : `${fmt(v)} Mbps`;
  };
  const led = pick(sib, /^light\..+_led$/);
  const ledOn = st(h, led)?.state === "on";
  const live = (p: (typeof poe)[number]) => p.poeOn && p.portOn;
  const total = poe.reduce((a, p) => a + (live(p) ? p.w ?? 0 : 0), 0);
  const active = poe.filter((p) => live(p) && (p.w ?? 0) > 0.05).length;
  const open = poe.find((p) => p.id === portPopup);
  const dId = reg(h)[clientsId]?.device_id;
  const devName = (dId ? devs(h)[dId]?.name_by_user ?? devs(h)[dId]?.name : undefined) ?? "";
  const sev = sevOf(state);
  const pressed = (id?: string) => !!id && c.pressed.has(id);
  return html`
    ${fwBar(c, sib)}
    <div class="dgrid">
      ${metric("Stare", sev === "ok" ? "Online" : stateLabel(state ?? "offline"), `uptime ${uptime(h, pick(sib, /_uptime$/))}`, sev)}
      ${cpu !== undefined ? metric("CPU", `${fmt(cpu)}%`) : nothing}
      ${mem !== undefined ? metric("RAM", `${fmt(mem)}%`) : nothing}
      ${t !== undefined ? metric("Temp", `${fmt(t)} °C`) : nothing}
      ${metric("Clienți", fmt(clients))}
      ${poe.length ? metric("PoE total", `${fmt(total, 1)} W`, `${active} / ${poe.length} porturi active`) : nothing}
    </div>
    ${poe.length
      ? html`${blockHead("mdi:flash", "Porturi PoE", "live", "apasă pe un port")}
          <div class="poe">${poe.map(
            (p) => html`<div class="pp ${live(p) && (p.w ?? 0) > 0.05 ? "on" : ""}" role="button" tabindex="0"
              @click=${(e: Event) => { e.stopPropagation(); portPopup = p.id; c.onExpand(c.expanded); }}>
              <span class="pp-l"><b>Port ${p.n}</b> <span class="muted">${live(p) && p.w !== undefined ? `${fmt(p.w, 1)} W` : "—"}</span>
                ${!p.portOn ? html`<span class="pill crit">port oprit</span>` : !p.poeOn ? html`<span class="pill">PoE oprit</span>` : nothing}</span>
              ${p.cycle && live(p)
                ? pressed(p.cycle)
                  ? html`<span class="pill warn">reset…</span>`
                  : html`<button class="icon-btn sm" title="Power cycle port ${p.n}" aria-label="Power cycle port ${p.n}"
                      @click=${(e: Event) => { e.stopPropagation(); c.onPress(p.cycle!, "button"); }}><ha-icon icon="mdi:power-cycle"></ha-icon></button>`
                : nothing}
            </div>`
          )}</div>
          ${open
            ? html`<div class="pop-ov" @click=${(e: Event) => { e.stopPropagation(); portPopup = ""; c.onExpand(c.expanded); }}>
                <div class="pop" role="dialog" aria-label="Port ${open.n}" @click=${(e: Event) => e.stopPropagation()}>
                  <div class="pop-h">
                    <div><b>Port ${open.n}</b><span class="muted">${devName}</span></div>
                    <button class="icon-btn sm" aria-label="Închide" @click=${(e: Event) => { e.stopPropagation(); portPopup = ""; c.onExpand(c.expanded); }}>
                      <ha-icon icon="mdi:close"></ha-icon></button>
                  </div>
                  <div class="dgrid">
                    ${metric("Consum", live(open) && open.w !== undefined ? `${fmt(open.w, 1)} W` : "—")}
                    ${metric("Viteză", open.speed ? spd(open.speed) : "—", open.speed ? "" : "senzor indisponibil")}
                  </div>
                  ${open.poeSw
                    ? html`<div class="pop-r"><span>PoE (alimentare)<small>alimentează dispozitivul din port</small></span>
                        <ha-switch .checked=${open.poeOn} @change=${(e: Event) => { e.stopPropagation(); c.onPress(open.poeSw!, "switch"); }}></ha-switch></div>`
                    : nothing}
                  ${open.portSw
                    ? html`<div class="pop-r"><span>Port activ<small>oprit = fără date și fără PoE</small></span>
                        <ha-switch .checked=${open.portOn} @change=${(e: Event) => { e.stopPropagation(); c.onPress(open.portSw!, "switch"); }}></ha-switch></div>`
                    : nothing}
                  ${open.cycle
                    ? html`<div class="pop-r"><span>Power cycle<small>taie alimentarea câteva secunde</small></span>
                        ${pressed(open.cycle)
                          ? html`<span class="pill warn">reset…</span>`
                          : html`<button class="btn sm" ?disabled=${!live(open)} @click=${(e: Event) => { e.stopPropagation(); c.onPress(open.cycle!, "button"); }}>
                              <ha-icon icon="mdi:power-cycle"></ha-icon>Repornește</button>`}</div>`
                    : nothing}
                </div>
              </div>`
            : nothing}
          ${speeds.length || poeSpeedIds.size
            ? nothing
            : html`<div class="muted">Viteza pe port nu apare: senzorii de link speed ai dispozitivului sunt dezactivați în HA. Dacă îi activezi, apar aici automat.</div>`}`
      : nothing}
    ${speeds.length
      ? html`${blockHead("mdi:ethernet", "Viteză porturi", "live", "")}
          ${speeds.map((e, i) => {
            const v = num(h, e);
            return row(`Port ${i + 1}`, v ? (v >= 1000 ? `${fmt(v / 1000, v % 1000 ? 1 : 0)} Gbps` : `${fmt(v)} Mbps`) : html`<span class="muted">neconectat</span>`);
          })}`
      : nothing}
    ${apClientsTpl(h, clientsId)}
    ${led
      ? html`${blockHead("mdi:led-on", "LED", "", "")}
          ${row("LED dispozitiv", html`<button class="btn sm" @click=${(e: Event) => { e.stopPropagation(); c.onPress(led, "light"); }}>${ledOn ? "Pornit" : "Oprit"}</button>`)}`
      : nothing}
  `;
}

function gatewayView(c: DetailCtx, g: GatewayCfg, withLatency: boolean): TemplateResult {
  const h = c.hass;
  const sib = siblings(h, g.clients ?? g.cpu);
  const state = st(h, g.status)?.state;
  const ports = sib
    .filter((e) => /^sensor\..+_port_\d+_link_speed$/.test(e))
    .sort((a, b) => Number(a.match(/_port_(\d+)_/)![1]) - Number(b.match(/_port_(\d+)_/)![1]));
  const lat = withLatency ? sib.filter((e) => /_wan_latency$/.test(e) && !!h.states[e]) : [];
  const ssids = ssidsOf(h, g.clients);
  const others = siteDevicesOf(h, g.clients);
  const t = temp(h, g.temp);
  const sel = devTab[c.view ?? ""] ?? "";
  const gw = wanInfo(st(h, g.wan));
  const gwDev = reg(h)[g.clients ?? ""]?.device_id;
  const gwName = (gwDev ? devs(h)[gwDev]?.name_by_user ?? devs(h)[gwDev]?.name : undefined) ?? c.title ?? "Gateway";
  const tabs = [{ id: "", name: gwName, state }, ...others.map((d) => ({ id: d.id, name: d.name, state: d.state }))];
  const tabBar = others.length
    ? html`<div class="dtabs">${tabs.map(
        (t) => html`<button class="dtab ${sel === t.id ? "on" : ""}" @click=${(e: Event) => { e.stopPropagation(); devTab[c.view ?? ""] = t.id; c.onExpand(c.expanded); }}>
          <span class="dot ${sevOf(t.state)}"></span>${t.name}
        </button>`
      )}</div>`
    : nothing;
  if (sel && others.some((d) => d.id === sel)) return html`${tabBar}${devicePanel(c, sel)}`;
  return html`
    ${tabBar}
    ${fwBar(c, sib)}
    <div class="dgrid">
      ${g.status && h.states[g.status]
        ? metric("Stare", state && OK_STATES.has(state) ? "Online" : stateLabel(state ?? "offline"), `uptime ${uptime(h, pick(sib, /_uptime$/))}`, sevOf(state))
        : pick(sib, /_uptime$/)
        ? metric("Uptime", uptime(h, pick(sib, /_uptime$/)))
        : nothing}
      ${num(h, g.cpu) !== undefined ? metric("CPU", `${fmt(num(h, g.cpu))}%`) : nothing}
      ${num(h, pick(sib, /_memory_utilization$/)) !== undefined ? metric("RAM", `${fmt(num(h, pick(sib, /_memory_utilization$/)))}%`) : nothing}
      ${t !== undefined ? metric("Temp CPU", `${fmt(t)} °C`, "", t >= 85 ? "warn" : "") : nothing}
      ${num(h, g.clients) !== undefined ? metric("Clienți", fmt(num(h, g.clients))) : nothing}
    </div>
    <div class="dcols">
    ${lat.length
      ? html`<div class="dsec">${blockHead("mdi:web", "Latență WAN", "live", "")}
          ${lat.map((e) => row(cleanName(h, e, /\s*WAN latency$/i), `${fmt(num(h, e))} ms`))}</div>`
      : nothing}
    ${ports.length
      ? html`<div class="dsec">${blockHead("mdi:ethernet", "Porturi", "live", "")}
          ${ports.map((e) => {
            const n = e.match(/_port_(\d+)_/)![1];
            const v = num(h, e);
            return row(`Port ${n}`, v ? (v >= 1000 ? `${fmt(v / 1000, v % 1000 ? 1 : 0)} Gbps` : `${fmt(v)} Mbps`) : html`<span class="muted">neconectat</span>`);
          })}</div>`
      : nothing}
    ${ssids.length
      ? html`<div class="dsec">${blockHead("mdi:wifi", "Rețele WiFi", "live", "")}
          ${ssids.map((s) => row(s.name, !s.on ? html`<span class="muted">oprită</span>` : s.clients === undefined ? html`<span class="muted">indisponibil</span>` : `${fmt(s.clients)} ${s.clients === 1 ? "client" : "clienți"}`))}</div>`
      : nothing}
    </div>
    ${gw ? wanBlocks(c, gw, g, true) : nothing}
  `;
}

export function detailView(v: DetailView, c: DetailCtx): TemplateResult {
  deviceCfg = c.config.devices ?? {};
  if (v === "internet") return internetView(c);
  if (v === "proxmox") return proxmoxView(c);
  if (v === "gateway") return gatewayView({ ...c, view: v, title: c.title || "UCG Ultra" }, (c.config.gateway ?? {}), false);
  return gatewayView({ ...c, view: v, title: c.title || "Gateway" }, (c.config.remote ?? {}), true);
}

/** Subtitle under the window title. */
export function detailSub(v: DetailView, c: { hass: HomeAssistant; config: HomelabCardConfig; model: Model }): string {
  if (v === "proxmox") {
    const host = c.model.report?.updates.find((u) => u.id === "host");
    const p = (c.config.proxmox ?? {});
    const up = uptime(c.hass, pick(siblings(c.hass, p.cpu), /_uptime$/));
    return [host?.installed ? `PVE ${host.installed}` : "", up !== "—" ? `uptime ${up}` : "", host?.note ?? ""].filter(Boolean).join(" · ");
  }
  if (v === "gateway" || v === "remote") {
    const g = v === "gateway" ? (c.config.gateway ?? {}) : (c.config.remote ?? {});
    const s = c.hass.states[g.status ?? ""]?.state;
    const up = uptime(c.hass, pick(siblings(c.hass, g.clients ?? g.cpu), /_uptime$/));
    const st = !g.status || !c.hass.states[g.status] ? "" : s && OK_STATES.has(s) ? "online" : stateLabel(s ?? "offline");
    return [st, up !== "—" ? `uptime ${up}` : ""].filter(Boolean).join(" · ") || (c.model.tiles.find((x) => x.key === v)?.sub ?? "");
  }
  return c.model.tiles.find((x) => x.key === v)?.sub ?? "";
}

export { requestAction };
