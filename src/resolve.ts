import { HomeAssistant } from "custom-card-helpers";
import { DEFAULTS, GatewayCfg, HomelabCardConfig, InternetCfg, ProxmoxCfg } from "./types";

/**
 * Turns the user's config into the one the card draws from.
 *
 * For every entity field, in this order:
 *   1. the value set in the card's config;
 *   2. the built-in default, if that entity exists in this HA;
 *   3. what the card finds on its own: the Proxmox VE node, UniFi gateways
 *      (the busiest one is the main gateway, the next one the second site),
 *      WAN latency from the gateway or from the Ping integration.
 *
 * A tile is shown when `show` is true, or (by default) when at least one of
 * its entities exists. So a setup without a second site gets three tiles.
 */

type Reg = Record<string, { device_id?: string; platform?: string; hidden?: boolean }>;
type Devs = Record<string, { identifiers?: [string, string][]; name?: string; name_by_user?: string; model?: string; config_entries?: string[] }>;

export interface ResolvedConfig extends HomelabCardConfig {
  internet: InternetCfg & { show: boolean; auto: string[] };
  proxmox: ProxmoxCfg & { show: boolean; auto: string[] };
  gateway: GatewayCfg & { show: boolean; auto: string[] };
  remote: GatewayCfg & { show: boolean; auto: string[] };
}

const cache = new WeakMap<object, { cfg: HomelabCardConfig; out: ResolvedConfig }>();

export function resolveConfig(hass: HomeAssistant | undefined, cfg: HomelabCardConfig): ResolvedConfig {
  if (!hass) return fallback(cfg);
  // hass.states changes on every update; the registries only when devices change.
  const key = ((hass as unknown as { entities?: object }).entities ?? hass.states) as object;
  const hit = cache.get(key);
  if (hit && hit.cfg === cfg) return hit.out;
  const out = resolve(hass, cfg);
  cache.set(key, { cfg, out });
  return out;
}

function fallback(cfg: HomelabCardConfig): ResolvedConfig {
  const wrap = <T>(d: T, c?: Partial<T>) => ({ ...d, ...c, show: true, auto: [] as string[] });
  return {
    ...cfg,
    internet: wrap(DEFAULTS.internet, cfg.internet),
    proxmox: wrap(DEFAULTS.proxmox, cfg.proxmox),
    gateway: wrap(DEFAULTS.gateway, cfg.gateway),
    remote: wrap(DEFAULTS.remote, cfg.remote),
  };
}

