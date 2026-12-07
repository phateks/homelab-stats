import { css } from "lit";

/** Colour tokens — same palette as the EBusD Clas One card. */
export const tokens = css`
  :host {
    --hc-accent: #4ecdc4;
    --hc-ok: #5dcaa5;
    --hc-warn: #f0b44c;
    --hc-crit: #ff5c5c;
    --hc-txt: #e8eef6;
    --hc-sub: #8aa0bd;
    --hc-title: #dbe6f3;
    --hc-surface: color-mix(in srgb, #9fb6d6 6%, transparent);
    --hc-surface-hi: color-mix(in srgb, #9fb6d6 10%, transparent);
    --hc-line: color-mix(in srgb, #9fb6d6 14%, transparent);
    --hc-border: #26425f;
    --hc-radius: 18px;
    --hc-tile-radius: 13px;
    --hc-gap: 7px;
    --st: var(--hc-ok);
  }
  :host([light]) {
    --hc-txt: var(--primary-text-color, #1c2733);
    --hc-sub: var(--secondary-text-color, #5b6b7d);
    --hc-title: var(--primary-text-color, #1c2733);
    --hc-border: var(--divider-color, #d5dee8);
    --hc-ok: #2fa57e;
    --hc-warn: #c98a12;
    --hc-crit: #d93838;
    --hc-surface: color-mix(in srgb, #3c5a80 5%, transparent);
    --hc-surface-hi: color-mix(in srgb, #3c5a80 8%, transparent);
    --hc-line: color-mix(in srgb, #3c5a80 12%, transparent);
  }
`;

