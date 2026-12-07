import { LitElement, html, nothing, TemplateResult, PropertyValues, css } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { HomeAssistant } from "custom-card-helpers";
import { CARD_VERSION, Check, DEFAULTS, HomelabCardConfig, isActionable, REPORT_GROUPS } from "./types";
import { decideAction, Model, ModelBuilder, requestAction } from "./model";
import { tokens, shared, cardStyles, cardExtra } from "./styles";
import {
  blockHead,
  checkChip,
  chipTpl,
  guestChip,
  historyTpl,
  netChip,
  pendingTpl,
  problemTpl,
  updateRowTpl,
  updatesSummary,
  firmwareRowTpl,
  reportSummaryChips,
  storageBars,
  streak,
  tileTpl,
  reportVerdict,
} from "./render";
import "./dialog";
import type { HomelabStatsDialog, DialogTab } from "./dialog";
import type { DetailView } from "./details";
import { resolveConfig, ResolvedConfig } from "./resolve";

/* eslint-disable no-console */
console.info(
  `%c HOMELAB-STATS-CARD %c v${CARD_VERSION} `,
  "color:#16243a;background:#4ecdc4;font-weight:700;border-radius:4px 0 0 4px;padding:2px 6px;",
  "color:#4ecdc4;background:#16243a;font-weight:700;border-radius:0 4px 4px 0;padding:2px 6px;"
);

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "homelab-stats-card",
  name: "Homelab Stats Card",
  description: "Compact homelab card: internet, Proxmox, UniFi gateways live, daily health-check report, details popup.",
  preview: true,
  documentationURL: "https://github.com/phateks/homelab-stats",
});

const SPARK_REFRESH_MS = 10 * 60 * 1000;
const SPARK_POINTS = 48;
/** Problems shown in the card when it has no fixed height (masonry). */
const MASONRY_MAX_PROBLEMS = 6;
/** Chips shown in the guest / UniFi blocks before they grow into spare space. */
const GROW_BASE = 6;
/** Default Sections height (rows), same as getGridOptions(). */
const GRID_DEFAULT_ROWS = 6;

