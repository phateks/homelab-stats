import { LitElement, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { HomeAssistant, fireEvent } from "custom-card-helpers";
import { DEFAULTS, HomelabCardConfig } from "./types";

const ent = (name: string, domain = "sensor") => ({ name, selector: { entity: { domain } } });

const SCHEMA = [
  { name: "entity", required: true, selector: { entity: { domain: "sensor" } } },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "actions_entity", selector: { entity: { domain: "sensor" } } },
      { name: "agy_entity", selector: { entity: { domain: "sensor" } } },
    ],
  },
  {
    type: "grid",
    name: "",
    schema: [
      { name: "title", selector: { text: {} } },
      { name: "stale_hours", selector: { number: { min: 1, max: 168, mode: "box", unit_of_measurement: "h" } } },
      { name: "blocks", selector: { number: { min: 0, max: 8, mode: "box" } } },
      { name: "height", selector: { number: { min: 120, max: 2000, step: 10, mode: "box", unit_of_measurement: "px" } } },
      { name: "width", selector: { number: { min: 200, max: 3000, step: 10, mode: "box", unit_of_measurement: "px" } } },
      { name: "sparklines", selector: { boolean: {} } },
      {
        name: "theme",
        selector: {
          select: {
            mode: "dropdown",
            options: [
              { value: "auto", label: "Automat (tema HA)" },
              { value: "dark", label: "Întunecat" },
              { value: "light", label: "Luminos" },
            ],
          },
        },
      },
    ],
  },
  { name: "ignore", selector: { entity: { multiple: true } } },
  { type: "expandable", name: "internet", title: "Internet", schema: [ent("latency"), ent("status")] },
  {
    type: "expandable",
    name: "proxmox",
    title: "Proxmox",
    schema: [ent("cpu"), ent("memory"), ent("status", "binary_sensor")],
  },
  {
    type: "expandable",
    name: "gateway",
    title: "Gateway principal (UniFi)",
    schema: [{ name: "name", selector: { text: {} } }, ent("temp"), ent("cpu"), ent("clients"), ent("status")],
  },
  {
    type: "expandable",
    name: "remote",
    title: "Site la distanță (UniFi)",
    schema: [{ name: "name", selector: { text: {} } }, ent("temp"), ent("cpu"), ent("clients"), ent("status")],
  },
];

const LABELS: Record<string, string> = {
  entity: "Senzor raport zilnic (homelab-check)",
  title: "Titlu",
  actions_entity: "Senzor acțiuni (runbook)",
  agy_entity: "Senzor analiză agy",
  stale_hours: "Raport vechi după",
  theme: "Temă",
  latency: "Latență WAN",
  status: "Stare",
  cpu: "CPU",
  memory: "RAM (%)",
  temp: "Temperatură",
  clients: "Clienți",
  name: "Nume afișat",
  blocks: "Blocuri în plus (masonry)",
  height: "Înălțime fixă (opțional)",
  ignore: "Ignoră (guest-uri / dispozitive UniFi)",
  width: "Lățime fixă (opțional)",
  sparklines: "Grafice 24h în dale",
};

@customElement("homelab-stats-card-editor")
export class HomelabStatsCardEditor extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: HomelabCardConfig;

  public setConfig(config: HomelabCardConfig): void {
    this.config = config;
  }

  protected render() {
    if (!this.hass || !this.config) return nothing;
    const c = this.config;
    const data = {
      title: DEFAULTS.title,
      actions_entity: DEFAULTS.actions_entity,
      agy_entity: DEFAULTS.agy_entity,
      blocks: DEFAULTS.blocks,
      sparklines: DEFAULTS.sparklines,
      stale_hours: DEFAULTS.stale_hours,
      theme: "auto",
      ...c,
      internet: { ...DEFAULTS.internet, ...c.internet },
      proxmox: { ...DEFAULTS.proxmox, ...c.proxmox },
      gateway: { ...DEFAULTS.gateway, ...c.gateway },
      remote: { ...DEFAULTS.remote, ...c.remote },
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${data}
      .schema=${SCHEMA}
      .computeLabel=${(s: { name: string }) => LABELS[s.name] ?? s.name}
      @value-changed=${this.changed}
    ></ha-form>`;
  }

  private changed(ev: CustomEvent) {
    const v = { ...ev.detail.value } as HomelabCardConfig & Record<string, unknown>;
    if (v.title === DEFAULTS.title) delete v.title;
    if (v.actions_entity === DEFAULTS.actions_entity || !v.actions_entity) delete v.actions_entity;
    if (v.agy_entity === DEFAULTS.agy_entity || !v.agy_entity) delete v.agy_entity;
    if (v.stale_hours === DEFAULTS.stale_hours) delete v.stale_hours;
    if (v.theme === "auto") delete v.theme;
    if (v.blocks === DEFAULTS.blocks) delete v.blocks;
    if (v.height === undefined || v.height === null || v.height === "") delete v.height;
    if (v.width === undefined || v.width === null || v.width === "") delete v.width;
    if (Array.isArray(v.ignore) && !v.ignore.length) delete v.ignore;
    if (v.sparklines === DEFAULTS.sparklines) delete v.sparklines;
    // Store only the keys that differ from the defaults, so the YAML stays short.
    for (const k of ["internet", "proxmox", "gateway", "remote"] as const) {
      const def = DEFAULTS[k] as Record<string, string>;
      const cur = (v[k] ?? {}) as Record<string, string>;
      const diff: Record<string, string> = {};
      for (const [kk, vv] of Object.entries(cur)) if (vv && vv !== def[kk]) diff[kk] = vv;
      if (Object.keys(diff).length) (v as Record<string, unknown>)[k] = diff;
      else delete v[k];
    }
    fireEvent(this, "config-changed", { config: v });
  }
}
