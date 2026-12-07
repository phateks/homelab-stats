import { LitElement, html, nothing, css, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { HomeAssistant } from "custom-card-helpers";
import { REPORT_GROUPS } from "./types";
import { decideAction, Model, requestAction, shortWhen } from "./model";
import { tokens, shared } from "./styles";
import { agyTpl, cleanBtnTpl, CleanCtl, firmwareRowTpl, reportVerdict, verdictTpl, blockHead, updateRowTpl, updatesSummary, checkChip, groupChecks, guestChip, historyRowTpl, historyTpl, netChip, pendingTpl, problemTpl, streak, tileTpl } from "./render";
import { HomelabCardConfig, isActionable, worst } from "./types";
import { DETAIL_ICONS, DETAIL_TITLES, DetailView, detailSub, detailView, internetHistoryIds } from "./details";

export type DialogTab = "live" | "problems" | "history" | "actions";

/**
 * Details popup, appended to document.body by the card (so it is not clipped by the
 * dashboard grid). Bottom sheet on phones, centred dialog on tablet/laptop.
 */
@customElement("homelab-stats-dialog")
export class HomelabStatsDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @property({ attribute: false }) public model!: Model;
  @property({ reflect: true, type: Boolean }) public light = false;
  @state() public tab: DialogTab = "live";
  @property({ attribute: false }) public config: HomelabCardConfig = { type: "" } as HomelabCardConfig;
  /** When set, the dialog shows one tile's window instead of the tabs. */
  @state() public view: DetailView | "" = "";
  @state() private expanded = "";
  @state() private pressed: Set<string> = new Set();
  @state() private hist: Record<string, number[]> = {};
  private histFor = "";
  @state() private sent: Record<string, string> = {};
  @state() private requested: Set<string> = new Set();

  static styles = [
    tokens,
    shared,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, sans-serif));
        font-variant-numeric: tabular-nums;
        color: var(--hc-txt);
      }
      .backdrop { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.55); animation: fade 0.15s ease-out; }
      .dlg {
        position: relative;
        width: min(920px, 94vw);
        max-height: 88vh;
        display: flex;
        flex-direction: column;
        background: var(--ha-card-background, var(--card-background-color, #16202c));
        border: 1px solid var(--hc-border);
        border-radius: var(--hc-radius);
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
        overflow: hidden;
        container-type: inline-size;
        container-name: hs-dialog;
        animation: pop 0.16s ease-out;
      }
      @media (max-width: 640px) {
        :host { align-items: flex-end; }
        .dlg { width: 100vw; max-height: 92vh; border-radius: var(--hc-radius) var(--hc-radius) 0 0; animation: up 0.2s ease-out; }
      }
      @keyframes fade { from { opacity: 0; } }
      @keyframes pop { from { opacity: 0; transform: scale(0.97); } }
      @keyframes up { from { transform: translateY(40px); opacity: 0; } }
      .head { display: flex; align-items: center; gap: 10px; padding: 12px 14px 8px; }
      .head .t { font-size: 16px; font-weight: 600; color: var(--hc-title); }
      .head .sub { font-size: 11.5px; color: var(--hc-sub); }
      .head .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
      .icon-btn { background: none; border: none; color: var(--hc-sub); cursor: pointer; padding: 6px; border-radius: 10px; display: flex; }
      .icon-btn:hover { background: var(--hc-surface-hi); color: var(--hc-txt); }
      .badge { cursor: default; }
      .tabs { display: flex; gap: 6px; padding: 0 14px 10px; border-bottom: 1px solid var(--hc-line); overflow-x: auto; }
      .tabs button {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-sub);
        background: var(--hc-surface); border: 1px solid transparent; border-radius: 999px;
        padding: 5px 12px; cursor: pointer; white-space: nowrap;
      }
      .tabs button.on { color: var(--hc-accent); border-color: color-mix(in srgb, var(--hc-accent) 45%, transparent); background: color-mix(in srgb, var(--hc-accent) 12%, transparent); }
      .tabs .n { margin-left: 5px; color: var(--hc-crit); }
      .body { padding: 12px 14px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; }
      .cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
      @container hs-dialog (min-width: 480px) { .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
      @container hs-dialog (min-width: 700px) {
        .cols { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .probs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .span { grid-column: 1 / -1; }
      }
      .chips.wide { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); }
      .empty { color: var(--hc-sub); font-size: 13px; padding: 6px 2px; }
      .pends { display: flex; flex-direction: column; gap: 6px; }
      .reboot {
        display: flex; align-items: center; gap: 10px; justify-content: space-between; margin-top: 8px;
        padding: 8px 10px; border-radius: 11px; font-size: 12px;
        background: color-mix(in srgb, var(--hc-warn) 9%, transparent);
        border: 1px solid color-mix(in srgb, var(--hc-warn) 35%, transparent);
      }
      .detail .dgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; }
      .dm { background: var(--hc-surface); border-radius: 11px; padding: 8px 10px; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .dm-l { font-size: 11.5px; color: var(--hc-sub); }
      .dm-v { font-size: 17px; font-weight: 600; color: var(--hc-title); }
      .dm-v.ok { color: var(--hc-ok); } .dm-v.warn { color: var(--hc-warn); } .dm-v.crit { color: var(--hc-crit); }
      .dm-s { font-size: 11px; color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .drow { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 12.5px; padding: 6px 2px; border-bottom: 1px solid var(--hc-line); }
      .drow > span:last-child { text-align: right; }
      .pill { font-size: 11px; font-weight: 600; padding: 2px 9px; border-radius: 999px; background: var(--hc-surface-hi); white-space: nowrap; }
      .pill.ok { color: var(--hc-ok); background: color-mix(in srgb, var(--hc-ok) 14%, transparent); }
      .pill.warn { color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 14%, transparent); }
      .pill.crit { color: var(--hc-crit); background: color-mix(in srgb, var(--hc-crit) 14%, transparent); }
      .fw { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; font-weight: 600; }
      .fw > span:first-child { margin-right: auto; }
      .dchart-wrap { position: relative; padding: 14px 0 16px; background: var(--hc-surface); border-radius: 11px; }
      .dchart { display: block; width: 100%; height: 80px; }
      .ax { position: absolute; font-size: 10.5px; color: var(--hc-sub); }
      .ax-top { top: 2px; left: 8px; } .ax-bot { bottom: 18px; left: 8px; }
      .ax-l { bottom: 2px; left: 8px; } .ax-r { bottom: 2px; right: 8px; }
      .legend { display: flex; gap: 12px; flex-wrap: wrap; font-size: 11.5px; color: var(--hc-sub); align-items: center; }
      .legend i { display: inline-block; width: 10px; height: 3px; border-radius: 2px; margin-right: 5px; vertical-align: middle; }
      .gtable { display: flex; flex-direction: column; }
      .gh, .gr { display: grid; grid-template-columns: 42px minmax(0, 1fr) 52px 52px 52px; gap: 6px; align-items: center; font-size: 12.5px; padding: 6px 2px; }
      .gh { color: var(--hc-sub); font-size: 11.5px; border-bottom: 1px solid var(--hc-line); }
      .gh .th { font: inherit; color: inherit; background: none; border: none; padding: 0; cursor: pointer; text-align: left; }
      .gh .th.on { color: var(--hc-accent); }
      .gr { border-bottom: 1px solid var(--hc-line); cursor: pointer; }
      .gr:hover, .gr.open { background: var(--hc-surface); }
      .gr.off { color: var(--hc-sub); }
      .gr .warn { color: var(--hc-warn); }
      .gid { color: var(--hc-sub); }
      .gname { display: flex; align-items: center; gap: 6px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .gname .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--hc-ok); }
      .gname .dot.crit { background: var(--hc-crit); }
      .gk { font-size: 10.5px; color: var(--hc-sub); }
      .gx { padding: 4px 10px 10px 50px; background: var(--hc-surface); border-bottom: 1px solid var(--hc-line); }
      .gx-act { display: flex; gap: 10px; align-items: center; margin-top: 8px; }
      .dtabs { display: flex; gap: 6px; flex-wrap: wrap; }
      .dtab {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-sub); background: var(--hc-surface);
        border: 1px solid var(--hc-line); border-radius: 999px; padding: 5px 12px; cursor: pointer; display: flex; align-items: center; gap: 7px;
      }
      .dtab.on { color: var(--hc-accent); border-color: color-mix(in srgb, var(--hc-accent) 55%, transparent); background: color-mix(in srgb, var(--hc-accent) 12%, transparent); }
      .dtab .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--hc-ok); }
      .dtab .dot.warn { background: var(--hc-warn); } .dtab .dot.crit { background: var(--hc-crit); }
      .poe { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 8px; }
      .pp { display: flex; justify-content: space-between; align-items: center; gap: 6px; background: var(--hc-surface); border-radius: 10px; padding: 6px 6px 6px 10px; font-size: 12.5px; }
      .pp.on b { color: var(--hc-ok); }
      .pp { cursor: pointer; }
      .pp:hover { outline: 1px solid var(--hc-line); }
      .pp-l { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; min-width: 0; }
      .pop-ov {
        position: absolute; inset: 0; z-index: 5; background: rgba(0, 0, 0, 0.45); border-radius: inherit;
        display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .pop {
        width: min(360px, 100%); background: var(--ha-card-background, var(--card-background-color, #16202c)); border: 1px solid var(--hc-line); border-radius: 16px;
        padding: 14px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 12px 40px rgba(0, 0, 0, 0.45);
      }
      .pop-h { display: flex; justify-content: space-between; align-items: flex-start; }
      .pop-h b { display: block; font-size: 15px; }
      .pop-r { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; padding: 6px 0; border-top: 1px solid var(--hc-line); }
      .pop-r small { display: block; font-size: 11.5px; color: var(--hc-sub); }
      .icon-btn.sm { width: 28px; height: 28px; --mdc-icon-size: 17px; }
      .dcols { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px 18px; }
      @container hs-dialog (min-width: 700px) { .dcols { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .dsec { display: flex; flex-direction: column; min-width: 0; }
      .dbars { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 8px 14px; }
      .dbar-h { display: flex; justify-content: space-between; font-size: 12px; }
      .to-general {
        font: inherit; font-size: 12.5px; font-weight: 600; color: var(--hc-accent); background: none; border: none;
        display: flex; align-items: center; gap: 6px; padding: 8px 2px 0; cursor: pointer; align-self: flex-end;
      }
      @media (max-width: 640px) {
        .gh, .gr { grid-template-columns: 34px minmax(0, 1fr) 44px 44px 44px; }
        .gx { padding-left: 12px; }
      }
      @media (max-width: 640px) {
        .hrow { grid-template-columns: 8px 64px minmax(0, 1fr) minmax(0, 0.8fr); }
        .hrow-res { display: none; }
      }
    `,
  ];

  connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this.onKey);
  }
  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this.onKey);
  }
  private onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") this.close();
  };
  private close() {
    this.dispatchEvent(new CustomEvent("closed"));
  }

  protected updated(): void {
    // latency + WAN traffic history, for the Internet window and the gateway windows with a WAN monitor
    const v = this.view;
    if ((v === "internet" || v === "remote" || v === "gateway") && this.histFor !== v) {
      this.histFor = v;
      void this.loadHistory(internetHistoryIds(this.hass, this.config));
    }
  }

  private async loadHistory(ids: string[]) {
    try {
      const res = await this.hass.callWS<Record<string, Array<{ s: string }>>>({
        type: "history/history_during_period",
        start_time: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const out: Record<string, number[]> = {};
      for (const id of ids) {
        const v = (res[id] ?? []).map((p) => parseFloat(p.s)).filter((x) => !isNaN(x));
        const n = 96;
        out[id] = v.length <= n ? v : Array.from({ length: n }, (_, i) => {
          const c = v.slice(Math.floor((i * v.length) / n), Math.floor(((i + 1) * v.length) / n));
          return c.reduce((a, b) => a + b, 0) / c.length;
        });
      }
      this.hist = out;
    } catch (e) {
      console.debug("homelab-stats-dialog: history failed", e);
    }
  }

  private async press(entity: string, domain: "button" | "update" | "light" | "switch") {
    this.pressed = new Set([...this.pressed, entity]);
    try {
      await this.hass.callService(domain, domain === "button" ? "press" : domain === "light" || domain === "switch" ? "toggle" : "install", { entity_id: entity });
      if (domain === "light" || domain === "switch") {
        const p = new Set(this.pressed);
        p.delete(entity);
        this.pressed = p;
        return;
      }
    } catch (e) {
      console.error("homelab-stats-dialog: press failed", e);
      const p = new Set(this.pressed);
      p.delete(entity);
      this.pressed = p;
    }
    window.setTimeout(() => {
      const p = new Set(this.pressed);
      p.delete(entity);
      this.pressed = p;
    }, 120000);
  }

  private renderDetail(v: DetailView): TemplateResult {
    const m = this.model;
    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div class="dlg sev-${m.tiles.find((t) => t.key === v)?.status ?? "ok"}" role="dialog" aria-modal="true" aria-label=${DETAIL_TITLES[v]}>
        <div class="head">
          <ha-icon icon=${DETAIL_ICONS[v]} style="color:var(--st)"></ha-icon>
          <div class="grow">
            <span class="t">${m.tiles.find((t) => t.key === v)?.label ?? DETAIL_TITLES[v]}</span>
            <span class="sub">${detailSub(v, { hass: this.hass, config: this.config, model: m })}</span>
          </div>
          <button class="icon-btn" aria-label="Închide" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        <div class="body detail">
          ${detailView(v, {
            hass: this.hass,
            config: this.config,
            model: m,
            history: this.hist,
            expanded: this.expanded,
            requested: this.requested,
            pressed: this.pressed,
            onExpand: (id) => { this.expanded = id; this.requestUpdate(); },
            onRequest: (a, g) => void this.doRequest(a, g),
            onPress: (e, d) => void this.press(e, d),
          })}
          <button class="to-general" @click=${(e: Event) => { e.stopPropagation(); this.view = ""; this.tab = m.pending.length ? "actions" : "problems"; }}>
            <ha-icon icon="mdi:clipboard-text-outline"></ha-icon>Raport, acțiuni, istoric<ha-icon icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
      </div>
    `;
  }

  private async doRequest(action: string, arg: string) {
    const key = `${action}:${arg}`;
    this.requested = new Set([...this.requested, key]);
    try {
      await requestAction(this.hass, action, arg);
    } catch (e) {
      console.error("homelab-stats-dialog: request failed", e);
      const r = new Set(this.requested);
      r.delete(key);
      this.requested = r;
    }
  }

  protected render(): TemplateResult | typeof nothing {
    const m = this.model;
    if (!m) return nothing;
    if (this.view) return this.renderDetail(this.view);
    const parts: string[] = [];
    if (m.nCrit) parts.push(`${m.nCrit} ${m.nCrit === 1 ? "eroare" : "erori"}`);
    if (m.nWarn) parts.push(`${m.nWarn} ${m.nWarn === 1 ? "atenționare" : "atenționări"}`);
    if (m.pending.length) parts.push(`${m.pending.length} de aprobat`);
    const tabs: [DialogTab, string, number][] = [
      ["live", "Live", 0],
      ["problems", "Probleme și raport", m.problems.length],
      ...(m.hasActions || m.agy ? ([["actions", "Acțiuni", m.pending.length]] as [DialogTab, string, number][]) : []),
      ["history", "Istoric", 0],
    ];
    return html`
      <div class="backdrop" @click=${this.close}></div>
      <div class="dlg sev-${m.sev}" role="dialog" aria-modal="true" aria-label=${m.title}>
        <div class="head">
          <ha-icon icon="mdi:server-network" style="color:var(--st)"></ha-icon>
          <div class="grow">
            <span class="t">${m.title}</span>
            <span class="sub">${m.report ? `verificare zilnică ${m.reportWhen.text}` : "fără raport zilnic"}</span>
          </div>
          <span class="badge"><ha-icon icon=${m.nCrit ? "mdi:alert-octagon" : m.nWarn ? "mdi:alert" : "mdi:check-circle"}></ha-icon>${parts.join(" · ") || "Totul ok"}</span>
          <button class="icon-btn" aria-label="Închide" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon></button>
        </div>
        <div class="tabs" role="tablist">
          ${tabs.map(
            ([k, l, n]) => html`<button role="tab" aria-selected=${String(this.tab === k)} class=${this.tab === k ? "on" : ""} @click=${() => (this.tab = k)}>
              ${l}${n ? html`<span class="n">${n}</span>` : nothing}
            </button>`
          )}
        </div>
        <div class="body">${this.tab === "live"
          ? this.live(m)
          : this.tab === "problems"
          ? this.problems(m)
          : this.tab === "actions"
          ? this.actions(m)
          : this.history(m)}</div>
      </div>
    `;
  }

  private live(m: Model): TemplateResult {
    const liveProbs = m.problems.filter((p) => p.source === "live");
    const on = m.guests.filter((g) => g.on).length;
    return html`
      <div class="tiles">${m.tiles.map((t) => tileTpl(t))}</div>
      ${liveProbs.length ? html`<div class="probs">${liveProbs.map((p) => problemTpl(p))}</div>` : nothing}
      <div class="cols">
        <div class="span">
          ${blockHead("mdi:server", "Guest-uri Proxmox", "live", m.guests.length ? `${on}/${m.guests.length} pornite` : "", on === m.guests.length ? "ok" : "warn")}
          ${m.guests.length
            ? html`<div class="chips wide">${m.guests.map((g) => guestChip(g, true))}</div>`
            : html`<div class="empty">Nu găsesc guest-uri din integrarea Proxmox VE.</div>`}
        </div>
        <div class="span">
          ${blockHead("mdi:access-point-network", "Rețea UniFi", "live", m.unifi.length ? `${m.unifi.length} dispozitive și rețele` : "")}
          ${m.unifi.length
            ? html`<div class="chips wide">${m.unifi.map((d) => netChip(d, true))}</div>`
            : html`<div class="empty">Nu găsesc senzori de clienți din integrarea UniFi.</div>`}
        </div>
      </div>
    `;
  }

  private problems(m: Model): TemplateResult {
    const r = m.report;
    const live = m.problems.filter((p) => p.source === "live");
    const liveNote = live.length ? `Separat, acum: ${live.map((p) => `${p.title} ${p.value ?? ""}`.trim()).join(", ")}` : "";
    return html`
      ${r ? verdictTpl(reportVerdict(r), m.reportWhen.text, liveNote) : nothing}
      ${m.problems.length
        ? html`<div class="probs">${m.problems.map((p) => problemTpl(p))}</div>`
        : r ? nothing : html`<div class="empty">Nicio problemă acum.</div>`}
      ${r
        ? html`<div class="cols">
            ${REPORT_GROUPS.map((g) => {
              const items = groupChecks(g, r.checks);
              if (!items.length) return nothing;
              const bad = items.filter((c) => c.status !== "ok").length;
              return html`<div>
                ${blockHead(g.icon, g.title, "08:00", bad ? `${bad} ${bad === 1 ? "problemă" : "probleme"}` : `${items.length}/${items.length} ok`, worst(items))}
                <div class="chips">${items.map((c) => checkChip(c))}</div>
              </div>`;
            })}
          </div>`
        : nothing}
    `;
  }

  private async decide(id: string, decision: "approve" | "ignore", ev: Event) {
    ev.stopPropagation();
    this.sent = { ...this.sent, [id]: decision };
    try {
      await decideAction(this.hass, id, decision);
    } catch (e) {
      console.error("homelab-stats-dialog: decision failed", e);
      const { [id]: _, ...rest } = this.sent;
      this.sent = rest;
    }
  }

  private async request(action: string, arg: string, ev: Event) {
    ev.stopPropagation();
    const key = `${action}:${arg}`;
    this.requested = new Set([...this.requested, key]);
    try {
      await requestAction(this.hass, action, arg);
    } catch (e) {
      console.error("homelab-stats-dialog: request failed", e);
      const r = new Set(this.requested);
      r.delete(key);
      this.requested = r;
    }
  }

  private updates(m: Model): TemplateResult | typeof nothing {
    const list = m.report?.updates ?? [];
    if (!list.length && !m.firmware.length) return nothing;
    const pendKeys = new Set(m.pending.map((p) => `${p.action}:${p.arg ?? ""}`));
    const host = list.find((u) => u.id === "host");
    const sorted = [...list].sort((x, y) => Number(isActionable(y)) - Number(isActionable(x)));
    return html`<div>
      ${blockHead("mdi:update", "Update-uri", "", updatesSummary(list, m.firmware.length), list.some(isActionable) || m.firmware.length ? "warn" : "ok")}
      <div class="urows">
        ${m.firmware.map((f) => firmwareRowTpl(f, this.pressed.has(f.entity), (id, e) => { e.stopPropagation(); void this.press(id, "update"); }))}
        ${sorted.map((u) => {
          const key = `${u.id === "host" ? "update_host" : "update_ct"}:${u.id === "host" ? "" : u.id}`;
          return updateRowTpl(u, this.requested.has(key), pendKeys.has(key), (a, g, e) => this.request(a, g, e),
            pendKeys.has(`rollback_ct:${u.id}`) ? "pending" : this.requested.has(`rollback_ct:${u.id}`) ? "requested" : "idle");
        })}
      </div>
      ${host?.reboot_needed
        ? html`<div class="reboot">
            <span>Proxmox are un kernel nou instalat și trebuie repornit. Restart-ul oprește HA, Frigate și restul câteva minute.</span>
            ${pendKeys.has("reboot_host:")
              ? html`<span class="muted">de aprobat</span>`
              : this.requested.has("reboot_host:")
              ? html`<span class="muted">cerut…</span>`
              : html`<button class="btn sm warnb" @click=${(e: Event) => this.request("reboot_host", "", e)}>
                  <ha-icon icon="mdi:restart"></ha-icon>Repornește Proxmox
                </button>`}
          </div>`
        : nothing}
      <div class="muted" style="margin-top:6px">
        Fiecare update cere aprobare. Înainte de update se face un snapshot al containerului (cel mult 2 păstrate); la Frigate se salvează config-ul și baza de date, iar dacă noua versiune nu pornește revine singur. Dacă ceva nu merge, apasă „Revino” pe rândul lui (apare 7 zile după update, cere aprobare).
      </div>
    </div>`;
  }

  /** When the card asked for a cleanup (0 = not asked); cleared by the pending item or the result. */
  @state() private cleanAskedAt = 0;

  private cleanCtl(m: Model): CleanCtl {
    const last = m.history.find((h) => h.action === "cleanup" && h.ok && !h.ignored_by);
    const lastAt = last ? Date.parse(last.ts) : 0;
    const onRequest = (e: Event) => {
      this.cleanAskedAt = Date.now();
      void this.request("cleanup", "all", e);
    };
    if (m.pending.some((p) => p.action === "cleanup")) return { state: "pending", onRequest, last };
    // asked from the card, no answer from Proxmox yet (give up after 2 min so the button comes back)
    if (this.cleanAskedAt > lastAt && Date.now() - this.cleanAskedAt < 120_000) return { state: "requested", onRequest, last };
    // just done: no button for an hour, so it isn't approved twice by mistake
    if (last && Date.now() - lastAt < 3_600_000) return { state: "done", onRequest, last };
    return { state: "idle", onRequest, last };
  }

  private actions(m: Model): TemplateResult {
    const a = m.agy;
    const clean = this.cleanCtl(m);
    return html`
      ${blockHead("mdi:wrench-clock", "De aprobat", "", m.pending.length ? `${m.pending.length}` : "nimic", m.pending.length ? "warn" : "ok")}
      ${m.pending.length
        ? html`<div class="pends">${m.pending.map((p) => pendingTpl(p, this.sent[p.id], (id, d, e) => this.decide(id, d, e), true))}</div>`
        : html`<div class="empty">Nicio acțiune nu așteaptă aprobarea ta.</div>`}
      ${this.updates(m)}
      ${a
        ? html`<div>
            ${blockHead("mdi:robot-outline", "Ultima analiză agy", "", shortWhen(a.ts), a.status === "ok" ? "" : "warn")}
            ${agyOld(a, m) ? html`<div class="muted">Făcută înaintea ultimei verificări (${m.reportWhen.text}); poate fi depășită.</div>` : nothing}
            <div class=${agyOld(a, m) ? "agy old" : ""}>${agyTpl(a, m.allowed.some((x) => x.action === "cleanup") ? clean : undefined)}</div>
          </div>`
        : nothing}
      ${m.allowed.some((x) => x.action === "cleanup")
        ? html`<div>
            ${blockHead("mdi:broom", "Întreținere")}
            <div class="maint">
              <span>Curățenie pe Proxmox și în containere: cache apt, jurnale, loguri vechi, kernel-uri vechi. Cere aprobare.</span>
              ${cleanBtnTpl(clean)}
            </div>
          </div>`
        : nothing}
      <div>
        ${blockHead("mdi:history", "Acțiuni executate", "", m.history.length ? `ultimele ${m.history.length}` : "")}
        ${m.history.length
          ? html`<div class="hrows">${m.history.map((h) => historyRowTpl(h))}</div>`
          : html`<div class="empty">Încă nicio acțiune.</div>`}
      </div>
      ${m.allowed.length
        ? html`<div class="muted">
            Permise: ${m.allowed.map((x) => `${x.action}${x.arg && x.arg !== "-" ? ` <${x.arg}>` : ""} (${x.policy === "safe" ? "automat" : "cu aprobare"})`).join(" · ")}.
            Propunerile lui agy cer mereu aprobare.
          </div>`
        : nothing}
    `;
  }

  private history(m: Model): TemplateResult {
    const h = m.report?.history ?? [];
    if (!h.length) return html`<div class="empty">Istoricul apare după primele rapoarte zilnice.</div>`;
    return html`
      ${blockHead("mdi:calendar-check-outline", "Ultimele rapoarte zilnice", "08:00", streak(h))}
      ${historyTpl(h)}
      ${historyTpl([...h].reverse(), true)}
      <div class="muted">Rapoartele complete sunt pe Proxmox în /var/log/homelab-check (30 de zile).</div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "homelab-stats-dialog": HomelabStatsDialog;
  }
}

function agyOld(a: { ts?: string }, m: Model): boolean {
  const ra = a.ts ? Date.parse(a.ts) : NaN;
  const rr = m.report?.ts ? Date.parse(m.report.ts) : NaN;
  return !isNaN(ra) && !isNaN(rr) && ra < rr;
}