/** Pieces shared by the card and the dialog (tiles, chips, problems, blocks). */
export const shared = css`
  .sev-warn { --st: var(--hc-warn); }
  .sev-crit { --st: var(--hc-crit); }
  ha-icon { flex: none; }

  .badge {
    flex-shrink: 0; display: inline-flex; align-items: center; gap: 5px;
    padding: 5px 10px; border-radius: 999px; font: inherit; font-size: 12px; font-weight: 600;
    color: var(--st); background: color-mix(in srgb, var(--st) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--st) 35%, transparent);
    white-space: nowrap; cursor: pointer;
  }
  .badge:hover { background: color-mix(in srgb, var(--st) 22%, transparent); }
  .badge ha-icon { --mdc-icon-size: 15px; }

  /* tiles */
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--hc-gap); }
  .tile {
    background: var(--hc-surface); border-radius: var(--hc-tile-radius);
    padding: 9px 11px; min-width: 0; border: 1px solid transparent;
  }
  .tile.warn { border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  .tile.crit { border-color: color-mix(in srgb, var(--hc-crit) 50%, transparent); }
  .tile-lbl { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: var(--hc-sub); }
  .tile-lbl ha-icon { --mdc-icon-size: 14px; }
  .tile-val { font-size: 19px; font-weight: 700; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile-val .u { font-size: 0.55em; font-weight: 600; color: var(--hc-sub); margin-left: 3px; }
  .tile.warn .tile-val { color: var(--hc-warn); }
  .tile.crit .tile-val, .tile-val.bad { color: var(--hc-crit); }
  .tile-val.good { color: var(--hc-ok); }
  .tile-sub { font-size: 11px; color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .tile-sub2 { font-size: 10.5px; opacity: .85; margin-top: 1px; }
  .bar { display: block; height: 4px; border-radius: 2px; background: var(--hc-line); overflow: hidden; }
  .tile .bar { margin-top: 6px; }
  .bar i { display: block; height: 100%; border-radius: 2px; background: var(--hc-accent); }
  .bar i.warm { background: var(--hc-warn); }
  .bar i.hot { background: var(--hc-crit); }
  .spark { display: block; width: 100%; height: 20px; margin-top: 4px; overflow: visible; }
  .spark polyline { fill: none; stroke: var(--hc-accent); stroke-width: 1.4; stroke-linejoin: round; opacity: 0.85; }
  .spark.warn polyline { stroke: var(--hc-warn); }
  .spark.crit polyline { stroke: var(--hc-crit); }

  /* problems */
  .probs { display: grid; grid-template-columns: minmax(0, 1fr); gap: 5px; }
  .tile-badge {
    margin-left: auto; font-size: 10.5px; font-weight: 700; padding: 1px 7px; border-radius: 999px;
    color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 16%, transparent);
  }
  .tile-hit { cursor: pointer; border-radius: var(--hc-radius-sm, 14px); min-width: 0; display: flex; }
  .tile-hit > .tile { flex: 1; min-width: 0; }
  .tile-hit:hover > .tile { filter: brightness(1.12); }
  .tile-hit:focus-visible { outline: 2px solid var(--hc-accent); outline-offset: 2px; }
  .prob-hit { cursor: pointer; }
  .vd.ok { color: var(--hc-ok); } .vd.warn { color: var(--hc-warn); } .vd.crit { color: var(--hc-crit); }
  .verdict { display: flex; align-items: flex-start; gap: 10px; padding: 10px 12px; border-radius: 12px;
    border: 1px solid color-mix(in srgb, var(--vc) 45%, transparent); background: color-mix(in srgb, var(--vc) 12%, transparent); --vc: var(--hc-ok); }
  .verdict.warn { --vc: var(--hc-warn); }
  .verdict.crit { --vc: var(--hc-crit); }
  .verdict ha-icon { color: var(--vc); --mdc-icon-size: 22px; flex: none; }
  .verdict .v-txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .verdict b { font-size: 14px; }
  .verdict span { font-size: 12.5px; opacity: .8; }
  .verdict .v-live { opacity: 1; color: var(--hc-warn); }
  .agy.old { opacity: .6; }
  .prob {
    display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 1px 9px; align-items: center;
    padding: 7px 10px; border-radius: 11px;
    background: color-mix(in srgb, var(--c) 9%, transparent);
    border: 1px solid color-mix(in srgb, var(--c) 32%, transparent);
  }
  .prob.warn { --c: var(--hc-warn); }
  .prob.crit { --c: var(--hc-crit); }
  .prob > ha-icon { --mdc-icon-size: 17px; color: var(--c); grid-row: span 3; align-self: start; margin-top: 1px; }
  .prob.compact { padding: 5px 9px; }
  .prob.compact > ha-icon { grid-row: auto; margin: 0; --mdc-icon-size: 15px; }
  .prob-title { font-size: 12.5px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .prob-val { font-size: 12.5px; font-weight: 600; color: var(--c); white-space: nowrap; }
  .prob-detail { grid-column: 2 / 4; font-size: 11.5px; color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .prob-effects { grid-column: 2 / 4; display: flex; flex-wrap: wrap; gap: 3px; margin-top: 3px; }
  .eff { font-size: 10.5px; padding: 1px 6px; border-radius: 5px; background: var(--hc-surface-hi); color: var(--hc-sub); }
  .src, .tag {
    font-size: 9.5px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase;
    padding: 1px 5px; border-radius: 5px; color: var(--hc-sub); background: var(--hc-surface-hi);
  }
  .src { margin-left: 6px; vertical-align: 1px; }
  .prob-more {
    display: flex; justify-content: space-between; align-items: center; gap: 8px;
    padding: 6px 10px; border-radius: 11px; border: 1px dashed var(--hc-line);
    font-size: 12px; color: var(--hc-sub);
  }
  .prob-more b { color: var(--hc-crit); font-weight: 600; }

  /* chips */
  .chips { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 5px; }
  .chip {
    display: flex; align-items: center; gap: 6px; min-width: 0;
    padding: 5px 8px; border-radius: 9px; background: var(--hc-surface); font-size: 12px;
    border: 1px solid transparent;
  }
  .chip.warn { border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  .chip.crit { border-color: color-mix(in srgb, var(--hc-crit) 50%, transparent); }
  .dot { width: 7px; height: 7px; border-radius: 50%; flex: none; background: var(--hc-ok); }
  .chip.warn .dot { background: var(--hc-warn); }
  .chip.crit .dot { background: var(--hc-crit); }
  .chip.more .dot { background: var(--hc-sub); }
  .chips > div:not(.chip) { display: contents; }
  .chips > div[hidden] { display: none !important; }
  .chip-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .chip-val { margin-left: auto; color: var(--hc-sub); white-space: nowrap; font-size: 11.5px; }
  .chip.warn .chip-val { color: var(--hc-warn); }
  .chip.crit .chip-val { color: var(--hc-crit); }

  /* blocks */
  .blk { border: 1px solid var(--hc-line); border-radius: 12px; padding: 8px 10px; min-width: 0; }
  .blk-head {
    display: flex; align-items: center; gap: 6px; margin-bottom: 6px;
    font-size: 11.5px; font-weight: 600; color: var(--hc-sub);
  }
  .blk-head ha-icon { --mdc-icon-size: 15px; }
  .blk-right { margin-left: auto; font-weight: 600; }
  .blk-right.ok { color: var(--hc-ok); }
  .blk-right.warn { color: var(--hc-warn); }
  .blk-right.crit { color: var(--hc-crit); }
  .bars { display: flex; flex-direction: column; gap: 5px; }
  .bar-row { display: grid; grid-template-columns: minmax(60px, 0.8fr) 1.6fr 36px; gap: 8px; align-items: center; font-size: 12px; }
  .bar-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .bar-val { text-align: right; color: var(--hc-sub); }
  .bar-row.warn .bar-val { color: var(--hc-warn); }
  .bar-row.crit .bar-val { color: var(--hc-crit); }
  .hist { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 4px; }
  .hist-day { display: flex; flex-direction: column; align-items: center; gap: 3px; font-size: 10.5px; color: var(--hc-sub); min-width: 0; }
  .hist-day i { display: block; width: 100%; height: 16px; border-radius: 4px; background: color-mix(in srgb, var(--hc-ok) 55%, transparent); }
  .hist-day.warn i { background: color-mix(in srgb, var(--hc-warn) 70%, transparent); }
  .hist-day.crit i { background: color-mix(in srgb, var(--hc-crit) 75%, transparent); }
  .hist.detailed { grid-template-columns: minmax(0, 1fr); gap: 6px; }
  .hist.detailed .hist-day { display: grid; grid-template-columns: 14px 28px minmax(0, 1fr); align-items: center; gap: 8px; }
  .hist.detailed .hist-day i { height: 14px; }
  .hist-txt { font-size: 12px; color: var(--hc-txt); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .muted { color: var(--hc-sub); font-size: 12px; }

  /* pending actions */
  .pend {
    border-radius: 11px; padding: 8px 10px; display: flex; flex-direction: column; gap: 5px;
    background: color-mix(in srgb, var(--hc-accent) 9%, transparent);
    border: 1px solid color-mix(in srgb, var(--hc-accent) 38%, transparent);
  }
  .pend-head { display: flex; align-items: center; gap: 7px; min-width: 0; }
  .pend-head ha-icon { --mdc-icon-size: 17px; color: var(--hc-accent); }
  .pend-title { font-size: 12.5px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .pend-when { margin-left: auto; font-size: 11px; color: var(--hc-sub); white-space: nowrap; }
  .pend-reason {
    font-size: 11.5px; color: var(--hc-sub); line-height: 1.35;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .pend.full .pend-reason { -webkit-line-clamp: unset; display: block; }
  .pend-btns { display: flex; gap: 6px; flex-wrap: wrap; }
  .btn {
    display: inline-flex; align-items: center; gap: 4px; font: inherit; font-size: 12px; font-weight: 600;
    padding: 5px 11px; border-radius: 999px; cursor: pointer; color: var(--hc-txt);
    background: var(--hc-surface-hi); border: 1px solid var(--hc-line);
  }
  .btn ha-icon { --mdc-icon-size: 15px; }
  .btn.ok { color: var(--hc-ok); border-color: color-mix(in srgb, var(--hc-ok) 45%, transparent); background: color-mix(in srgb, var(--hc-ok) 12%, transparent); }
  .btn:hover { filter: brightness(1.15); }

  /* updates */
  .urows { display: flex; flex-direction: column; gap: 3px; }
  .urow {
    display: grid; grid-template-columns: 8px minmax(70px, 0.9fr) minmax(0, 1fr) minmax(0, 1.3fr) auto;
    gap: 8px; align-items: center; font-size: 12px; padding: 4px 2px; border-bottom: 1px solid var(--hc-line);
    min-height: 28px;
  }
  .urow.warn .dot { background: var(--hc-warn); }
  .urow-name { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .urow-ver { color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .urow-ver.new { color: var(--hc-warn); }
  .urow-pk { color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .urow-act { justify-self: end; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .btn.sm { padding: 3px 9px; font-size: 11.5px; }
  .btn.warnb { color: var(--hc-warn); border-color: color-mix(in srgb, var(--hc-warn) 45%, transparent); }
  @container (max-width: 520px) {
    .urow { grid-template-columns: 8px minmax(0, 1fr) auto; row-gap: 0; }
    .urow .dot { grid-row: 1 / span 2; }
    .urow-ver { grid-column: 2; grid-row: 2; font-size: 11px; }
    .urow-pk { display: none; }
    .urow-act { grid-column: 3; grid-row: 1 / span 2; }
  }

  /* agy analysis */
  .agy { display: flex; flex-direction: column; gap: 6px; font-size: 12.5px; }
  .agy-sum { line-height: 1.4; }
  .agy.err .agy-sum { color: var(--hc-warn); }
  .agy-finds { display: flex; flex-direction: column; gap: 4px; }
  .agy-find { display: flex; gap: 7px; align-items: baseline; font-size: 12px; color: var(--hc-sub); line-height: 1.35; }
  .agy-find b { color: var(--hc-txt); font-weight: 600; }
  .agy-act { margin-left: auto; flex: none; align-self: center; }
  .maint { display: flex; align-items: center; gap: 10px; font-size: 12px; color: var(--hc-sub); }
  .maint span:first-child { flex: 1; }
  .clean-done { color: var(--hc-ok); font-size: 11.5px; white-space: nowrap; }
  .pill { flex: none; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 5px; }
  .pill.ok { color: var(--hc-ok); background: color-mix(in srgb, var(--hc-ok) 14%, transparent); }
  .pill.warn { color: var(--hc-warn); background: color-mix(in srgb, var(--hc-warn) 14%, transparent); }
  .agy-meta { display: flex; flex-wrap: wrap; gap: 4px 12px; font-size: 11.5px; color: var(--hc-sub); }
  .agy-meta b { color: var(--hc-txt); font-weight: 600; }

  /* action history */
  .hrows { display: flex; flex-direction: column; gap: 3px; }
  .hrow {
    display: grid; grid-template-columns: 8px 76px minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1.4fr);
    gap: 8px; align-items: center; font-size: 12px; padding: 4px 2px; border-bottom: 1px solid var(--hc-line);
  }
  .hrow.crit .dot { background: var(--hc-crit); }
  .hrow-when, .hrow-who, .hrow-res { color: var(--hc-sub); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .hrow-what { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

export const cardStyles = css`
  :host {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    container-name: homelab-card;
    container-type: inline-size;
  }
  ha-card {
    background: var(--ha-card-background, var(--card-background-color, none));
    border: 1px solid var(--hc-border);
    border-radius: var(--hc-radius);
    box-shadow: 0 2px 14px rgba(0, 0, 0, 0.25);
    padding: 12px;
    color: var(--hc-txt);
    overflow: hidden;
    font-variant-numeric: tabular-nums;
    flex: 1 1 auto;
    min-height: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 9px;
    cursor: pointer;
  }
  .header { display: flex; align-items: center; gap: 10px; min-width: 0; flex: none; }
  .title-icon {
    width: 34px; height: 34px; border-radius: 11px; flex-shrink: 0;
    background: color-mix(in srgb, var(--st) 16%, transparent);
    display: flex; align-items: center; justify-content: center;
  }
  .title-icon ha-icon { --mdc-icon-size: 20px; color: var(--st); }
  .title-col { display: flex; flex-direction: column; min-width: 0; flex: 1 1 auto; }
  .title-text { font-size: 15px; font-weight: 600; color: var(--hc-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title-sub { font-size: 11.5px; color: var(--hc-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .title-sub.stale { color: var(--hc-warn); }
  .tiles { flex: none; }

  /* Extra blocks: in a sized grid cell they fill the remaining height and the card
     hides what does not fit; in masonry they take their natural height. */
  .fill { display: grid; grid-template-columns: minmax(0, 1fr); gap: 7px; align-content: start; min-height: 0; }
  :host([sized]) .fill { flex: 1 1 0; overflow: hidden; }
  .fill > [hidden], .probs > [hidden] { display: none !important; }

  .footer { flex: none; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 11px; color: var(--hc-sub); margin-top: auto; }
  .footer .more { display: inline-flex; align-items: center; gap: 2px; white-space: nowrap; }
  .footer ha-icon { --mdc-icon-size: 14px; }

  @container homelab-card (min-width: 480px) {
    .tiles { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  @container homelab-card (min-width: 820px) {
    .fill { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .fill > .blk.problems { grid-column: 1 / -1; }
    .probs { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .tile-val { font-size: 21px; }
  }
  @container homelab-card (min-width: 1100px) {
    .fill { grid-template-columns: repeat(3, minmax(0, 1fr)); }
    .probs { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
`;

/* problems block inside the card: no frame, the items carry their own colour */
export const cardExtra = css`
  .blk.problems, .blk.pending { border: none; padding: 0; }
  .blk.pending { grid-column: 1 / -1; }
  @container homelab-card (min-width: 820px) { .fill > .blk[data-k="updates"] { grid-column: span 2; } }
  .pends { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 6px; }
`;