function resolve(h: HomeAssistant, cfg: HomelabCardConfig): ResolvedConfig {
  const reg = ((h as unknown as { entities?: Reg }).entities ?? {}) as Reg;
  const devs = ((h as unknown as { devices?: Devs }).devices ?? {}) as Devs;
  const exists = (id?: string) => !!id && !!h.states[id];
  const onDevice = (dev: string) => Object.keys(reg).filter((e) => reg[e].device_id === dev && !reg[e].hidden && exists(e));
  const find = (ids: string[], re: RegExp) => ids.find((e) => re.test(e));
  const devName = (dev: string) => devs[dev]?.name_by_user ?? devs[dev]?.name ?? "";

  // ---- Proxmox VE node ----
  const nodes = Object.keys(devs).filter((d) => (devs[d].identifiers ?? []).some(([dom, id]) => dom === "proxmoxve" && /_node_/.test(id)));
  const nodeEnts = nodes.length ? onDevice(nodes[0]) : [];
  const pmxAuto: ProxmoxCfg = {
    cpu: find(nodeEnts, /^sensor\..+_cpu_usage$/),
    memory: find(nodeEnts, /^sensor\..+_memory_usage_percentage$/),
    status: find(nodeEnts, /^binary_sensor\..+_status$/),
  };

  // ---- UniFi gateways ----
  const isGateway = (dev: string, ents: string[]) =>
    /\b(UCG|UDM|UDR|UXG|USG|UDW|UCK|Dream|Gateway|Cloud Gateway)\b/i.test(`${devs[dev]?.model ?? ""} ${devs[dev]?.name ?? ""}`) ||
    ents.some((e) => /_wan_latency$/.test(e));
  const gateways = Object.keys(devs)
    .map((d) => ({ d, ents: onDevice(d) }))
    .filter(({ d, ents }) => ents.some((e) => reg[e].platform === "unifi") && isGateway(d, ents))
    .map(({ d, ents }) => {
      const clients = find(ents, /^sensor\..+_clients$/);
      const n = clients ? parseFloat(h.states[clients].state) : NaN;
      return { d, ents, clients, n: isNaN(n) ? -1 : n };
    })
    .sort((a, b) => b.n - a.n);
  const gwCfg = (g?: { d: string; ents: string[]; clients?: string }): GatewayCfg =>
    g
      ? {
          name: devName(g.d) || undefined,
          temp: find(g.ents, /_cpu_temperature$/) ?? find(g.ents, /^sensor\..+_temperature$/),
          cpu: find(g.ents, /^sensor\..+_cpu_utilization$/),
          clients: g.clients,
          status: find(g.ents, /^sensor\..+_state$/),
        }
      : {};

  // ---- Internet ----
  const gwLat = gateways.length ? gateways[0].ents.filter((e) => /_wan_latency$/.test(e)) : [];
  const pingIds = Object.keys(reg).filter((e) => reg[e].platform === "ping" && exists(e));
  const inetAuto: InternetCfg = {
    latency:
      find(gwLat, /cloudflare/) ??
      gwLat[0] ??
      find(pingIds, /^sensor\..+_round_trip_time_(average|avg)$/) ??
      find(pingIds, /^sensor\./),
    status: (gateways.length ? find(gateways[0].ents, /^sensor\..+_state$/) : undefined) ?? find(pingIds, /^binary_sensor\./),
  };

  // Field by field: explicit config, then a default that exists here, then auto.
  const pickAll = <T extends object>(def: T, user: Partial<T> | undefined, auto: Partial<T>, nameDefault?: string) => {
    const out: Record<string, unknown> = {};
    const used: string[] = [];
    let usedDefault = false;
    for (const k of new Set([...Object.keys(def), ...Object.keys(auto)])) {
      if (k === "name") continue;
      const u = (user as Record<string, unknown> | undefined)?.[k];
      const d = (def as Record<string, unknown>)[k];
      const a = (auto as Record<string, unknown>)[k];
      if (u) out[k] = u;
      else if (typeof d === "string" && exists(d)) {
        out[k] = d;
        usedDefault = true;
      } else if (a) {
        out[k] = a;
        used.push(k);
      }
    }
    const uName = (user as { name?: string } | undefined)?.name;
    const aName = (auto as { name?: string }).name;
    if ("name" in def || aName || uName) out.name = uName ?? (usedDefault || !aName ? nameDefault : aName);
    const show = (user as { show?: boolean } | undefined)?.show;
    const anyEntity = Object.entries(out).some(([k, v]) => k !== "name" && typeof v === "string" && exists(v));
    return { ...(out as T), show: show ?? anyEntity, auto: used };
  };

  // The second gateway must not be the one already used as main.
  const main = pickAll(DEFAULTS.gateway, cfg.gateway, gwCfg(gateways[0]), DEFAULTS.gateway.name);
  const rest = gateways.filter((g) => g.clients !== main.clients);
  const remote = pickAll(DEFAULTS.remote, cfg.remote, gwCfg(rest[0]), DEFAULTS.remote.name);
  if (remote.auto.length && !cfg.remote?.name && remote.name === DEFAULTS.remote.name) remote.name = "Site 2";
  if (main.auto.length && !cfg.gateway?.name && !main.name) main.name = "Gateway";

  return {
    ...cfg,
    internet: pickAll(DEFAULTS.internet, cfg.internet, inetAuto),
    proxmox: pickAll(DEFAULTS.proxmox, cfg.proxmox, pmxAuto),
    gateway: main,
    remote,
  };
}
