import { html, nothing, svg, TemplateResult } from "lit";
import type { Firmware } from "./model";
import { ActionLog, AgyResult, Check, chipLabel, Group, HistoryDay, isActionable, PendingAction, Report, REPORT_GROUPS, Sev, SEV_RANK, UpdateItem, worst } from "./types";
import { actionLabel, Guest, NetDevice, shortVer, shortWhen, Tile, stateLabel } from "./model";

/** Shared pieces used by both the card and the details dialog. */

export function tileTpl(t: Tile, spark?: number[]): TemplateResult {
  return html`<div class="tile ${t.status}">
    <div class="tile-lbl"><ha-icon icon=${t.icon}></ha-icon>${t.label}${t.badge ? html`<span class="tile-badge">${t.badge}</span>` : nothing}</div>
    <div class="tile-val ${t.valueClass ?? ""}">${t.value}${t.unit ? html`<span class="u">${t.unit}</span>` : nothing}</div>
    <div class="tile-sub">${t.sub}</div>
    ${t.sub2 ? html`<div class="tile-sub tile-sub2">${t.sub2}</div>` : nothing}
    ${t.bar !== undefined
      ? html`<div class="bar"><i style="width:${Math.min(100, Math.max(0, t.bar))}%" class=${t.bar >= 90 ? "hot" : t.bar >= 80 ? "warm" : ""}></i></div>`
      : nothing}
    ${spark && spark.length > 1 ? sparkTpl(spark, t.status) : nothing}
  </div>`;
}