@customElement("homelab-stats-card")
export class HomelabStatsCard extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private config!: HomelabCardConfig;
  @state() private sparks: Record<string, number[]> = {};
  /** Decisions sent from this card, until the runbook sensor drops the item. */
  @state() private sent: Record<string, string> = {};
  /** Update requests sent from the card ("action:arg"), until a pending item shows up. */
  @state() private requested: Set<string> = new Set();

  private model?: Model;
  private dialog?: HomelabStatsDialog;
  private ro?: ResizeObserver;
  private raf = 0;
  private sparkTimer?: number;
  private sparkFetchedAt = 0;
  private deepLinkChecked = false;

  public static styles = [
    tokens,
    shared,
    cardStyles,
    cardExtra,
    css`
      .problems.compact-probs .prob-detail,
      .problems.compact-probs .prob-effects { display: none; }
      .problems.compact-probs .prob { padding: 5px 9px; }
      .problems.compact-probs .prob > ha-icon { grid-row: auto; margin: 0; --mdc-icon-size: 15px; }
      :host([nospark]) .spark { display: none; }
      :host([nosub]) .tile-sub { display: none; }
      :host([mini]) .title-sub, :host([mini]) .footer { display: none; }
      :host([mini]) ha-card { padding: 9px 10px; gap: 7px; }
      :host([mini]) .title-icon { width: 28px; height: 28px; border-radius: 9px; }
      :host([mini]) .tile { padding: 6px 9px; }
      :host([mini]) .tile-val { font-size: 16px; }
      :host([mini]) .tile .bar { margin-top: 4px; }
    `,
  ];

  public static async getConfigElement() {
    await import("./editor");
    return document.createElement("homelab-stats-card-editor");
  }

  public static getStubConfig(): HomelabCardConfig {
    return { type: "custom:homelab-stats-card", entity: DEFAULTS.entity };
  }

  public setConfig(config: HomelabCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    this.config = { ...config };
  }

  public getCardSize(): number {
    return 4;
  }

  /** Sections grid: 12 columns wide by default; give it more rows and it fills them. */
  public getGridOptions() {
    return { columns: 12, rows: GRID_DEFAULT_ROWS, min_columns: 6, min_rows: 3 };
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.ro = new ResizeObserver(() => this.scheduleLayout());
    this.ro.observe(this);
    window.addEventListener("location-changed", this.checkDeepLink);
    this.sparkTimer = window.setInterval(() => this.fetchSparks(true), SPARK_REFRESH_MS);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.ro?.disconnect();
    window.removeEventListener("location-changed", this.checkDeepLink);
    if (this.sparkTimer) clearInterval(this.sparkTimer);
    cancelAnimationFrame(this.raf);
  }

  /** Config with defaults and auto-detected entities filled in (cached per registry). */
  private get rc(): ResolvedConfig {
    return resolveConfig(this.hass, this.config);
  }

  protected shouldUpdate(changed: PropertyValues): boolean {
    if (changed.has("config") || changed.has("sparks") || changed.has("sent") || changed.has("requested")) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    if (!old || !this.config) return true;
    if (old.themes !== this.hass.themes) return true;
    const watched = new ModelBuilder(this.hass, this.rc).watched();
    return watched.some((id) => old.states[id] !== this.hass.states[id]);
  }

  protected willUpdate(): void {
    if (this.hass && this.config) this.model = new ModelBuilder(this.hass, this.rc).build();
    const ids = new Set((this.model?.pending ?? []).map((p) => p.id));
    if (Object.keys(this.sent).some((k) => !ids.has(k))) {
      this.sent = Object.fromEntries(Object.entries(this.sent).filter(([k]) => ids.has(k)));
    }
  }

  /** ?homelab=actions (or #homelab-actions) in the URL opens the popup on the Actions tab — used by the phone notifications. */
  private checkDeepLink = () => {
    if (!this.model || !this.isConnected) return;
    const url = new URL(window.location.href);
    const tab = url.searchParams.get("homelab") ?? (url.hash.startsWith("#homelab-") ? url.hash.slice(9) : null);
    if (!tab) return;
    url.searchParams.delete("homelab");
    if (url.hash.startsWith("#homelab-")) url.hash = "";
    window.history.replaceState(window.history.state, "", url.toString());
    const t = (["live", "problems", "history", "actions"] as const).find((x) => x === tab) ?? "actions";
    this.openDialog(t);
  };

  /** Firmware updates started from the card (update.install), shown as "se actualizează…". */
  private fwBusy = new Set<string>();

  private async installFirmware(entity: string, e: Event) {
    e.stopPropagation();
    this.fwBusy = new Set([...this.fwBusy, entity]);
    this.requestUpdate();
    try {
      await this.hass.callService("update", "install", { entity_id: entity });
    } catch (err) {
      console.error("homelab-stats-card: firmware install failed", err);
      const b = new Set(this.fwBusy);
      b.delete(entity);
      this.fwBusy = b;
      this.requestUpdate();
    }
  }

  private async request(action: string, arg: string, ev: Event) {
    ev.stopPropagation();
    const key = `${action}:${arg}`;
    this.requested = new Set([...this.requested, key]);
    window.setTimeout(() => {
      const r = new Set(this.requested);
      r.delete(key);
      this.requested = r;
    }, 60000);
    try {
      await requestAction(this.hass, action, arg);
    } catch (e) {
      console.error("homelab-stats-card: request failed", e);
      const r = new Set(this.requested);
      r.delete(key);
      this.requested = r;
    }
  }

  private async decide(id: string, decision: "approve" | "ignore", ev: Event) {
    ev.stopPropagation();
    this.sent = { ...this.sent, [id]: decision };
    try {
      await decideAction(this.hass, id, decision);
    } catch (e) {
      console.error("homelab-stats-card: decision failed", e);
      const { [id]: _, ...rest } = this.sent;
      this.sent = rest;
    }
  }

  protected updated(): void {
    const theme = this.config?.theme ?? "auto";
    const dark =
      theme === "auto"
        ? (this.hass?.themes as { darkMode?: boolean } | undefined)?.darkMode !== false
        : theme === "dark";
    this.toggleAttribute("light", !dark);
    if (this.dialog && this.model) {
      this.dialog.hass = this.hass;
      this.dialog.model = this.model;
      this.dialog.light = !dark;
    }
    this.fetchSparks(false);
    this.scheduleLayout();
    if (!this.deepLinkChecked && this.model) {
      this.deepLinkChecked = true;
      setTimeout(this.checkDeepLink, 300);
    }
  }

  // ---------- sparklines (24h history from the recorder) ----------
  private sparkIds(): string[] {
    if (this.config.sparklines === false || !this.model) return [];
    return this.model.tiles.map((t) => t.spark).filter((x): x is string => !!x && !!this.hass.states[x]);
  }

  private async fetchSparks(force: boolean) {
    const ids = this.sparkIds();
    if (!ids.length || !this.hass?.callWS) return;
    if (!force && Date.now() - this.sparkFetchedAt < SPARK_REFRESH_MS) return;
    this.sparkFetchedAt = Date.now();
    try {
      const start = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
      const res = await this.hass.callWS<Record<string, Array<{ s: string; lu: number }>>>({
        type: "history/history_during_period",
        start_time: start,
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const out: Record<string, number[]> = {};
      for (const id of ids) {
        const vals = (res[id] ?? []).map((p) => parseFloat(p.s)).filter((v) => !isNaN(v));
        out[id] = downsample(vals, SPARK_POINTS);
      }
      this.sparks = out;
    } catch (e) {
      console.debug("homelab-stats-card: history fetch failed", e);
    }
  }

  // ---------- adaptive layout ----------
  private scheduleLayout() {
    cancelAnimationFrame(this.raf);
    this.raf = requestAnimationFrame(() => this.layoutPass());
  }

  /**
   * Decide what fits, always in the same order.
   *
   * Masonry (the card sets its own height): tiles + `blocks` extra blocks.
   *
   * Sections grid (the dashboard gives a fixed height): start with everything and,
   * while the content overflows, apply these steps one by one:
   *   1. hide extra blocks, lowest priority first (cameras, history, storage,
   *      report summary, UniFi, guests) — problems stay
   *   2. hide the 24h sparklines
   *   3. problems as one-line rows (no details / effects)
   *   4. fewer problem rows, replaced by "+N probleme (k critice)"
   *   5. hide the secondary line in the tiles
   *   6. mini mode: smaller tiles, no subtitle, no footer
   *   7. hide the problems block (the badge still shows the count)
   */
  private layoutPass() {
    const root = this.renderRoot as ShadowRoot;
    const card = root.querySelector("ha-card") as HTMLElement | null;
    const fill = root.querySelector(".fill") as HTMLElement | null;
    if (!card || !fill) return;
    const blocks = [...fill.children] as HTMLElement[];
    const probBlock = fill.querySelector(".blk.problems") as HTMLElement | null;
    const pendBlock = fill.querySelector(".blk.pending") as HTMLElement | null;
    const probItems = [...fill.querySelectorAll(".probs > .prob")] as HTMLElement[];
    const moreRow = fill.querySelector(".probs > .prob-more") as HTMLElement | null;

    const fixedHeight = this.applyGridHeight();

    // reset to "everything shown" (growable blocks start with their first chips)
    blocks.forEach((b) => (b.hidden = false));
    const growBlocks = blocks.filter((b) => b.classList.contains("grow"));
    growBlocks.forEach((b) => this.setGrow(b, GROW_BASE));
    probItems.forEach((p) => (p.hidden = false));
    probBlock?.classList.remove("compact-probs");
    for (const a of ["nospark", "nosub", "mini"]) this.removeAttribute(a);
    this.setMoreRow(moreRow, []);

    // Height imposed from outside? Collapse the card to its natural height (no
    // blocks); in masonry the host follows it, in a grid cell it does not.
    fill.style.display = "none";
    card.style.flex = "none";
    const naturalH = card.getBoundingClientRect().height;
    const hostH = this.getBoundingClientRect().height;
    card.style.flex = "";
    fill.style.display = "";
    const sized = fixedHeight || Math.abs(hostH - naturalH) > 2;
    this.toggleAttribute("sized", sized);

    if (sized) {
      const over = () => card.scrollHeight > card.clientHeight + 1 || fill.scrollHeight > fill.clientHeight + 1;
      const steps: Array<() => void> = [];
      for (const b of [...blocks].reverse()) if (b !== probBlock && b !== pendBlock) steps.push(() => (b.hidden = true));
      steps.push(() => this.setAttribute("nospark", ""));
      if (probBlock) steps.push(() => probBlock.classList.add("compact-probs"));
      for (let i = probItems.length - 1; i >= 1; i--) {
        steps.push(() => {
          probItems[i].hidden = true;
          this.setMoreRow(moreRow, probItems.slice(i));
        });
      }
      steps.push(() => this.setAttribute("nosub", ""));
      steps.push(() => this.setAttribute("mini", ""));
      if (probBlock) steps.push(() => (probBlock.hidden = true));
      if (pendBlock) steps.push(() => (pendBlock.hidden = true));
      for (const step of steps) {
        if (!over()) break;
        step();
      }
      // Space left over: let the visible lists (guests, UniFi) show more chips.
      for (const b of growBlocks) {
        if (b.hidden || over()) continue;
        const total = b.querySelectorAll(".chips > div:not(.grow-more)").length;
        let n = GROW_BASE;
        while (n < total) {
          this.setGrow(b, n + 1);
          if (over()) {
            this.setGrow(b, n);
            break;
          }
          n++;
        }
      }
    } else {
      const want = Math.max(0, this.config.blocks ?? DEFAULTS.blocks);
      let shown = 0;
      for (const b of blocks) {
        if (b === probBlock || b === pendBlock) continue;
        b.hidden = shown >= (probBlock ? Math.max(0, want - 1) : want);
        if (!b.hidden) shown++;
      }
      probItems.forEach((p, i) => (p.hidden = i >= MASONRY_MAX_PROBLEMS));
      this.setMoreRow(moreRow, probItems.slice(MASONRY_MAX_PROBLEMS));
    }

    const hiddenBlocks = blocks.filter((b) => b.hidden && b !== probBlock).length;
    void pendBlock;
    const hiddenProbs = probBlock?.hidden ? probItems.length : probItems.filter((p) => p.hidden).length;
    const moreN = root.querySelector(".more-n");
    if (moreN) moreN.textContent = hiddenBlocks + hiddenProbs ? `+${hiddenBlocks + hiddenProbs} în detalii` : "detalii";
  }

  /**
   * In a Sections dashboard HA does not always hand the cell height down to the card
   * element (the cell just clips it). Compute it from the card's grid_options.rows and
   * the section row size, and give the host that height explicitly.
   * rows: "auto" ("Fit height to content") and masonry views keep the natural height.
   */
  /** Returns true when the card got a fixed height (config height or Sections rows). */
  private applyGridHeight(): boolean {
    const w = cssLen(this.config.width);
    this.style.width = w ?? "";
    this.style.maxWidth = w ? "100%" : "";
    this.style.marginInline = w ? "auto" : "";
    const fixed = cssLen(this.config.height);
    if (fixed) {
      if (this.style.height !== fixed) this.style.height = fixed;
      return true;
    }
    const cs = getComputedStyle(this);
    const rowH = parseFloat(cs.getPropertyValue("--row-height"));
    const cfg = this.config as unknown as {
      grid_options?: { rows?: number | string };
      layout_options?: { grid_rows?: number | string };
    };
    const cfgRows = cfg.grid_options?.rows ?? cfg.layout_options?.grid_rows;
    const inSections = rowH > 0 || typeof cfgRows === "number";
    if (!inSections || cfgRows === "auto") {
      this.style.height = "";
      return false;
    }
    const rows = Number(cfgRows ?? GRID_DEFAULT_ROWS) || GRID_DEFAULT_ROWS;
    const rh = rowH > 0 ? rowH : 56;
    const gapVal = parseFloat(cs.getPropertyValue("--row-gap"));
    const gap = gapVal >= 0 ? gapVal : 8;
    const h = Math.round(rows * rh + (rows - 1) * gap);
    if (this.style.height !== `${h}px`) this.style.height = `${h}px`;
    return true;
  }

  /** Show the first `n` chips of a growable block, the rest as "+N". */
  private setGrow(block: HTMLElement, n: number) {
    const items = [...block.querySelectorAll(".chips > div:not(.grow-more)")] as HTMLElement[];
    // when everything but one fits, show it instead of a "+1" chip
    const shown = items.length - n <= 1 ? items.length : Math.max(0, n - 1);
    items.forEach((el, i) => (el.hidden = i >= shown));
    const more = block.querySelector(".grow-more") as HTMLElement | null;
    if (more) {
      more.hidden = shown >= items.length;
      const mn = more.querySelector(".mn");
      if (mn) mn.textContent = `+${items.length - shown}`;
    }
  }

  private setMoreRow(row: HTMLElement | null, hidden: HTMLElement[]) {
    if (!row) return;
    row.hidden = hidden.length === 0;
    const crit = hidden.filter((p) => p.classList.contains("crit")).length;
    const txt = row.querySelector(".pm-txt");
    if (txt)
      txt.innerHTML = `+${hidden.length} ${hidden.length === 1 ? "problemă" : "probleme"}${
        crit ? ` <b>(${crit} ${crit === 1 ? "critică" : "critice"})</b>` : ""
      }`;
  }

  // ---------- dialog ----------
  private openDialog(tab: DialogTab, ev?: Event, view: DetailView | "" = "") {
    ev?.stopPropagation();
    if (!this.model) return;
    if (!this.dialog) {
      const d = document.createElement("homelab-stats-dialog") as HomelabStatsDialog;
      d.addEventListener("closed", () => {
        d.remove();
        this.dialog = undefined;
      });
      this.dialog = d;
      document.body.appendChild(d);
    }
    this.dialog.hass = this.hass;
    this.dialog.model = this.model;
    this.dialog.config = this.rc;
    this.dialog.tab = tab;
    this.dialog.view = view;
    this.dialog.light = this.hasAttribute("light");
  }

  // ---------- render ----------
  protected render(): TemplateResult | typeof nothing {
    const m = this.model;
    if (!this.config || !this.hass || !m) return nothing;
    const r = m.report;
    return html`
      <ha-card class="sev-${m.sev}" @click=${() => this.openDialog("live")}>
        <div class="header">
          <div class="title-icon"><ha-icon icon="mdi:server-network"></ha-icon></div>
          <div class="title-col">
            <span class="title-text">${m.title}</span>
            <span class="title-sub ${(!r && this.hass.states[this.config.entity || DEFAULTS.entity]) || (r && m.reportWhen.stale) ? "stale" : ""}"
              >${r
                ? (() => { const v = reportVerdict(r); return html`${v.name}: <span class="vd ${v.sev}">${v.short}</span> · ${m.reportWhen.text}`; })()
                : this.hass.states[this.config.entity || DEFAULTS.entity] ? "fără raport zilnic" : "date live"}</span
            >
          </div>
          ${this.renderBadge(m)}
        </div>
        <div class="tiles">${m.tiles.map(
          (t) => html`<div class="tile-hit" role="button" tabindex="0" aria-label=${`${t.label}: detalii`}
            @click=${(e: Event) => this.openDialog("live", e, t.key as DetailView)}
            @keydown=${(e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") this.openDialog("live", e, t.key as DetailView); }}
          >${tileTpl(t, t.spark ? this.sparks[t.spark] : undefined)}</div>`
        )}</div>
        <div class="fill">${this.renderBlocks(m)}</div>
        <div class="footer">
          <span>${m.guests.length ? `${m.guests.filter((g) => g.on).length}/${m.guests.length} guest-uri pornite` : ""}</span>
          <span class="more"><span class="more-n">detalii</span><ha-icon icon="mdi:chevron-right"></ha-icon></span>
        </div>
      </ha-card>
    `;
  }

  private renderBadge(m: Model): TemplateResult {
    const parts: string[] = [];
    if (m.nCrit) parts.push(`${m.nCrit} ${m.nCrit === 1 ? "eroare" : "erori"}`);
    if (m.nWarn) parts.push(`${m.nWarn} ${m.nWarn === 1 ? "atenționare" : "atenționări"}`);
    if (m.pending.length) parts.push(`${m.pending.length} de aprobat`);
    if (!parts.length) parts.push("Totul ok");
    const icon = m.nCrit ? "mdi:alert-octagon" : m.nWarn ? "mdi:alert" : m.pending.length ? "mdi:wrench-clock" : "mdi:check-circle";
    const tab = m.pending.length ? "actions" : m.problems.length ? "problems" : "live";
    return html`<button class="badge" @click=${(e: Event) => this.openDialog(tab, e)}>
      <ha-icon icon=${icon}></ha-icon>${parts.join(" · ")}
    </button>`;
  }

  /** Blocks in priority order; layoutPass() hides what does not fit. */
  private renderBlocks(m: Model): TemplateResult[] {
    const out: TemplateResult[] = [];
    const r = m.report;
    if (m.pending.length) {
      const shown = m.pending.slice(0, 2);
      out.push(html`<div class="blk pending" data-k="pending" @click=${(e: Event) => this.openDialog("actions", e)}>
        <div class="pends">${shown.map((p) => pendingTpl(p, this.sent[p.id], (id, d, e) => this.decide(id, d, e)))}</div>
        ${m.pending.length > shown.length ? html`<div class="muted">+${m.pending.length - shown.length} în Acțiuni</div>` : nothing}
      </div>`);
    }
    if (m.problems.length) out.push(this.problemsBlock(m.problems));
    const upd = (r?.updates ?? []).filter(isActionable);
    let updBlock: TemplateResult | undefined;
    if ((r?.updates ?? []).length || m.firmware.length) {
      const pendKeys = new Set(m.pending.map((p) => `${p.action}:${p.arg ?? ""}`));
      const n = upd.length + m.firmware.length;
      const fw = m.firmware.slice(0, 4);
      updBlock = html`<div class="blk" data-k="updates">
        ${blockHead("mdi:update", "Update-uri", "", updatesSummary(r?.updates ?? [], m.firmware.length), n ? "warn" : "ok")}
        ${n
          ? html`<div class="urows">
              ${fw.map((f) => firmwareRowTpl(f, this.fwBusy.has(f.entity), (id, e) => this.installFirmware(id, e)))}
              ${upd.slice(0, Math.max(0, 4 - fw.length)).map((u) => {
                const key = `${u.id === "host" ? "update_host" : "update_ct"}:${u.id === "host" ? "" : u.id}`;
                return updateRowTpl(u, this.requested.has(key), pendKeys.has(key), (a, g, e) => this.request(a, g, e),
            pendKeys.has(`rollback_ct:${u.id}`) ? "pending" : this.requested.has(`rollback_ct:${u.id}`) ? "requested" : "idle");
              })}</div>
            ${n > 4 ? html`<div class="muted">+${n - 4} în Acțiuni</div>` : nothing}`
          : html`<div class="muted">Toate componentele sunt la zi.</div>`}
      </div>`;
    }
    // Something to install: the update list comes right after the problems, before guests and UniFi.
    const updUrgent = upd.length + m.firmware.length > 0;
    if (updBlock && updUrgent) out.push(updBlock);

    if (m.guests.length) {
      const top = m.guests.slice(0, 5);
      const on = m.guests.filter((g) => g.on).length;
      out.push(html`<div class="blk grow" data-k="guests">
        ${blockHead("mdi:server", "Guest-uri Proxmox", "live", `${on}/${m.guests.length} pornite`, on === m.guests.length ? "ok" : "warn")}
        <div class="chips">${m.guests.map((g, i) => html`<div class=${i < GROW_BASE ? "" : "xtra"}>${guestChip(g)}</div>`)}${this.moreChip()}</div>
      </div>`);
    }
    const net = m.unifi.filter(
      (d) => d.id !== this.rc.gateway.clients && d.id !== this.rc.remote.clients
    );
    if (net.length) {
      out.push(html`<div class="blk grow" data-k="unifi">
        ${blockHead("mdi:access-point-network", "Rețea UniFi", "live", "clienți")}
        <div class="chips">${net.map((d, i) => html`<div class=${i < GROW_BASE ? "" : "xtra"}>${netChip(d)}</div>`)}${this.moreChip()}</div>
      </div>`);
    }
    if (r) {
      out.push(html`<div class="blk" data-k="report">
        ${(() => { const v = reportVerdict(r); return blockHead(v.sev === "ok" ? "mdi:check-decagram" : "mdi:clipboard-alert-outline", v.name, "", `${v.short} · ${m.reportWhen.text}`, v.sev); })()}
        <div class="chips">${reportSummaryChips(r.checks)}${this.backupChip(r.checks)}</div>
      </div>`);
      if (updBlock && !updUrgent) out.push(updBlock);
      if (r.checks.some((c) => c.id.startsWith("store_"))) {
        out.push(html`<div class="blk" data-k="storage">${blockHead("mdi:harddisk", "Stocare", "08:00")}${storageBars(r.checks)}</div>`);
      }
      if (r.history.length) {
        out.push(html`<div class="blk" data-k="history">
          ${blockHead("mdi:calendar-check-outline", "Ultimele rapoarte", "", streak(r.history))}${historyTpl(r.history)}
        </div>`);
      }
      const cams = r.checks.filter((c) => c.id.startsWith("cam_") || c.id.startsWith("det_"));
      if (cams.length) {
        const svc = REPORT_GROUPS[0];
        out.push(html`<div class="blk" data-k="cams">
          ${blockHead("mdi:cctv", "Camere Frigate", "08:00")}
          <div class="chips">${cams.filter((c) => svc.match(c)).map((c) => checkChip(c))}</div>
        </div>`);
      }
    }
    return out;
  }

  /** "+N" chip; its text is set by layoutPass (no lit bindings inside). */
  private moreChip(): TemplateResult {
    return html`<div class="chip more grow-more"><span class="dot"></span><span class="chip-name mn"></span></div>`;
  }

  private backupChip(checks: Check[]) {
    const b = checks.find((c) => c.id === "vzdump");
    return b ? chipTpl("Backup", b.value, b.status) : nothing;
  }

  private problemsBlock(problems: Check[]): TemplateResult {
    return html`<div class="blk problems" data-k="problems" @click=${(e: Event) => this.openDialog("problems", e)}>
      <div class="probs">
        ${problems.map((p) =>
          p.view
            ? html`<div class="prob-hit" @click=${(e: Event) => this.openDialog("problems", e, p.view as DetailView)}>${problemTpl(p)}</div>`
            : problemTpl(p)
        )}
        <div class="prob-more" hidden><span class="pm-txt"></span><span>vezi toate ›</span></div>
      </div>
    </div>`;
  }
}

/** 420 -> "420px"; "30rem" / "50vh" stay as given; empty -> undefined. */
function cssLen(v: number | string | undefined): string | undefined {
  if (v === undefined || v === null || v === "") return undefined;
  if (typeof v === "number" || /^\d+(\.\d+)?$/.test(String(v).trim())) return `${Number(v)}px`;
  return String(v).trim();
}

function downsample(vals: number[], n: number): number[] {
  if (vals.length <= n) return vals;
  const out: number[] = [];
  const step = vals.length / n;
  for (let i = 0; i < n; i++) {
    const chunk = vals.slice(Math.floor(i * step), Math.floor((i + 1) * step));
    out.push(chunk.reduce((a, b) => a + b, 0) / chunk.length);
  }
  return out;
}