export function sparkTpl(values: number[], sev: Sev): TemplateResult {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${(17 - ((v - min) / span) * 15).toFixed(2)}`).join(" ");
  return html`<svg class="spark ${sev}" viewBox="0 0 100 18" preserveAspectRatio="none" aria-hidden="true">
    ${svg`<polyline points=${pts} vector-effect="non-scaling-stroke"></polyline>`}
  </svg>`;
}

export function problemTpl(p: Check, compact = false): TemplateResult {
  return html`<div class="prob ${p.status} ${compact ? "compact" : ""}">
    <ha-icon icon=${p.status === "crit" ? "mdi:alert-octagon" : "mdi:alert"}></ha-icon>
    <span class="prob-title">${p.title}<span class="src">${p.source === "live" ? "live" : "08:00"}</span></span>
    <span class="prob-val">${p.value}</span>
    ${!compact && p.detail ? html`<span class="prob-detail">${p.detail}</span>` : nothing}
    ${!compact && p.effects?.length
      ? html`<span class="prob-effects">${p.effects.map((e) => html`<span class="eff">↳ ${e}</span>`)}</span>`
      : nothing}
  </div>`;
}

export function chipTpl(name: string, value: string, status: Sev | "" = "ok", title = ""): TemplateResult {
  return html`<div class="chip ${status}" title=${title || `${name}${value ? ": " + value : ""}`}>
    <span class="dot"></span><span class="chip-name">${name}</span>${value ? html`<span class="chip-val">${value}</span>` : nothing}
  </div>`;
}

export function guestChip(g: Guest, withMem = false): TemplateResult {
  const val = !g.on
    ? "oprit"
    : [g.cpu !== undefined ? `${g.cpu.toFixed(0)}%` : "", withMem && g.mem !== undefined ? `RAM ${g.mem.toFixed(0)}%` : ""]
        .filter(Boolean)
        .join(" · ");
  return chipTpl(g.name, val, g.on ? "ok" : "warn", `${g.name}: ${g.on ? "pornit" : "oprit"}${g.cpu !== undefined ? ` · CPU ${g.cpu.toFixed(1)}%` : ""}${g.mem !== undefined ? ` · RAM ${g.mem.toFixed(0)}%` : ""}`);
}

export function netChip(d: NetDevice, long = false): TemplateResult {
  const clients = d.clients !== undefined ? (long ? `${d.clients.toFixed(0)} clienți` : d.clients.toFixed(0)) : "";
  return chipTpl(
    d.name,
    d.status === "ok" ? clients : stateLabel(d.state ?? "offline"),
    d.status,
    `${d.name}: ${d.status === "ok" ? `${d.clients ?? "?"} clienți` : stateLabel(d.state ?? "offline")}`
  );
}

export function chipValue(c: Check): string {
  if (c.id === "smart_all") return c.value;
  if (c.id.startsWith("smart_") || ["frigate", "z2m", "ha", "systemd"].includes(c.id)) return c.status === "ok" ? "" : c.value;
  return c.value;
}

/** All SMART checks ok -> one chip; otherwise keep them separate. */
export function aggregateSmart(items: Check[]): Check[] {
  const smart = items.filter((c) => c.id.startsWith("smart_"));
  if (smart.length < 2 || smart.some((c) => c.status !== "ok")) return items;
  return [
    ...items.filter((c) => !c.id.startsWith("smart_")),
    { id: "smart_all", title: "SMART", status: "ok", value: `${smart.length} discuri`, detail: smart.map((c) => c.id.replace("smart_", "")).join(", ") },
  ];
}

export function groupChecks(g: Group, checks: Check[]): Check[] {
  return aggregateSmart(checks.filter((c) => g.match(c))).sort((a, b) => SEV_RANK[b.status] - SEV_RANK[a.status]);
}

export function checkChip(c: Check): TemplateResult {
  return chipTpl(chipLabel(c), chipValue(c), c.status, `${c.title}: ${c.value}${c.detail ? " — " + c.detail : ""}`);
}

export function blockHead(icon: string, title: string, tag?: string, right?: string, rightSev: Sev | "" = ""): TemplateResult {
  return html`<div class="blk-head">
    <ha-icon icon=${icon}></ha-icon><span>${title}</span>${tag ? html`<span class="tag">${tag}</span>` : nothing}
    ${right ? html`<span class="blk-right ${rightSev}">${right}</span>` : nothing}
  </div>`;
}

/** "Servicii 7/7 · Stocare 14/14 · ..." from the report. */
export function reportSummaryChips(checks: Check[]): TemplateResult[] {
  return REPORT_GROUPS.map((g) => {
    const items = checks.filter((c) => g.match(c));
    if (!items.length) return html``;
    const bad = items.filter((c) => c.status !== "ok").length;
    return chipTpl(
      g.title,
      bad ? `${bad}` : `${items.length}/${items.length}`,
      worst(items),
      `${g.title}: ${bad ? `${bad} ${bad === 1 ? "problemă" : "probleme"}` : "totul ok"}`
    );
  });
}

export function storageBars(checks: Check[], n = 3): TemplateResult {
  const st = checks
    .filter((c) => c.id.startsWith("store_") || c.id === "rootfs")
    .map((c) => ({ c, p: parseFloat(c.value) }))
    .filter((x) => !isNaN(x.p))
    .sort((a, b) => b.p - a.p)
    .slice(0, n);
  return html`<div class="bars">
    ${st.map(
      ({ c, p }) => html`<div class="bar-row ${c.status}" title=${c.detail ?? ""}>
        <span class="bar-name">${chipLabel(c)}</span>
        <span class="bar"><i style="width:${Math.min(100, p)}%" class=${c.status === "crit" ? "hot" : c.status === "warn" ? "warm" : ""}></i></span>
        <span class="bar-val">${p.toFixed(0)}%</span>
      </div>`
    )}
  </div>`;
}

const DAY = ["D", "L", "Ma", "Mi", "J", "V", "S"];
export function historyTpl(history: HistoryDay[], detailed = false): TemplateResult {
  const days = history.slice(-7);
  return html`<div class="hist ${detailed ? "detailed" : ""}">
    ${days.map((d) => {
      const date = new Date(`${d.date}T12:00:00`);
      const lbl = isNaN(date.getTime()) ? d.date : DAY[date.getDay()];
      const n = (d.n_crit ?? 0) + (d.n_warn ?? 0);
      return html`<div class="hist-day ${d.overall}" title=${`${d.date}: ${n ? (d.titles ?? []).join(", ") : "ok"}`}>
        <i></i><span>${lbl}</span>
        ${detailed
          ? html`<span class="hist-txt">${n ? (d.titles ?? []).slice(0, 3).join(", ") || `${n} probleme` : "ok"}</span>`
          : nothing}
      </div>`;
    })}
  </div>`;
}

export function streak(history: HistoryDay[]): string {
  let n = 0;
  for (let i = history.length - 1; i >= 0 && history[i].overall === "ok"; i--) n++;
  if (!history.length) return "";
  return n === history.length ? `fără probleme de ${n} ${n === 1 ? "zi" : "zile"}` : n ? `ok de ${n} ${n === 1 ? "zi" : "zile"}` : "probleme azi";
}

// ---------- actions (runbook + agy) ----------

export type DecideFn = (id: string, decision: "approve" | "ignore", ev: Event) => void;

/** A pending runbook action with Approve / Ignore buttons. */
export function pendingTpl(p: PendingAction, sent: string | undefined, onDecide: DecideFn, full = false): TemplateResult {
  const title = `${actionLabel(p.action)}${p.target ? ` · ${p.target}` : p.arg ? ` · ${p.arg}` : ""}`;
  return html`<div class="pend ${full ? "full" : ""}">
    <div class="pend-head">
      <ha-icon icon=${p.by === "agy" ? "mdi:robot-outline" : "mdi:wrench-clock"}></ha-icon>
      <span class="pend-title">${title}</span>
      <span class="src">${p.by ?? "?"}</span>
      <span class="pend-when">${shortWhen(p.ts)}</span>
    </div>
    ${p.reason ? html`<div class="pend-reason">${p.reason}</div>` : nothing}
    <div class="pend-btns">
      ${sent
        ? html`<span class="muted">${sent === "approve" ? "Aprobat, se execută…" : "Ignorat"}</span>`
        : html`<button class="btn ok" @click=${(e: Event) => onDecide(p.id, "approve", e)}><ha-icon icon="mdi:check"></ha-icon>Aprobă</button>
            <button class="btn" @click=${(e: Event) => onDecide(p.id, "ignore", e)}><ha-icon icon="mdi:close"></ha-icon>Ignoră</button>`}
    </div>
  </div>`;
}

/** Cleanup request: button while idle, then "cerut…" / "de aprobat", then "făcută <când> · <rezultat>" so it isn't requested twice. */
export type CleanState = "idle" | "requested" | "pending" | "done";
export interface CleanCtl { state: CleanState; onRequest: (e: Event) => void; last?: ActionLog }
export function cleanBtnTpl(c: CleanCtl): TemplateResult {
  if (c.state === "pending") return html`<span class="muted">de aprobat</span>`;
  if (c.state === "requested") return html`<span class="muted">cerut…</span>`;
  if (c.state === "done" && c.last) return html`<span class="clean-done">făcută ${shortWhen(c.last.ts)}${cleanFreed(c.last) ? ` · ${cleanFreed(c.last)}` : ""}</span>`;
  return html`<button class="btn sm warnb" title="Cache apt, jurnale, loguri vechi și kernel-uri vechi (host + LXC). Cere aprobare." @click=${c.onRequest}>
    <ha-icon icon="mdi:broom"></ha-icon>${c.last ? "Curăță din nou" : "Curăță"}
  </button>`;
}
/** "eliberat 14GB: host ..." -> "eliberat 14GB" */
export const cleanFreed = (h: ActionLog) => (h.result ?? "").split(":")[0].trim();
const isCleanFinding = (problem: string) => /^cur[aă][tț]enie/i.test(problem.trim());

export function agyTpl(a: AgyResult, clean?: CleanCtl): TemplateResult {
  // a cleanup done after this analysis already handled the "Curățenie" finding
  const cleaned = clean?.last && a.ts && Date.parse(clean.last.ts) > Date.parse(a.ts) ? clean.last : undefined;
  const conf: Record<string, string> = { high: "încredere mare", medium: "încredere medie", low: "încredere mică" };
  return html`<div class="agy ${a.status !== "ok" ? "err" : ""}">
    <div class="agy-sum">${a.summary ?? "—"}</div>
    ${a.findings?.length
      ? html`<div class="agy-finds">
          ${a.findings.map(
            (f) => html`<div class="agy-find">
              ${cleaned && isCleanFinding(f.problem)
                ? html`<span class="pill ok">rezolvat</span>`
                : html`<span class="pill ${f.normal ? "ok" : "warn"}">${f.normal ? "normal" : "de verificat"}</span>`}
              <span><b>${f.problem}</b> — ${f.cause}</span>
              ${clean && !f.normal && isCleanFinding(f.problem)
                ? html`<span class="agy-act">${cleaned ? cleanBtnTpl({ ...clean, state: "done", last: cleaned }) : cleanBtnTpl(clean)}</span>`
                : nothing}
            </div>`
          )}
        </div>`
      : nothing}
    <div class="agy-meta">
      ${a.proposal ? html`<span>Propunere: <b>${actionLabel(a.proposal.action)}${a.proposal.arg ? ` ${a.proposal.arg}` : ""}</b></span>` : nothing}
      ${a.confidence ? html`<span>${conf[a.confidence] ?? a.confidence}</span>` : nothing}
      ${a.runbook ? html`<span>${a.runbook}</span>` : nothing}
    </div>
  </div>`;
}

export function historyRowTpl(h: ActionLog): TemplateResult {
  const who = h.ignored_by
    ? "ignorat"
    : h.approved_by === "auto"
    ? "automat"
    : h.approved_by
    ? `aprobat (${h.approved_by})`
    : "";
  const status: Sev = h.ignored_by ? "ok" : h.ok ? "ok" : "crit";
  return html`<div class="hrow ${status}" title=${h.reason ?? ""}>
    <span class="dot"></span>
    <span class="hrow-when">${shortWhen(h.ts)}</span>
    <span class="hrow-what">${actionLabel(h.action)}${h.target ? ` · ${h.target}` : h.arg ? ` · ${h.arg}` : ""}</span>
    <span class="hrow-who">${[h.by, who].filter(Boolean).join(" → ")}</span>
    <span class="hrow-res">${h.result ?? ""}</span>
  </div>`;
}

// ---------- updates ----------

export type RequestFn = (action: string, arg: string, ev: Event) => void;

/** One component with its update state and an "Update" button (request -> approval). */
/** How long after an update the "Revino" button stays on its row. */
const ROLLBACK_DAYS = 2;
/** Rollback offer for an update row, when the last update is recent and can be undone. */
function rollbackTpl(u: UpdateItem, state: "idle" | "requested" | "pending", onRequest: RequestFn): TemplateResult | typeof nothing {
  const rb = u.rollback;
  if (!rb || Date.now() / 1000 - rb.at > ROLLBACK_DAYS * 86400) return nothing;
  const when = shortWhen(new Date(rb.at * 1000).toISOString());
  const what = rb.to === "snapshot" ? `la starea de dinainte de update-ul din ${when}` : `la ${shortVer(rb.to)} (update din ${when})`;
  if (state === "pending") return html`<span class="muted">revenire de aprobat</span>`;
  if (state === "requested") return html`<span class="muted">revenire cerută…</span>`;
  return html`<button class="btn sm warnb" title=${`Revino ${what}. Cere aprobare.`}
    @click=${(e: Event) => onRequest("rollback_ct", u.id, e)}><ha-icon icon="mdi:undo-variant"></ha-icon>Revino</button>`;
}

export function updateRowTpl(u: UpdateItem, requested: boolean, pending: boolean, onRequest: RequestFn,
  rollback: "idle" | "requested" | "pending" = "idle"): TemplateResult {
  const app = u.app_update && u.latest ? `${shortVer(u.installed)} → ${shortVer(u.latest)}` : shortVer(u.installed);
  const pk = u.apt ? `${u.apt} pachete${u.security ? ` (${u.security} securitate)` : ""}` : "";
  const manual = u.method === "notify";
  const action = u.id === "host" ? "update_host" : "update_ct";
  const arg = u.id === "host" ? "" : u.id;
  // Butonul apare doar cand exista o versiune noua a aplicatiei (la host: orice update Proxmox).
  // Pachetele OS raman doar informative si se instaleaza odata cu urmatorul update de aplicatie.
  const actionable = isActionable(u);
  const sev = actionable ? "warn" : "ok";
  return html`<div class="urow ${sev}">
    <span class="dot"></span>
    <span class="urow-name">${u.name}</span>
    <span class="urow-ver ${u.app_update ? "new" : ""}">${app}</span>
    <span class="urow-pk">${[pk, u.note].filter(Boolean).join(" · ")}</span>
    <span class="urow-act">
      ${manual && u.has_update
        ? html`<span class="muted">manual</span>`
        : !actionable
        ? html`<span class="muted">La zi</span>`
        : manual
        ? html`<span class="muted">manual</span>`
        : pending
        ? html`<span class="muted">de aprobat</span>`
        : requested
        ? html`<span class="muted">cerut…</span>`
        : html`<button class="btn sm" @click=${(e: Event) => onRequest(action, arg, e)}>
            <ha-icon icon="mdi:update"></ha-icon>Actualizează
          </button>`}
      ${u.id !== "host" ? rollbackTpl(u, rollback, onRequest) : nothing}
    </span>
  </div>`;
}

/** UniFi firmware row: installs through Home Assistant directly (update.install), no approval. */
export function firmwareRowTpl(f: Firmware, busy: boolean, onInstall: (entity: string, e: Event) => void): TemplateResult {
  return html`<div class="urow warn">
    <span class="dot"></span>
    <span class="urow-name">${f.name}</span>
    <span class="urow-ver new">${shortVer(f.installed)} → ${shortVer(f.latest)}</span>
    <span class="urow-pk">firmware UniFi</span>
    <span class="urow-act">
      ${busy || f.inProgress
        ? html`<span class="muted">se actualizează…</span>`
        : html`<button class="btn sm" @click=${(e: Event) => onInstall(f.entity, e)}>
            <ha-icon icon="mdi:download"></ha-icon>Actualizează
          </button>`}
    </span>
  </div>`;
}

export function updatesSummary(list: UpdateItem[], firmware = 0): string {
  const n = list.filter(isActionable).length + firmware;
  if (!n) return "totul la zi";
  return `${n} cu update`;
}

/** Verdictul raportului zilnic: "Verificarea de dimineață: trecută" / "... : 2 probleme". */
export interface Verdict { name: string; short: string; text: string; sev: Sev }
export function reportVerdict(r: Report): Verdict {
  const h = r.ts ? new Date(r.ts).getHours() : 8;
  const name = h >= 7 && h <= 9 ? "Verificarea de dimineață" : "Ultima verificare";
  const bad = (r.problems ?? []).filter((p) => p.status !== "ok");
  if (!bad.length) {
    const n = r.checks?.length ?? 0;
    return { name, short: "trecută", text: n ? `toate cele ${n} verificări sunt ok` : "nicio problemă", sev: "ok" };
  }
  const nc = bad.filter((p) => p.status === "crit").length;
  return {
    name,
    short: `${bad.length} ${bad.length === 1 ? "problemă" : "probleme"}`,
    text: bad.map((p) => p.title).join(", ") + (nc ? ` (${nc} ${nc === 1 ? "critică" : "critice"})` : ""),
    sev: worst(bad),
  };
}

export function verdictTpl(v: Verdict, when: string, liveNote?: string): TemplateResult {
  const icon = v.sev === "ok" ? "mdi:check-decagram" : v.sev === "crit" ? "mdi:alert-octagon" : "mdi:alert";
  return html`<div class="verdict ${v.sev}">
    <ha-icon icon=${icon}></ha-icon>
    <div class="v-txt">
      <b>${v.name}: ${v.short}</b>
      <span>${v.text} · ${when}</span>
      ${liveNote ? html`<span class="v-live">${liveNote}</span>` : nothing}
    </div>
  </div>`;
}
