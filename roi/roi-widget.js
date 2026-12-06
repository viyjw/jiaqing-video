/*!
 * 投流 ROI 测算台 · 可挂载组件 v1.0
 * 零依赖，Shadow DOM 隔离，不污染宿主样式与全局变量。
 *
 *   <script src="roi-widget.js"></script>
 *   <script>ROICalcPanel.mount('#roi-panel', { height: 720 });</script>
 *
 * 由 build_widget.py 自动生成，勿手改；改样式请改 index.html 后重新生成。
 */
(function (global, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else if (typeof define === 'function' && define.amd) { define([], factory); }
  else { global.ROICalcPanel = factory(); }
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';

  var CSS = "\n/* ============================================================\n   设计方向：账簿 × 精密标尺\n   浅色纸面、宋体大字、等宽数据、一条朱砂保本线\n   ============================================================ */\n:host{\n  --paper:#F2F2EE;\n  --paper-2:#E9EAE5;\n  --card:#FFFFFF;\n  --ink:#191A17;\n  --ink-2:#484D46;\n  --muted:#79807A;\n  --rule:#D7D9D2;\n  --rule-2:#BFC2B9;\n  --red:#CB3A22;\n  --red-soft:#F7E4DE;\n  --red-line:#E9C3B9;\n  --green:#1B6A4D;\n  --green-soft:#E1EEE6;\n  --amber:#F8ECC8;\n  --amber-ink:#8B6616;\n  --r:3px;\n}\n*{margin:0;padding:0;box-sizing:border-box}\n:host{\n  font-family:'Noto Sans SC',-apple-system,'Segoe UI',sans-serif;\n  background:var(--paper); color:var(--ink);\n  line-height:1.55; font-size:14px; width:100%;\n}\n.num{font-family:'JetBrains Mono',ui-monospace,monospace;font-variant-numeric:tabular-nums;font-feature-settings:\"tnum\"}\n.serif{font-family:'Noto Serif SC',Songti SC,serif}\nbutton{cursor:pointer;font-family:inherit;border:none;background:none;color:inherit}\na{color:inherit}\ninput{font-family:inherit}\n\n/* ---------- 顶栏 ---------- */\n.topbar{\n  height:60px; background:var(--ink); color:#F2F2EE;\n  display:flex; align-items:center; gap:28px;\n  padding:0 26px; position:sticky; top:0; z-index:60;\n}\n.brand{display:flex;align-items:baseline;gap:12px;flex-shrink:0}\n.brand-name{font-family:'Noto Serif SC',serif;font-size:19px;font-weight:700;letter-spacing:.06em}\n.brand-sep{width:1px;height:14px;background:rgba(242,242,238,.28)}\n.brand-hint{font-size:11px;color:rgba(242,242,238,.5);letter-spacing:.08em}\n\n.searcher{display:flex;flex:0 1 420px;height:34px}\n.searcher input{\n  flex:1;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);\n  border-right:none;border-radius:var(--r) 0 0 var(--r);\n  padding:0 12px;color:#F2F2EE;font-size:13px;outline:none;\n}\n.searcher input::placeholder{color:rgba(242,242,238,.42)}\n.searcher input:focus{border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.13)}\n.searcher button{\n  padding:0 16px;background:#F2F2EE;color:var(--ink);\n  font-size:12px;font-weight:700;letter-spacing:.04em;\n  border-radius:0 var(--r) var(--r) 0;white-space:nowrap;\n  transition:background .18s;\n}\n.searcher button:hover{background:#fff}\n.top-actions{margin-left:auto;display:flex;gap:8px}\n.tbtn{\n  height:32px;padding:0 13px;font-size:12px;color:rgba(242,242,238,.72);\n  border:1px solid rgba(255,255,255,.18);border-radius:var(--r);\n  display:flex;align-items:center;gap:6px;transition:.18s;\n}\n.tbtn:hover{color:#fff;border-color:rgba(255,255,255,.45);background:rgba(255,255,255,.07)}\n\n/* ---------- 页面骨架 ---------- */\n.shell{\n  display:grid;grid-template-columns:392px minmax(0,1fr);\n  gap:26px;padding:26px;max-width:1560px;margin:0 auto;align-items:start;\n  position:relative;\n}\n/* 账簿竖线：分栏接缝处一条贯通全页的细线 */\n.shell::before{\n  content:'';position:absolute;top:0;bottom:0;width:1px;\n  left:calc(26px + 392px + 13px);background:var(--rule);\n  pointer-events:none;\n}\n\n/* ---------- 左侧输入栏 ---------- */\n.rail{position:sticky;top:86px;display:flex;flex-direction:column;gap:16px;\n      max-height:calc(100vh - 104px);overflow-y:auto;padding-right:2px}\n.panel{background:var(--card);border:1px solid var(--rule);border-radius:var(--r)}\n.panel-head{\n  padding:13px 16px 11px;border-bottom:1px solid var(--rule);\n  display:flex;align-items:center;justify-content:space-between;\n}\n.panel-title{\n  font-size:11px;font-weight:700;letter-spacing:.16em;color:var(--ink-2);\n}\n.panel-title i{\n  display:inline-block;width:5px;height:5px;border-radius:50%;\n  background:var(--red);margin-right:8px;vertical-align:1px;font-style:normal;\n}\n.panel-body{padding:14px 16px 16px}\n\n/* 输入行 */\n.field{margin-bottom:11px}\n.field:last-child{margin-bottom:0}\n.field-label{\n  display:flex;align-items:baseline;justify-content:space-between;\n  font-size:12px;color:var(--ink-2);margin-bottom:5px;\n}\n.field-label .u{color:var(--muted);font-size:10.5px;font-weight:400}\n.entry{\n  position:relative;display:flex;align-items:center;\n  background:var(--amber);border:1px solid var(--rule-2);border-radius:var(--r);\n  transition:border-color .18s,box-shadow .18s;\n}\n.entry:focus-within{border-color:var(--ink);box-shadow:0 0 0 2px rgba(25,26,23,.08)}\n.entry input{\n  width:100%;height:34px;background:transparent;border:none;outline:none;\n  padding:0 40px 0 11px;font-family:'JetBrains Mono',monospace;\n  font-size:13.5px;font-weight:500;color:var(--ink);font-variant-numeric:tabular-nums;\n}\n.entry input::placeholder{color:var(--amber-ink);opacity:.55;font-weight:400}\n.entry .suf{\n  position:absolute;right:10px;font-size:10.5px;color:var(--amber-ink);\n  pointer-events:none;letter-spacing:.02em;\n}\n.entry.plain{background:var(--card);border-color:var(--rule)}\n.entry.plain .suf{color:var(--muted)}\n.row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}\n\n/* 输入区图例 */\n.legend-input{\n  display:flex;align-items:center;gap:7px;margin-top:2px;\n  font-size:10.5px;color:var(--muted);line-height:1.5;\n}\n.legend-swatch{width:16px;height:12px;background:var(--amber);border:1px solid var(--rule-2);border-radius:2px;flex-shrink:0}\n\n/* 折叠高级项 */\n.advanced-toggle{\n  width:100%;display:flex;align-items:center;justify-content:space-between;\n  padding:10px 0 0;margin-top:12px;border-top:1px dashed var(--rule);\n  font-size:11.5px;color:var(--muted);transition:color .18s;\n}\n.advanced-toggle:hover{color:var(--ink)}\n.advanced-toggle .arrow{transition:transform .2s}\n.advanced-toggle.open .arrow{transform:rotate(180deg)}\n.advanced-body{display:none;padding-top:11px}\n.advanced-body.show{display:block}\n\n/* 佣金切换 */\n.seg{\n  display:flex;background:var(--paper-2);border-radius:var(--r);\n  padding:2px;margin-bottom:9px;\n}\n.seg button{\n  flex:1;padding:6px 0;font-size:11px;color:var(--muted);\n  border-radius:2px;transition:.16s;letter-spacing:.02em;\n}\n.seg button.on{background:var(--ink);color:#F2F2EE;font-weight:500}\n\n/* ---------- 主舞台 ---------- */\n.stage{display:flex;flex-direction:column;gap:18px;min-width:0}\n.wb{display:none;flex-direction:column;gap:18px}\n.wb.show{display:flex}\n\n/* SKU 条 */\n.sku-strip{display:flex;flex-direction:column;gap:9px}\n.sku-head{display:flex;align-items:center;justify-content:space-between}\n.sku-title{\n  font-size:11px;font-weight:700;letter-spacing:.16em;color:var(--muted);\n}\n.sku-list{display:flex;flex-wrap:wrap;gap:7px}\n.sku-chip{\n  display:flex;align-items:center;gap:8px;\n  padding:7px 11px;border:1px solid var(--rule);border-radius:var(--r);\n  background:var(--card);font-size:12px;color:var(--ink-2);\n  transition:.18s;\n}\n.sku-chip:hover{border-color:var(--rule-2)}\n.sku-chip.on{border-color:var(--ink);background:var(--ink);color:#F2F2EE}\n.sku-chip .x{\n  width:15px;height:15px;border-radius:50%;display:flex;align-items:center;justify-content:center;\n  font-size:10px;color:var(--muted);opacity:0;transition:.16s;\n}\n.sku-chip:hover .x{opacity:1}\n.sku-chip.on .x{color:rgba(242,242,238,.6)}\n.add-sku{\n  padding:7px 12px;border:1px dashed var(--rule-2);border-radius:var(--r);\n  font-size:12px;color:var(--muted);transition:.18s;\n}\n.add-sku:hover{border-color:var(--red);color:var(--red)}\n\n/* ---------- 判决书（Hero） ---------- */\n.verdict{\n  background:var(--card);border:1px solid var(--rule);border-radius:var(--r);\n  padding:26px 30px 24px;position:relative;overflow:hidden;\n}\n.verdict-eyebrow{\n  font-size:10.5px;letter-spacing:.2em;color:var(--muted);\n  text-transform:uppercase;margin-bottom:14px;\n  display:flex;align-items:center;gap:9px;\n}\n.verdict-eyebrow::before{\n  content:'';width:22px;height:1px;background:var(--red);\n}\n.verdict-line{\n  font-family:'Noto Serif SC',serif;font-size:25px;line-height:1.5;\n  font-weight:700;letter-spacing:.01em;margin-bottom:4px;\n}\n.verdict-line .hl{color:var(--red)}\n.verdict-line .hl-green{color:var(--green)}\n.verdict-sub{font-size:12.5px;color:var(--muted);margin-top:6px}\n\n/* 三数对照 */\n.triad{\n  display:grid;grid-template-columns:repeat(3,1fr);\n  margin:24px 0 20px;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);\n}\n.triad-item{padding:16px 0 15px;position:relative}\n.triad-item+.triad-item{border-left:1px solid var(--rule);padding-left:22px}\n.triad-item:first-child{padding-left:0}\n.triad-k{font-size:10.5px;letter-spacing:.1em;color:var(--muted);margin-bottom:7px}\n.triad-v{\n  font-family:'Noto Serif SC',serif;font-size:38px;font-weight:700;\n  line-height:1;letter-spacing:-.01em;\n}\n.triad-v.mono{font-family:'JetBrains Mono',monospace;font-size:32px;font-weight:700}\n.triad-v small{font-size:15px;font-weight:600;margin-left:2px}\n.triad-note{font-size:11px;color:var(--muted);margin-top:8px}\n\n/* ---------- 保本线标尺（签名元素） ---------- */\n.ruler-wrap{padding-top:6px}\n.ruler-head{\n  display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;\n}\n.ruler-title{font-size:10.5px;letter-spacing:.16em;color:var(--muted);font-weight:700}\n.ruler-read{font-size:11px;color:var(--muted)}\n.ruler-read b{color:var(--ink);font-family:'JetBrains Mono',monospace;font-weight:700}\n\n.track{\n  position:relative;height:88px;border:1px solid var(--rule-2);border-radius:var(--r);\n  background:#FCFCFA;overflow:hidden;\n}\n.zone-loss,.zone-profit{position:absolute;top:0;bottom:0}\n.zone-loss{background:var(--red-soft)}\n.zone-profit{background:var(--green-soft)}\n.ruler-ticks{position:absolute;inset:0}\n.tick{position:absolute;bottom:20px;width:1px;background:var(--rule-2)}\n.tick.major{height:14px;background:var(--rule-2)}\n.tick.minor{height:7px;background:var(--rule)}\n.tick-label{\n  position:absolute;bottom:4px;transform:translateX(-50%);\n  font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--muted);\n  white-space:nowrap;\n}\n.tick-label.edge-l{transform:translateX(0)}\n.tick-label.edge-r{transform:translateX(-100%)}\n.be-line{\n  position:absolute;top:0;bottom:0;width:2px;background:var(--red);z-index:5;\n}\n.be-flag{\n  position:absolute;top:7px;transform:translateX(-50%);\n  background:var(--red);color:#fff;font-size:10px;font-weight:700;\n  padding:2px 7px;border-radius:2px;white-space:nowrap;z-index:6;\n  letter-spacing:.03em;\n}\n.cur-mark{\n  position:absolute;bottom:0;width:0;z-index:6;\n  transition:left .35s cubic-bezier(.4,0,.2,1);\n}\n.cur-needle{\n  position:absolute;bottom:20px;transform:translateX(-50%);\n  width:9px;height:42px;\n  background:var(--ink);\n  clip-path:polygon(50% 0,100% 22%,100% 100%,0 100%,0 22%);\n}\n.ruler-foot{\n  display:flex;justify-content:space-between;margin-top:9px;\n  font-size:10.5px;color:var(--muted);\n}\n\n/* ---------- 段落标题 ---------- */\n.sec-head{\n  display:flex;align-items:baseline;gap:11px;padding-bottom:9px;\n  border-bottom:2px solid var(--ink);margin-bottom:0;\n}\n.sec-num{\n  font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:700;\n  color:var(--red);letter-spacing:.06em;\n  border:1px solid var(--red-line);background:#fff;\n  padding:1px 5px 1px 6px;border-radius:2px;align-self:center;\n}\n.sec-title{font-family:'Noto Serif SC',serif;font-size:17px;font-weight:700;letter-spacing:.02em}\n.sec-desc{margin-left:auto;font-size:11px;color:var(--muted)}\n\n/* ---------- 单笔账 ---------- */\n.statement{background:var(--card);border:1px solid var(--rule);border-top:none;border-radius:0 0 var(--r) var(--r)}\n.stmt-group{padding:4px 0}\n.stmt-row{\n  display:flex;align-items:baseline;justify-content:space-between;\n  padding:9px 20px;border-bottom:1px solid #F0F1EC;\n  transition:background .15s;\n}\n.stmt-row:hover{background:#FAFAF7}\n.stmt-row:last-child{border-bottom:none}\n.stmt-l{font-size:12.5px;color:var(--ink-2)}\n.stmt-l .formula{\n  display:block;font-size:10.5px;color:var(--muted);margin-top:1px;\n  font-family:'JetBrains Mono',monospace;letter-spacing:-.01em;\n}\n.stmt-r{font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:500;white-space:nowrap}\n.stmt-row.sum{\n  background:#F7F7F3;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);\n}\n.stmt-row.sum .stmt-l{font-weight:700;color:var(--ink);font-size:13px}\n.stmt-row.sum .stmt-r{font-weight:700;font-size:14px}\n.stmt-row.key{background:var(--ink);color:#F2F2EE}\n.stmt-row.key .stmt-l{color:#F2F2EE;font-weight:500}\n.stmt-row.key .stmt-l .formula{color:rgba(242,242,238,.5)}\n.stmt-row.key .stmt-r{color:#fff;font-size:16px;font-weight:700}\n.stmt-divider{\n  padding:11px 20px 9px;font-size:10.5px;letter-spacing:.14em;\n  color:var(--muted);background:#FAFAF7;border-bottom:1px solid var(--rule);\n}\n\n/* ---------- 计划结果 ---------- */\n.plan-grid{\n  display:grid;grid-template-columns:repeat(4,1fr);\n  background:var(--card);border:1px solid var(--rule);border-top:none;border-radius:0 0 var(--r) var(--r);\n}\n.plan-cell{padding:20px;border-right:1px solid var(--rule);position:relative}\n.plan-cell:nth-child(4n){border-right:none}\n.plan-cell:nth-child(-n+4){border-bottom:1px solid var(--rule)}\n.plan-k{font-size:10.5px;letter-spacing:.1em;color:var(--muted);margin-bottom:9px}\n.plan-v{\n  font-family:'JetBrains Mono',monospace;font-size:22px;font-weight:700;\n  letter-spacing:-.02em;line-height:1.15;word-break:break-all;\n}\n.plan-v.pos{color:var(--green)}\n.plan-v.neg{color:var(--red)}\n.plan-n{font-size:11px;color:var(--muted);margin-top:7px}\n\n/* 瀑布 */\n.wf{background:var(--card);border:1px solid var(--rule);border-top:none;padding:22px 20px 16px}\n.wf-row{display:flex;align-items:center;gap:12px;margin-bottom:11px}\n.wf-label{\n  width:118px;flex-shrink:0;font-size:12px;color:var(--ink-2);text-align:right;\n  line-height:1.3;\n}\n.wf-bar-area{flex:1;height:26px;position:relative;background:#FAFAF7;border-radius:2px}\n.wf-bar{\n  position:absolute;height:100%;top:0;border-radius:2px;\n  transition:width .4s cubic-bezier(.4,0,.2,1);\n}\n.wf-val{\n  width:110px;flex-shrink:0;text-align:right;\n  font-family:'JetBrains Mono',monospace;font-size:12.5px;font-weight:700;\n}\n.wf-foot{\n  display:flex;justify-content:space-between;align-items:center;\n  margin-top:6px;padding-top:12px;border-top:1px dashed var(--rule);\n  font-size:11px;color:var(--muted);\n}\n\n/* ---------- 对照表 ---------- */\n.matrix{background:var(--card);border:1px solid var(--rule);border-top:none;border-radius:0 0 var(--r) var(--r);overflow:hidden}\n.mx-scroll{overflow-x:auto}\ntable.mx{width:100%;border-collapse:collapse;font-size:12px}\ntable.mx th{\n  text-align:right;padding:10px 14px;font-size:10.5px;font-weight:700;\n  letter-spacing:.06em;color:var(--muted);border-bottom:1px solid var(--rule);\n  white-space:nowrap;background:#FAFAF7;\n}\ntable.mx th:first-child{text-align:left}\ntable.mx td{\n  padding:9px 14px;text-align:right;border-bottom:1px solid #F0F1EC;\n  font-family:'JetBrains Mono',monospace;white-space:nowrap;\n}\ntable.mx td:first-child{text-align:left;font-weight:700}\ntable.mx tr:last-child td{border-bottom:none}\ntable.mx tr.loss td:first-child{color:var(--red)}\ntable.mx tr.profit td:first-child{color:var(--green)}\ntable.mx tr.here{background:var(--ink)}\ntable.mx tr.here td{color:#fff;border-color:rgba(255,255,255,.1)}\ntable.mx tr.here td:first-child{color:#fff}\ntable.mx tr.here .tag{\n  background:var(--red);color:#fff;padding:1px 6px;border-radius:2px;\n  font-size:9.5px;margin-left:6px;letter-spacing:.04em;\n}\ntable.mx td.neg{color:var(--red)}\ntable.mx td.pos{color:var(--green)}\ntable.mx tr.here td.neg{color:#FF9E8E}\ntable.mx tr.here td.pos{color:#7FD6B2}\n\n/* 趋势图 */\n.trend{background:var(--card);border:1px solid var(--rule);border-top:none;padding:18px 20px 14px}\n.trend svg{display:block;width:100%;height:auto}\n\n/* ---------- 口径说明 ---------- */\n.notes{\n  background:var(--card);border:1px solid var(--rule);border-radius:var(--r);\n  padding:0;overflow:hidden;\n}\n.notes-head{\n  padding:14px 18px;display:flex;align-items:center;justify-content:space-between;\n  cursor:pointer;user-select:none;\n}\n.notes-head h3{\n  font-family:'Noto Serif SC',serif;font-size:14px;font-weight:700;letter-spacing:.04em;\n  display:flex;align-items:center;gap:9px;\n}\n.notes-head h3::before{content:'';width:18px;height:1px;background:var(--red)}\n.notes-head .arrow{font-size:11px;color:var(--muted);transition:.2s}\n.notes.open .notes-head .arrow{transform:rotate(180deg)}\n.notes-body{display:none;padding:0 18px 18px;border-top:1px solid var(--rule)}\n.notes-body.show{display:block}\n.note-item{padding:11px 0;border-bottom:1px solid #F0F1EC}\n.note-item:last-child{border-bottom:none}\n.note-t{font-size:12.5px;font-weight:700;margin-bottom:3px;color:var(--ink)}\n.note-d{font-size:11.5px;color:var(--muted);line-height:1.65}\n.note-d b{color:var(--ink-2);font-weight:500}\n\n/* ---------- 商品库 ---------- */\n.lib{display:none}\n.lib.show{display:block}\n.lib-head{display:flex;align-items:baseline;gap:12px;margin-bottom:16px;padding-bottom:9px;border-bottom:2px solid var(--ink)}\n.lib-count{\n  font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--muted);\n  padding:1px 7px;border:1px solid var(--rule);border-radius:10px;\n}\n.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}\n.pcard{\n  background:var(--card);border:1px solid var(--rule);border-radius:var(--r);\n  padding:15px 16px;display:flex;flex-direction:column;gap:11px;\n  cursor:pointer;transition:.18s;\n}\n.pcard:hover{border-color:var(--ink);transform:translateY(-2px)}\n.pcard-t{\n  font-size:12.5px;line-height:1.5;font-weight:500;\n  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;\n  overflow:hidden;min-height:38px;\n}\n.pcard-b{display:flex;align-items:baseline;gap:10px}\n.pcard-p{\n  font-family:'Noto Serif SC',serif;font-size:23px;font-weight:700;color:var(--red);\n}\n.pcard-s{font-size:11px;color:var(--muted)}\n.pcard-l{font-size:10.5px;color:var(--muted);letter-spacing:.03em}\n.empty{\n  text-align:center;padding:64px 24px;background:var(--card);\n  border:1px solid var(--rule);border-radius:var(--r);\n}\n.empty-ic{width:46px;height:46px;margin:0 auto 16px;opacity:.28}\n.empty h4{\n  font-family:'Noto Serif SC',serif;font-size:16px;margin-bottom:8px;letter-spacing:.03em;\n}\n.empty p{font-size:12.5px;color:var(--muted);line-height:1.7;max-width:420px;margin:0 auto}\n.empty .cta{\n  display:inline-flex;align-items:center;gap:7px;margin-top:18px;\n  padding:9px 18px;background:var(--ink);color:#F2F2EE;border-radius:var(--r);\n  font-size:12.5px;font-weight:500;transition:.18s;\n}\n.empty .cta:hover{background:#000}\n\n/* ---------- 弹窗 ---------- */\n.scrim{\n  display:none;position:fixed;inset:0;background:rgba(25,26,23,.55);\n  z-index:200;align-items:center;justify-content:center;padding:24px;\n}\n.scrim.show{display:flex}\n.dialog{\n  background:var(--card);border-radius:var(--r);width:600px;max-width:100%;\n  max-height:88vh;overflow-y:auto;\n}\n.dialog-head{\n  padding:18px 24px;border-bottom:1px solid var(--rule);\n  display:flex;align-items:center;justify-content:space-between;\n}\n.dialog-head h3{font-family:'Noto Serif SC',serif;font-size:17px;font-weight:700;letter-spacing:.03em}\n.dialog-x{font-size:20px;color:var(--muted);line-height:1;padding:2px 6px}\n.dialog-x:hover{color:var(--ink)}\n.dialog-body{padding:22px 24px 24px}\n.dialog-body p{font-size:12.5px;color:var(--ink-2);line-height:1.75;margin-bottom:10px}\n.dialog-body p.warn{\n  background:var(--amber);border-left:2px solid var(--red);\n  padding:9px 12px;color:var(--amber-ink);font-size:11.5px;border-radius:2px;\n}\n.bm-slot{text-align:center;padding:6px 0 4px}\n.bm-link{\n  display:inline-block;padding:12px 28px;background:var(--red);color:#fff;\n  border-radius:var(--r);font-size:14px;font-weight:700;text-decoration:none;\n  letter-spacing:.03em;cursor:grab;user-select:all;\n  box-shadow:0 2px 0 #9d2d19;\n}\n.bm-code{\n  background:var(--paper-2);border:1px solid var(--rule);border-radius:var(--r);\n  padding:11px;font-family:'JetBrains Mono',monospace;font-size:10px;color:var(--muted);\n  word-break:break-all;max-height:110px;overflow-y:auto;margin-top:10px;line-height:1.6;\n}\n.steps-ol{margin:0;padding-left:0;list-style:none}\n.steps-ol li{\n  display:flex;gap:11px;margin-bottom:11px;font-size:12.5px;color:var(--ink-2);line-height:1.65;\n}\n.steps-ol li .n{\n  width:19px;height:19px;flex-shrink:0;border-radius:50%;background:var(--ink);color:#F2F2EE;\n  font-size:10.5px;font-weight:700;display:flex;align-items:center;justify-content:center;\n}\n.dialog-foot{padding:0 24px 22px}\n\n/* ---------- 提示条 ---------- */\n.toast{\n  position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);\n  background:var(--ink);color:#F2F2EE;padding:10px 18px;border-radius:var(--r);\n  font-size:12.5px;opacity:0;pointer-events:none;transition:.25s;z-index:300;\n  box-shadow:0 6px 24px rgba(0,0,0,.22);\n}\n.toast.show{opacity:1;transform:translate(-50%,0)}\n\n/* ---------- 响应 ---------- */\n@media (max-width:1240px){\n  .shell{grid-template-columns:352px minmax(0,1fr);gap:20px;padding:20px}\n  .plan-grid{grid-template-columns:repeat(2,1fr)}\n  .plan-cell:nth-child(2){border-right:none}\n  .plan-cell:nth-child(-n+2){border-bottom:1px solid var(--rule)}\n  .shell::before{left:calc(20px + 352px + 10px)}\n}\n\n/* 窄屏：单列堆叠，去掉固定最小宽度与吸顶左栏 */\n@media (max-width:1100px){\n  .shell{grid-template-columns:minmax(0,1fr);gap:18px;padding:16px}\n  .rail{position:static;top:auto;max-height:none;overflow:visible;padding-right:0}\n  .topbar{height:auto;flex-wrap:wrap;padding:10px 14px;gap:10px 12px}\n  .searcher{order:3;flex:1 1 100%;max-width:none}\n  .brand-hint{display:none}\n  .top-actions{margin-left:auto}\n  .triad{grid-template-columns:minmax(0,1fr)}\n  .triad-item{border-left:none;padding-left:0;padding-top:14px;border-top:1px solid var(--rule)}\n  .triad-item:first-child{border-top:none;padding-top:0}\n  .sec-desc{display:none}\n  .shell::before{display:none}\n}\n\n@media (max-width:720px){\n  .verdict{font-size:23px;line-height:1.45}\n  .plan-grid{grid-template-columns:1fr}\n  .plan-cell{border-right:none!important}\n  .period-toggle{margin-left:0}\n  .sec-head{flex-wrap:wrap}\n  .stmt-row{padding:10px 12px}\n  .ruler-head{flex-wrap:wrap;gap:4px}\n  table{font-size:11.5px}\n  th,td{padding:7px 6px}\n}\n\n@media (max-width:480px){\n  .brand-name{font-size:16px}\n  .top-actions .tbtn{padding:0 9px;font-size:11px}\n  .verdict{font-size:20px}\n  .hero{padding:20px 16px}\n}\n";

  var HTML = "<header class=\"topbar\">\n  <div class=\"brand\">\n    <span class=\"brand-name\">投流 ROI 测算台</span>\n    <span class=\"brand-sep\"></span>\n    <span class=\"brand-hint\">保本线 · 单笔账 · 放量决策</span>\n  </div>\n  <div class=\"searcher\">\n    <input id=\"grabKeyword\" type=\"text\" placeholder=\"输入商品名，去 1688 找一件代发货源\">\n    <button id=\"grabGo\">去 1688 搜货</button>\n  </div>\n  <div class=\"top-actions\">\n    <button class=\"tbtn\" id=\"openBookmark\">\n      <svg width=\"12\" height=\"12\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z\"/></svg>\n      装抓取书签\n    </button>\n    <button class=\"tbtn\" id=\"backToLib\">商品库</button>\n    <button class=\"tbtn\" id=\"wipe\">清空</button>\n  </div>\n</header>\n\n\n<div class=\"shell\">\n  <aside class=\"rail\" id=\"rail\">\n    \n    <section class=\"panel\">\n      <div class=\"panel-head\">\n        <span class=\"panel-title\"><i></i>输入参数</span>\n        <span style=\"font-size:10.5px;color:var(--muted)\">黄底为可改项</span>\n      </div>\n      <div class=\"panel-body\">\n\n        <div class=\"field\">\n          <div class=\"field-label\"><span>售价</span><span class=\"u\">元 / 单</span></div>\n          <div class=\"entry\"><input id=\"inPrice\" type=\"number\" step=\"0.01\" min=\"0\" value=\"19.90\"><span class=\"suf\">元</span></div>\n        </div>\n\n        <div class=\"field\">\n          <div class=\"field-label\"><span>货品成本＋运费</span><span class=\"u\">元 / 单</span></div>\n          <div class=\"entry\"><input id=\"inCost\" type=\"number\" step=\"0.01\" min=\"0\" value=\"3.00\"><span class=\"suf\">元</span></div>\n        </div>\n\n        <div class=\"row2\">\n          <div class=\"field\">\n            <div class=\"field-label\"><span>平台扣点</span><span class=\"u\">%</span></div>\n            <div class=\"entry\"><input id=\"inPlat\" type=\"number\" step=\"0.1\" min=\"0\" value=\"5\"><span class=\"suf\">%</span></div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>广告返点</span><span class=\"u\">%</span></div>\n            <div class=\"entry\"><input id=\"inRebate\" type=\"number\" step=\"0.5\" min=\"0\" max=\"99\" value=\"0\"><span class=\"suf\">%</span></div>\n          </div>\n        </div>\n\n        <div class=\"row2\">\n          <div class=\"field\">\n            <div class=\"field-label\"><span>退货率</span><span class=\"u\">%</span></div>\n            <div class=\"entry\"><input id=\"inRefund\" type=\"number\" step=\"0.5\" min=\"0\" max=\"99\" value=\"0\"><span class=\"suf\">%</span></div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>退货单损失</span><span class=\"u\">元</span></div>\n            <div class=\"entry\"><input id=\"inRefundLoss\" type=\"number\" step=\"0.01\" min=\"0\" value=\"2.00\" placeholder=\"留空=成本运费全损\"><span class=\"suf\">元</span></div>\n            <div id=\"refundLossHint\" style=\"font-size:10px;line-height:1.5;color:#8a8f88;margin-top:4px\">当前退货率 0%，退货单损失暂不生效</div>\n          </div>\n        </div>\n\n        <div class=\"row2\">\n          <div class=\"field\">\n            <div class=\"field-label\"><span>计划广告消耗</span><span class=\"u\">账面</span></div>\n            <div class=\"entry\"><input id=\"inSpend\" type=\"number\" step=\"100\" min=\"0\" value=\"200000\"><span class=\"suf\">元</span></div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>目标投流 ROI</span><span class=\"u\">GMV/消耗</span></div>\n            <div class=\"entry\"><input id=\"inRoi\" type=\"number\" step=\"0.01\" min=\"0\" value=\"1.20\"><span class=\"suf\">倍</span></div>\n          </div>\n        </div>\n\n        <div class=\"legend-input\">\n          <span class=\"legend-swatch\"></span>\n          <span>ROI 口径＝支付 GMV ÷ 账面广告消耗</span>\n        </div>\n\n        \n        <div style=\"margin-top:14px;padding-top:12px;border-top:1px dashed var(--rule)\">\n          <div class=\"field-label\" style=\"margin-bottom:8px\">\n            <span>分销商家佣金</span><span class=\"u\">按支付单计提</span>\n          </div>\n          <div class=\"seg\" id=\"commSeg\">\n            <button data-cm=\"percent\" class=\"on\">按销售额 %</button>\n            <button data-cm=\"fixed\">固定元 / 单</button>\n          </div>\n          <div class=\"entry\" id=\"commEntryPercent\">\n            <input id=\"inCommRate\" type=\"number\" step=\"0.5\" min=\"0\" max=\"99\" value=\"0\"><span class=\"suf\">%</span>\n          </div>\n          <div class=\"entry\" id=\"commEntryFixed\" style=\"display:none\">\n            <input id=\"inCommFixed\" type=\"number\" step=\"0.5\" min=\"0\" value=\"0\"><span class=\"suf\">元</span>\n          </div>\n        </div>\n\n        \n        <button class=\"advanced-toggle\" id=\"advToggle\">\n          <span>高级成本项（默认不计）</span>\n          <span class=\"arrow\">▾</span>\n        </button>\n        <div class=\"advanced-body\" id=\"advBody\">\n          <div class=\"row2\">\n            <div class=\"field\">\n              <div class=\"field-label\"><span>支付通道费</span><span class=\"u\">%</span></div>\n              <div class=\"entry\"><input id=\"inPay\" type=\"number\" step=\"0.01\" min=\"0\" value=\"0\"><span class=\"suf\">%</span></div>\n            </div>\n            <div class=\"field\">\n              <div class=\"field-label\"><span>退货运费险</span><span class=\"u\">元 / 单</span></div>\n              <div class=\"entry\"><input id=\"inIns\" type=\"number\" step=\"0.1\" min=\"0\" value=\"0\"><span class=\"suf\">元</span></div>\n            </div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>其他杂费（客服 / 包材 / 人工）</span><span class=\"u\">元 / 单</span></div>\n            <div class=\"entry\"><input id=\"inOther\" type=\"number\" step=\"0.1\" min=\"0\" value=\"0\"><span class=\"suf\">元</span></div>\n          </div>\n          <div style=\"font-size:10.5px;color:var(--muted);line-height:1.6;padding-top:2px\">\n            飞书测算表默认不计这三项。填入后会同步进入单笔毛利与保本线。\n          </div>\n        </div>\n\n      </div>\n    </section>\n\n    \n    <section class=\"panel\">\n      <div class=\"panel-head\">\n        <span class=\"panel-title\"><i></i>SKU 规格</span>\n        <button id=\"addSku\" style=\"font-size:11px;color:var(--red);font-weight:700;letter-spacing:.04em\">＋ 新增</button>\n      </div>\n      <div class=\"panel-body\">\n        <div class=\"field\">\n          <div class=\"field-label\"><span>规格名称</span><span class=\"u\" id=\"skuHint\">如：单件 / 29.9 两件装</span></div>\n          <div class=\"entry plain\"><input id=\"skuName\" type=\"text\" style=\"font-family:'Noto Sans SC';padding-right:11px\" placeholder=\"默认规格\"></div>\n        </div>\n        <div class=\"row2\">\n          <div class=\"field\">\n            <div class=\"field-label\"><span>进货总价</span><span class=\"u\">本包</span></div>\n            <div class=\"entry plain\"><input id=\"skuCost\" type=\"number\" step=\"0.01\" min=\"0\" value=\"3.00\"><span class=\"suf\">元</span></div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>本包件数</span><span class=\"u\">件</span></div>\n            <div class=\"entry plain\"><input id=\"skuPieces\" type=\"number\" step=\"1\" min=\"1\" value=\"1\"><span class=\"suf\">件</span></div>\n          </div>\n        </div>\n        <div class=\"row2\">\n          <div class=\"field\">\n            <div class=\"field-label\"><span>代发运费</span><span class=\"u\">元 / 单</span></div>\n            <div class=\"entry plain\"><input id=\"skuShip\" type=\"number\" step=\"0.1\" min=\"0\" value=\"0\"><span class=\"suf\">元</span></div>\n          </div>\n          <div class=\"field\">\n            <div class=\"field-label\"><span>每单售卖件数</span><span class=\"u\">件</span></div>\n            <div class=\"entry plain\"><input id=\"skuSalePieces\" type=\"number\" step=\"1\" min=\"1\" value=\"1\"><span class=\"suf\">件</span></div>\n          </div>\n        </div>\n        <div class=\"legend-input\" style=\"margin-top:2px\">\n          <span class=\"legend-swatch\" style=\"background:var(--card)\"></span>\n          <span id=\"skuCalcNote\">单件成本 ¥3.00 · 折算到每单</span>\n        </div>\n      </div>\n    </section>\n  </aside>\n\n  \n  <main class=\"stage\" id=\"stage\">\n\n    \n    <div class=\"lib\" id=\"lib\">\n      <div class=\"lib-head\">\n        <span class=\"sec-title serif\">商品库</span>\n        <span class=\"lib-count\" id=\"libCount\">0 件</span>\n        <span class=\"sec-desc\">抓取后点卡片进入测算，可建多个 SKU</span>\n      </div>\n      <div class=\"pgrid\" id=\"pgrid\"></div>\n      <div class=\"empty\" id=\"libEmpty\">\n        <svg class=\"empty-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.4\"><path d=\"M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4\"/></svg>\n        <h4>还没有抓取到货源</h4>\n        <p>先装好抓取书签，去 1688 搜商品，在结果页点一下书签，标题、进货价、运费会直接回填到这里。</p>\n        <button class=\"cta\" id=\"emptyCta\">\n          <svg width=\"13\" height=\"13\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z\"/></svg>\n          安装抓取书签\n        </button>\n      </div>\n    </div>\n\n    \n    <div id=\"workbench\" class=\"wb\">\n\n      <div class=\"sku-strip\">\n        <div class=\"sku-head\">\n          <span class=\"sku-title serif\" id=\"wbProduct\" style=\"letter-spacing:.02em;font-size:13px;color:var(--ink);font-weight:700\">商品测算</span>\n          <a id=\"wbLink\" href=\"#\" target=\"_blank\" style=\"font-size:11px;color:var(--muted);border-bottom:1px solid var(--rule)\">查看 1688 原页</a>\n        </div>\n        <div class=\"sku-list\" id=\"skuList\"></div>\n      </div>\n\n      \n      <section class=\"verdict\">\n        <div class=\"verdict-eyebrow\">当前模型判定</div>\n        <div class=\"verdict-line\" id=\"verdictLine\">—</div>\n        <div class=\"verdict-sub\" id=\"verdictSub\">—</div>\n\n        <div class=\"triad\">\n          <div class=\"triad-item\">\n            <div class=\"triad-k\">保本 ROI（含退货＋返点）</div>\n            <div class=\"triad-v\" id=\"tBe\">—</div>\n            <div class=\"triad-note\">低于它，放量就是亏</div>\n          </div>\n          <div class=\"triad-item\">\n            <div class=\"triad-k\">目标 ROI</div>\n            <div class=\"triad-v mono\" id=\"tRoi\">—</div>\n            <div class=\"triad-note\" id=\"tRoiNote\">账面口径</div>\n          </div>\n          <div class=\"triad-item\">\n            <div class=\"triad-k\">每单净利</div>\n            <div class=\"triad-v mono\" id=\"tUnit\">—</div>\n            <div class=\"triad-note\">低于 1 元说明模型太薄</div>\n          </div>\n        </div>\n\n        <div class=\"ruler-wrap\">\n          <div class=\"ruler-head\">\n            <span class=\"ruler-title serif\">保本线标尺</span>\n            <span class=\"ruler-read\">目标 ROI <b id=\"rulerRoi\">0.00</b> · 保本 ROI <b id=\"rulerBe\">0.00</b></span>\n          </div>\n          <div class=\"track\" id=\"track\">\n            <div class=\"zone-loss\" id=\"zoneLoss\"></div>\n            <div class=\"zone-profit\" id=\"zoneProfit\"></div>\n            <div class=\"ruler-ticks\" id=\"ticks\"></div>\n            <div class=\"be-line\" id=\"beLine\"></div>\n            <div class=\"be-flag\" id=\"beFlag\">保本 0.00</div>\n            <div class=\"cur-mark\" id=\"curMark\">\n              <div class=\"cur-needle\"></div>\n            </div>\n          </div>\n          <div class=\"ruler-foot\">\n            <span>← 亏损区</span>\n            <span id=\"footMargin\">净毛利率 0%</span>\n            <span>盈利区 →</span>\n          </div>\n        </div>\n      </section>\n\n      \n      <section>\n        <div class=\"sec-head\">\n          <span class=\"sec-num\">01</span>\n          <span class=\"sec-title serif\">单笔账</span>\n          <span class=\"sec-desc\" id=\"stmtDesc\">按支付单口径，含退货摊薄</span>\n        </div>\n        <div class=\"statement\" id=\"statement\"></div>\n      </section>\n\n      \n      <section>\n        <div class=\"sec-head\">\n          <span class=\"sec-num\">02</span>\n          <span class=\"sec-title serif\">按计划消耗的预计结果</span>\n          <span class=\"sec-desc\" id=\"planDesc\">消耗 × 目标 ROI</span>\n        </div>\n        <div class=\"plan-grid\" id=\"planGrid\"></div>\n        <div class=\"wf\" id=\"waterfall\"></div>\n      </section>\n\n      \n      <section>\n        <div class=\"sec-head\">\n          <span class=\"sec-num\">03</span>\n          <span class=\"sec-title serif\">不同 ROI 下的利润对照</span>\n          <span class=\"sec-desc\">消耗固定在当前计划值</span>\n        </div>\n        <div class=\"trend\" id=\"trend\"></div>\n        <div class=\"matrix\">\n          <div class=\"mx-scroll\">\n            <table class=\"mx\">\n              <thead>\n                <tr>\n                  <th>投流 ROI</th>\n                  <th>支付 GMV</th>\n                  <th>广告前毛利</th>\n                  <th>实际广告支出</th>\n                  <th>净利</th>\n                  <th>净利 / GMV</th>\n                  <th>每单净利</th>\n                </tr>\n              </thead>\n              <tbody id=\"mxBody\"></tbody>\n            </table>\n          </div>\n        </div>\n      </section>\n\n      \n      <section class=\"notes\" id=\"notes\">\n        <div class=\"notes-head\" id=\"notesHead\">\n          <h3 class=\"serif\">计算口径与假设</h3>\n          <span class=\"arrow\">▾</span>\n        </div>\n        <div class=\"notes-body\" id=\"notesBody\"></div>\n      </section>\n\n    </div>\n  </main>\n</div>\n\n\n<div class=\"scrim\" id=\"bmScrim\">\n  <div class=\"dialog\">\n    <div class=\"dialog-head\">\n      <h3>安装 1688 抓取书签</h3>\n      <button class=\"dialog-x\" id=\"bmClose\">×</button>\n    </div>\n    <div class=\"dialog-body\">\n      <ol class=\"steps-ol\">\n        <li><span class=\"n\">1</span><span>按 <b>Ctrl + Shift + B</b> 调出浏览器书签栏。</span></li>\n        <li><span class=\"n\">2</span><span>把下面这个红色按钮 <b>拖到书签栏空白处</b>，即完成安装。</span></li>\n        <li><span class=\"n\">3</span><span>去 1688 搜索商品，在结果页点一下书签，数据自动回填。</span></li>\n      </ol>\n      <div class=\"bm-slot\">\n        <a class=\"bm-link\" id=\"bmLink\" href=\"#\">抓取 1688 商品</a>\n      </div>\n      <p class=\"warn\">拖不动的话：右键上方按钮 → 复制链接地址 → 手动新建书签，把这段代码粘进「网址」栏。</p>\n      <div class=\"bm-code\" id=\"bmCode\"></div>\n    </div>\n    <div class=\"dialog-foot\">\n      <button class=\"bm-link\" id=\"bmDone\" style=\"width:100%;box-shadow:none;background:var(--ink);font-size:13px\">知道了</button>\n    </div>\n  </div>\n</div>\n\n<div class=\"toast\" id=\"toast\"></div>";

  var FONT_HREF = 'https://miaoda.feishu.cn/fonts/css2?family=Noto+Serif+SC:wght@600;700;900&family=Noto+Sans+SC:wght@300;400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap';

  function ensureFonts() {
    if (document.querySelector('link[data-roi-calc-fonts]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = FONT_HREF;
    l.setAttribute('data-roi-calc-fonts', '');
    document.head.appendChild(l);
  }

  function mount(target, options) {
    var host = typeof target === 'string' ? document.querySelector(target) : target;
    if (!host) throw new Error('ROICalcPanel.mount: 找不到挂载节点 ' + target);

    var opts = options || {};
    if (opts.fonts !== false) ensureFonts();

    // 默认隔离，避免两个实例互相覆盖
    var shadow = host.shadowRoot;
    if (!shadow) shadow = host.attachShadow({ mode: 'open' });

    var style = document.createElement('style');
    style.textContent = CSS;
    shadow.appendChild(style);

    // 嵌入到固定高度容器时，左栏不该再按视口高度吸顶，交给容器的滚动条统一处理
    if (opts.height) {
      var fix = document.createElement('style');
      fix.textContent = '.rail{position:static!important;max-height:none!important;overflow:visible!important}';
      shadow.appendChild(fix);
    }

    var holder = document.createElement('div');
    holder.className = 'roi-calc-root';
    if (opts.height) {
      holder.style.height = (typeof opts.height === 'number' ? opts.height + 'px' : opts.height);
      holder.style.overflow = 'auto';
    }
    holder.innerHTML = HTML;
    shadow.appendChild(holder);

    // 宿主已有自己的标题/搜索区时，可隐藏组件自带顶栏
    if (opts.hideHeader) {
      var bar = shadow.querySelector('.topbar');
      if (bar) bar.style.display = 'none';
    }

    var root = shadow;
    var storageKey = opts.storageKey || 'roi_lib_v2';
    var OPTS = {
      standaloneUrl: opts.standaloneUrl || '',
      readHash: opts.readHash === true,
      scrollIntoView: opts.scrollIntoView,
      onReady: opts.onReady
    };

    var STORE = {
      get: function () {
        try { return (opts.storage || global.localStorage).getItem(storageKey); }
        catch (e) { return null; }
      },
      set: function (v) {
        try { (opts.storage || global.localStorage).setItem(storageKey, v); } catch (e) {}
      },
      remove: function () {
        try { (opts.storage || global.localStorage).removeItem(storageKey); } catch (e) {}
      }
    };

/* ============================================================
   状态
   ============================================================ */
var S = {
  products: [],
  current: null,
  skus: [],
  activeSku: null,
  commMode: 'percent',
  inLib: true
};

function $(id){ return root.getElementById(id); }
function num(id){ var v = parseFloat($(id).value); return isNaN(v) ? 0 : v; }
function money(n){
  var neg = n < 0; n = Math.abs(n);
  var s = n.toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
  return (neg?'-':'')+'¥'+s;
}
function plain(n,d){
  d = (d===undefined)?2:d;
  var neg = n < 0; n = Math.abs(n);
  var s = n.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
  return (neg?'-':'')+s;
}
function pct(n,d){ d=(d===undefined)?1:d; return plain(n,d)+'%'; }
function uid(){ return 'k'+Date.now()+Math.random().toString(36).slice(2,6); }

var toastTimer = null;
function toast(msg){
  var el = $('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ el.classList.remove('show'); }, 2200);
}

/* ============================================================
   1688 跳转
   ============================================================ */
function gotoSite1688(){
  var kw = $('grabKeyword').value.trim();
  if(!kw){ $('grabKeyword').focus(); return; }
  window.open('https://s.1688.com/selloffer/offer_search.htm?keywords=' + encodeURIComponent(kw), '_blank');
}
$('grabGo').addEventListener('click', gotoSite1688);
$('grabKeyword').addEventListener('keydown', function(e){ if(e.key === 'Enter') gotoSite1688(); });

/* ============================================================
   书签生成
   ============================================================ */
function buildBookmarklet(){
  var here = OPTS.standaloneUrl || (location.href.split('#')[0]);
  var js = [
    '(function(){',
    'var out=[];',
    'function T(e){return e?e.textContent.replace(/\\s+/g," ").trim():""}',
    'function P(e){if(!e)return"";var m=T(e).match(/[0-9]+(?:\\.[0-9]+)?/);return m?m[0]:""}',
    'var cards=document.querySelectorAll("[data-offer-id],.offer-list-row,.sm-offerItem,.card-offer,.offer-item,.feeds-card,.card");',
    'if(cards.length>2){',
    '  for(var i=0;i<cards.length&&out.length<40;i++){',
    '    var c=cards[i];',
    '    var a=c.querySelector(".offer-title a,.title a,.subject a,a[href*=offer]");',
    '    var t=T(a)||T(c.querySelector(".title,.offer-title,.subject"));',
    '    if(!t||t.length<4)continue;',
    '    var p=P(c.querySelector(".price .num,.price em,.price,.num"));',
    '    var s=T(c.querySelector(".freight,.shipping,.icon-freight,.post"));',
    '    out.push({title:t,price:p,shipping:s,link:a?a.href:""});',
    '  }',
    '}',
    'if(!out.length){',
    '  var t2=T(document.querySelector(".d-title,.title-text,h1,.mod-detail-title"))||document.title;',
    '  var p2=P(document.querySelector(".price .num,.mod-detail-price .price,.price"));',
    '  out.push({title:t2,price:p2,shipping:"",link:location.href});',
    '}',
    'if(!out.length){alert("没找到商品，请在 1688 搜索结果页或详情页使用");return}',
    'var enc=btoa(unescape(encodeURIComponent(JSON.stringify(out))));',
    'window.open("' + here + '#grab="+enc,"_blank");',
    '})()'
  ].join('');
  return 'javascript:' + js;
}
function showBookmark(){
  var bm = buildBookmarklet();
  $('bmLink').href = bm;
  $('bmCode').textContent = bm;
  $('bmScrim').classList.add('show');
}
$('openBookmark').addEventListener('click', showBookmark);
$('emptyCta').addEventListener('click', showBookmark);
$('bmClose').addEventListener('click', function(){ $('bmScrim').classList.remove('show'); });
$('bmDone').addEventListener('click', function(){ $('bmScrim').classList.remove('show'); });
$('bmScrim').addEventListener('click', function(e){ if(e.target === this) this.classList.remove('show'); });

/* ============================================================
   抓取回填
   ============================================================ */
function pullGrab(){
  var m = location.hash.match(/#grab=(.+)/);
  if(!m) return;
  try{
    var rows = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if(rows && rows.length){
      var added = 0;
      rows.forEach(function(r){
        if(!r.title || r.title.length < 2) return;
        r.title = r.title.slice(0,120);
        if(S.products.some(function(x){ return x.title === r.title; })) return;
        S.products.push(r); added++;
      });
      saveLib();
      renderLib();
      toast('抓到 ' + added + ' 件商品');
      showLib();
    }
    history.replaceState(null,'',location.pathname + location.search);
  }catch(err){ toast('数据解析失败，请重试'); }
}

/* ============================================================
   本地留存
   ============================================================ */
function saveLib(){
  try{ STORE.set(JSON.stringify(S.products)); }catch(e){}
}
function loadLib(){
  try{
    var s = STORE.get();
    if(s) S.products = JSON.parse(s) || [];
  }catch(e){ S.products = []; }
}

/* ============================================================
   商品库渲染
   ============================================================ */
function esc(s){
  return String(s===undefined||s===null?'':s).replace(/[&<>"']/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function renderLib(){
  $('libCount').textContent = S.products.length + ' 件';
  var grid = $('pgrid');
  if(!S.products.length){
    grid.innerHTML = '';
    $('libEmpty').style.display = 'block';
    return;
  }
  $('libEmpty').style.display = 'none';
  grid.innerHTML = S.products.map(function(p,i){
    var price = p.price ? '¥' + p.price : '待填';
    var ship = p.shipping ? p.shipping : '运费待查';
    return '<div class="pcard" data-i="' + i + '">'
      + '<div class="pcard-t">' + esc(p.title) + '</div>'
      + '<div class="pcard-b"><span class="pcard-p">' + esc(price) + '</span>'
      + '<span class="pcard-s">' + esc(ship) + '</span></div>'
      + '<div class="pcard-l">点击进入测算 →</div>'
      + '</div>';
  }).join('');
  Array.prototype.forEach.call(grid.querySelectorAll('.pcard'), function(el){
    el.addEventListener('click', function(){
      enterProduct(parseInt(el.dataset.i,10));
    });
  });
}
function showLib(){
  S.inLib = true;
  $('lib').classList.add('show');
  $('workbench').classList.remove('show');
}
function enterProduct(i){
  var p = S.products[i];
  if(!p) return;
  S.current = p;
  S.inLib = false;
  $('lib').classList.remove('show');
  $('workbench').classList.add('show');
  var title = p.title || '未命名商品';
  $('wbProduct').textContent = title.length > 46 ? title.slice(0,46)+'…' : title;
  if(p.link){
    $('wbLink').href = p.link;
    $('wbLink').style.display = 'inline';
  }else{
    $('wbLink').style.display = 'none';
  }
  var base = p.price ? parseFloat(p.price) : 3;
  S.skus = [{
    id: uid(), name: '默认规格',
    cost: base, pieces: 1, ship: 0, salePieces: 1
  }];
  S.activeSku = S.skus[0].id;
  $('inPrice').value = (Math.round(base*4*100)/100).toFixed(2);
  renderSkuChips();
  loadSku();
  refresh();
  try{ if(OPTS.scrollIntoView !== false && host && host.scrollIntoView){ host.scrollIntoView({behavior:'smooth',block:'start'}); } }catch(e){}
}

/* ============================================================
   SKU
   ============================================================ */
function renderSkuChips(){
  $('skuList').innerHTML = S.skus.map(function(k){
    var on = k.id === S.activeSku ? ' on' : '';
    return '<div class="sku-chip' + on + '" data-id="' + k.id + '">'
      + esc(k.name || '未命名')
      + '<span class="x" data-del="' + k.id + '">✕</span></div>';
  }).join('');
  Array.prototype.forEach.call($('skuList').querySelectorAll('.sku-chip'), function(el){
    el.addEventListener('click', function(e){
      if(e.target.dataset.del){ removeSku(e.target.dataset.del); return; }
      stashSku();
      S.activeSku = el.dataset.id;
      renderSkuChips(); loadSku(); refresh();
    });
  });
}
function loadSku(){
  var k = S.skus.filter(function(x){ return x.id === S.activeSku; })[0];
  if(!k) return;
  $('skuName').value = k.name || '';
  $('skuCost').value = k.cost;
  $('skuPieces').value = k.pieces;
  $('skuShip').value = k.ship;
  $('skuSalePieces').value = k.salePieces;
  syncSkuNote();
}
function stashSku(){
  var k = S.skus.filter(function(x){ return x.id === S.activeSku; })[0];
  if(!k) return;
  k.name = $('skuName').value.trim();
  k.cost = num('skuCost');
  k.pieces = Math.max(1, parseInt($('skuPieces').value,10) || 1);
  k.ship = num('skuShip');
  k.salePieces = Math.max(1, parseInt($('skuSalePieces').value,10) || 1);
}
function addSku(){
  stashSku();
  var k = { id: uid(), name: '规格' + (S.skus.length + 1), cost: 3, pieces: 1, ship: 0, salePieces: 1 };
  S.skus.push(k);
  S.activeSku = k.id;
  renderSkuChips(); loadSku(); refresh();
}
function removeSku(id){
  if(S.skus.length <= 1){ toast('至少保留一个 SKU'); return; }
  S.skus = S.skus.filter(function(x){ return x.id !== id; });
  if(S.activeSku === id) S.activeSku = S.skus[0].id;
  renderSkuChips(); loadSku(); refresh();
}
function syncSkuNote(){
  var cost = num('skuCost');
  var pieces = Math.max(1, parseInt($('skuPieces').value,10) || 1);
  var salePieces = Math.max(1, parseInt($('skuSalePieces').value,10) || 1);
  var ship = num('skuShip');
  var perPiece = cost / pieces;
  var perOrder = perPiece * salePieces + ship;
  var sale = num('inPrice');

  // SKU 折算结果写回「货品成本＋运费」，成为唯一权威值
  $('inCost').value = perOrder.toFixed(2);

  $('skuCalcNote').textContent =
    '单件 ' + money(perPiece) + ' × ' + salePieces + ' 件 + 运费 ' + money(ship)
    + ' ＝ 每单 ' + money(perOrder)
    + (sale > 0 ? '（占售价 ' + pct(perOrder/sale*100,1) + '）' : '');
}
$('addSku').addEventListener('click', addSku);
['skuName','skuCost','skuPieces','skuShip','skuSalePieces'].forEach(function(id){
  var el = $(id);
  var ev = (el.tagName === 'INPUT' && el.type === 'text') ? 'input' : 'input';
  el.addEventListener(ev, function(){ stashSku(); syncSkuNote(); renderSkuChips(); refresh(); });
});

/* ============================================================
   核心模型（严格对齐飞书测算表）
   ============================================================ */
function model(){
  var sku = S.skus.filter(function(x){ return x.id === S.activeSku; })[0];
  if(!sku){ return null; }

  var price      = num('inPrice');
  var goodsCost  = num('inCost');
  var platRate   = num('inPlat')   / 100;
  var rebate     = Math.min(num('inRebate') / 100, 0.99);
  var refundRate = Math.min(num('inRefund') / 100, 0.99);
  var refundLossIn = $('inRefundLoss').value.trim();
  var refundLoss = refundLossIn === '' ? goodsCost : Math.max(0, num('inRefundLoss'));
  var spend      = num('inSpend');
  var targetRoi  = num('inRoi');

  var payRate    = num('inPay')   / 100;
  var insurance  = num('inIns');
  var otherCost  = num('inOther');

  var comm = (S.commMode === 'percent')
    ? price * (num('inCommRate') / 100)
    : num('inCommFixed');

  // 单笔毛利（不退货）
  var platFee = price * platRate;
  var payFee  = price * payRate;
  var gross   = price - goodsCost - platFee - payFee - insurance - otherCost - comm;
  var grossRate = price > 0 ? gross / price : 0;

  // 单笔净毛利（含退货）＝ 成交毛利 ×(1-退货率) － 退货单损失 × 退货率
  var netUnit  = gross * (1 - refundRate) - refundRate * refundLoss;
  var netRate  = price > 0 ? netUnit / price : 0;

  // 每单广告费上限（账面）＝ 净毛利 ÷ (1－返点)
  var adCap = (1 - rebate) > 0 ? netUnit / (1 - rebate) : Infinity;

  // 保本 ROI
  var beRoi      = netRate > 0 ? (1 - rebate) / netRate : Infinity;
  var beRoiNoRef = gross > 0   ? (1 - rebate) / grossRate : Infinity;
  var beRoiNoRb  = netUnit > 0 ? price / netUnit : Infinity;

  // 按计划消耗的结果
  var gmv        = spend * targetRoi;
  var orders     = price > 0 ? gmv / price : 0;
  var grossBeforeAd = gmv * netRate;
  var realAd     = spend * (1 - rebate);
  var profit     = grossBeforeAd - realAd;
  var profitRate = gmv > 0 ? profit / gmv : 0;
  var unitProfit = orders > 0 ? profit / orders : 0;

  return {
    price:price, goodsCost:goodsCost, platFee:platFee, payFee:payFee,
    insurance:insurance, otherCost:otherCost, comm:comm,
    gross:gross, grossRate:grossRate,
    refundRate:refundRate, refundLoss:refundLoss,
    netUnit:netUnit, netRate:netRate,
    adCap:adCap, beRoi:beRoi, beRoiNoRef:beRoiNoRef, beRoiNoRb:beRoiNoRb,
    spend:spend, targetRoi:targetRoi, rebate:rebate,
    gmv:gmv, orders:orders, grossBeforeAd:grossBeforeAd,
    realAd:realAd, profit:profit, profitRate:profitRate, unitProfit:unitProfit,
    platRate:platRate, payRate:payRate
  };
}

/* ============================================================
   渲染
   ============================================================ */
function syncRefundHint(){
  var h=$('refundLossHint'); if(!h) return;
  var r=num('inRefund');
  if(r<=0){ h.textContent='当前退货率 0%，退货单损失暂不生效'; h.style.color='var(--red)'; }
  else { h.textContent='按退货率 '+pct(r,1)+' 摊到每单'; h.style.color='var(--muted)'; }
}

function refresh(){
  syncRefundHint();
  stashSku();
  var m = model();
  if(!m) return;
  renderVerdict(m);
  renderStatement(m);
  renderPlan(m);
  renderTrend(m);
  renderMatrix(m);
  renderNotes(m);
}

function renderVerdict(m){
  var gap = m.targetRoi - m.beRoi;
  var ok = m.profit > 0;

  if(ok){
    $('verdictLine').innerHTML =
      '目标 ROI <span class="hl-green">' + plain(m.targetRoi,2) + '</span> 高于保本线 <span class="hl-green">'
      + plain(m.beRoi,2) + '</span>，按计划投放约赚 <span class="hl-green">' + money(m.profit) + '</span>';
    $('verdictSub').textContent =
      '安全垫 ' + plain(gap,2) + ' 倍，每单净利 ' + money(m.unitProfit)
      + '，净利率 ' + pct(m.profitRate*100,1) + '。投放前把这两个数记牢就够了。';
  }else{
    $('verdictLine').innerHTML =
      '目标 ROI <span class="hl">' + plain(m.targetRoi,2) + '</span> 低于保本线 <span class="hl">'
      + plain(m.beRoi,2) + '</span>，这个模型投下去是亏的';
    $('verdictSub').textContent =
      '缺口 ' + plain(Math.max(0,-gap),2) + ' 倍。要把 ROI 提到 '
      + plain(m.beRoi,2) + ' 以上才有得赚；否则先压退货率、抬客单价或降低货品成本。';
  }

  $('tBe').textContent = isFinite(m.beRoi) ? plain(m.beRoi,2) : '∞';
  $('tRoi').textContent = plain(m.targetRoi,2);
  $('tUnit').textContent = money(m.unitProfit);
  $('tUnit').style.color = m.unitProfit >= 1 ? 'var(--green)' : (m.unitProfit >= 0 ? 'var(--ink)' : 'var(--red)');
  $('tRoiNote').textContent = ok ? '高于保本线 ' + plain(gap,2) : '低于保本线 ' + plain(-gap,2);

  $('rulerRoi').textContent = plain(m.targetRoi,2);
  $('rulerBe').textContent = isFinite(m.beRoi) ? plain(m.beRoi,2) : '∞';
  $('footMargin').textContent = '净毛利率 ' + pct(m.netRate*100,2);

  drawRuler(m);
}

function drawRuler(m){
  var beVal = isFinite(m.beRoi) ? m.beRoi : null;
  var peak = Math.max(m.targetRoi, beVal || 0, 0.5);
  var max = Math.max(3, Math.ceil(peak * 1.25 * 10) / 10);

  // 区带
  var bePct = beVal !== null ? Math.min(100, beVal / max * 100) : 100;
  $('zoneLoss').style.left = '0';
  $('zoneLoss').style.width = bePct + '%';
  $('zoneProfit').style.left = bePct + '%';
  $('zoneProfit').style.width = (100 - bePct) + '%';

  // 刻度
  var html = '';
  var stepSmall = 0.1, stepBig = 0.5;
  var n = Math.round(max / stepSmall);
  for(var i = 0; i <= n; i++){
    var v = i * stepSmall;
    if(v > max + 1e-9) break;
    var left = v / max * 100;
    var isBig = Math.abs(v - Math.round(v / stepBig) * stepBig) < 1e-9;
    html += '<div class="tick ' + (isBig ? 'major' : 'minor') + '" style="left:' + left + '%"></div>';
    if(isBig){
      var align = left < 4 ? ' edge-l' : (left > 96 ? ' edge-r' : '');
      html += '<div class="tick-label' + align + '" style="left:' + left + '%">' + plain(v,1) + '</div>';
    }
  }
  $('ticks').innerHTML = html;

  // 保本线
  var beLine = $('beLine'), beFlag = $('beFlag');
  if(beVal !== null && beVal <= max){
    beLine.style.left = (beVal / max * 100) + '%';
    beFlag.style.left = (beVal / max * 100) + '%';
    beFlag.style.transform = 'translateX(-50%)';
    beFlag.textContent = '保本 ' + plain(beVal,2);
    beLine.style.display = 'block';
    beFlag.style.display = 'block';
  }else{
    beLine.style.display = 'none';
    beFlag.style.display = 'none';
  }

  // 当前针
  var curPct = Math.min(100, Math.max(0, m.targetRoi / max * 100));
  $('curMark').style.left = curPct + '%';
}

function renderStatement(m){
  var rows = [];
  rows.push({t:'售价', v: money(m.price), f:'客单价，按支付单价口径'});
  rows.push({t:'货品成本＋运费', v: money(m.goodsCost), f:'按本 SKU 折算到每单'});
  rows.push({t:'平台扣点', v: money(m.platFee), f: plain(m.platRate*100,2)+'% × 售价'});
  if(m.payFee > 0.0001) rows.push({t:'支付通道费', v: money(m.payFee), f: plain(m.payRate*100,2)+'% × 售价'});
  if(m.comm > 0.0001) rows.push({t:'分销商家佣金', v: money(m.comm), f:'按支付单计提'});
  if(m.insurance > 0.0001) rows.push({t:'退货运费险', v: money(m.insurance), f:'元 / 单'});
  if(m.otherCost > 0.0001) rows.push({t:'其他杂费', v: money(m.otherCost), f:'客服 / 包材 / 人工'});
  rows.push({t:'单笔毛利（不退货）', v: money(m.gross), f:'售价 － 成本运费 － 扣点等', sum:true});
  rows.push({t:'毛利率（不退货）', v: pct(m.grossRate*100,2), f:'单笔毛利 ÷ 售价', plainRow:true});

  var html = '';
  html += '<div class="stmt-group">';
  rows.forEach(function(r){
    html += '<div class="stmt-row' + (r.sum?' sum':'') + '">'
      + '<span class="stmt-l">' + r.t + '<span class="formula">' + r.f + '</span></span>'
      + '<span class="stmt-r">' + r.v + '</span></div>';
  });
  html += '</div>';

  html += '<div class="stmt-divider">退货摊薄</div>';
  html += '<div class="stmt-group">';
  html += '<div class="stmt-row"><span class="stmt-l">退货率 × 退货单损失'
    + '<span class="formula">' + pct(m.refundRate*100,1) + ' × ' + money(m.refundLoss) + '</span></span>'
    + '<span class="stmt-r" style="color:var(--red)">-' + money(m.refundRate*m.refundLoss) + '</span></div>';
  html += '<div class="stmt-row"><span class="stmt-l">= 单笔净毛利（含退货）'
    + '<span class="formula">单笔毛利×(1-退货率) － 退货损失×退货率</span></span>'
    + '<span class="stmt-r">' + money(m.netUnit) + '</span></div>';
  html += '<div class="stmt-row sum"><span class="stmt-l">净毛利率'
    + '<span class="formula">单笔净毛利 ÷ 售价，保本 ROI 的核心</span></span>'
    + '<span class="stmt-r">' + pct(m.netRate*100,2) + '</span></div>';
  html += '</div>';

  html += '<div class="stmt-divider">投流门槛</div>';
  html += '<div class="stmt-group">';
  html += '<div class="stmt-row key"><span class="stmt-l">每单广告费上限（账面）'
    + '<span class="formula">净毛利 ÷ (1－返点 ' + plain(m.rebate*100,0) + '%)</span></span>'
    + '<span class="stmt-r">' + money(m.adCap) + '</span></div>';
  html += '<div class="stmt-row sum"><span class="stmt-l">保本 ROI（含退货＋返点）'
    + '<span class="formula">(1－返点) ÷ 净毛利率 ＝ 售价 ÷ 广告费上限</span></span>'
    + '<span class="stmt-r">' + (isFinite(m.beRoi)?plain(m.beRoi,2):'∞') + '</span></div>';
  html += '<div class="stmt-row"><span class="stmt-l">保本 ROI（不退货＋返点）'
    + '<span class="formula">退货率填 0 时的对照值</span></span>'
    + '<span class="stmt-r">' + (isFinite(m.beRoiNoRef)?plain(m.beRoiNoRef,2):'∞') + '</span></div>';
  html += '<div class="stmt-row"><span class="stmt-l">保本 ROI（含退货＋无返点）'
    + '<span class="formula">没有返点时的对照值</span></span>'
    + '<span class="stmt-r">' + (isFinite(m.beRoiNoRb)?plain(m.beRoiNoRb,2):'∞') + '</span></div>';
  html += '</div>';

  $('statement').innerHTML = html;

  $('stmtDesc').textContent = '售价 ' + money(m.price) + ' · 净毛利率 ' + pct(m.netRate*100,2);
}

function renderPlan(m){
  var cells = [
    {k:'支付 GMV', v: money(m.gmv), cls:'', n:'消耗 × 目标 ROI'},
    {k:'支付订单数', v: plain(m.orders,0)+' 单', cls:'', n:'GMV ÷ 售价'},
    {k:'广告前毛利', v: money(m.grossBeforeAd), cls:'', n:'GMV × 净毛利率'},
    {k:'实际广告支出', v: money(m.realAd), cls:'', n:'消耗 × (1－返点) '+plain(m.rebate*100,0)+'%'}
  ];
  var grid = cells.map(function(c){
    return '<div class="plan-cell"><div class="plan-k">' + c.k + '</div>'
      + '<div class="plan-v ' + c.cls + '">' + c.v + '</div>'
      + '<div class="plan-n">' + c.n + '</div></div>';
  }).join('');

  grid += '<div class="plan-cell"><div class="plan-k">预计净利</div>'
    + '<div class="plan-v ' + (m.profit>=0?'pos':'neg') + '">' + money(m.profit) + '</div>'
    + '<div class="plan-n">广告前毛利 － 实际广告支出</div></div>';
  grid += '<div class="plan-cell"><div class="plan-k">净利率（占 GMV）</div>'
    + '<div class="plan-v ' + (m.profit>=0?'pos':'neg') + '">' + pct(m.profitRate*100,2) + '</div>'
    + '<div class="plan-n">净利 ÷ 支付 GMV</div></div>';
  grid += '<div class="plan-cell"><div class="plan-k">每单净利</div>'
    + '<div class="plan-v ' + (m.unitProfit>=0?'pos':'neg') + '">' + money(m.unitProfit) + '</div>'
    + '<div class="plan-n">净利 ÷ 支付订单数</div></div>';
  grid += '<div class="plan-cell"><div class="plan-k">每单广告费</div>'
    + '<div class="plan-v">' + money(m.orders>0 ? m.spend/m.orders : 0) + '</div>'
    + '<div class="plan-n">账面消耗 ÷ 订单数</div></div>';

  $('planGrid').innerHTML = grid;
  $('planDesc').textContent = '消耗 ' + money(m.spend) + ' × ROI ' + plain(m.targetRoi,2);

  // 瀑布（真瀑布：每根柱子从上一步的落点起画）
  var totalCost = m.gmv - m.grossBeforeAd;
  var scale = Math.max(m.gmv, Math.abs(m.profit), 1);
  var pctOf = function(v){ return Math.max(0, Math.min(100, v / scale * 100)); };
  var profitPos = Math.max(0, m.profit);
  var items = [
    {l:'支付 GMV',        a:0,             b:m.gmv,          c:'#191A17', v:m.gmv,          sign:''},
    {l:'— 货品与平台成本', a:m.grossBeforeAd, b:m.gmv,         c:'#9AA09A', v:totalCost,      sign:'-'},
    {l:'广告前毛利',       a:0,             b:m.grossBeforeAd, c:'#1B6A4D', v:m.grossBeforeAd, sign:''},
    {l:'— 实际广告支出',   a:profitPos,     b:m.grossBeforeAd, c:'#CB3A22', v:m.realAd,       sign:'-'},
    {l:'预计净利',         a:0,             b:profitPos,      c:(m.profit>=0?'#1B6A4D':'#CB3A22'), v:m.profit, sign:''}
  ];
  var html = items.map(function(it){
    var l = pctOf(Math.min(it.a,it.b)), rw = Math.abs(pctOf(it.b) - pctOf(it.a));
    return '<div class="wf-row">'
      + '<div class="wf-label">' + it.l + '</div>'
      + '<div class="wf-bar-area">'
      +   '<div class="wf-bar" style="left:' + l.toFixed(2) + '%;width:' + rw.toFixed(2) + '%;background:' + it.c + '"></div>'
      + '</div>'
      + '<div class="wf-val" style="color:' + (it.sign==='-'?'#6E736C':it.c) + '">'
      + (it.sign==='-' ? '-' : '') + money(Math.abs(it.v)) + '</div></div>';
  }).join('');

  html += '<div class="wf-foot"><span>扣除成本 → 扣除广告 → 落到净利</span>'
    + '<span>返点 ' + plain(m.rebate*100,0) + '%，账面消耗 ' + money(m.spend)
    + ' 里实付 ' + money(m.realAd) + '</span></div>';
  $('waterfall').innerHTML = html;
}

function renderTrend(m){
  var levels = [0.8,0.9,1.0,1.1,1.13,1.2,1.3,1.5,1.8,2.0,2.5,3.0];
  var pts = levels.map(function(r){
    var gmv = m.spend * r;
    var profit = gmv * m.netRate - m.spend * (1 - m.rebate);
    return {r:r, profit:profit};
  });
  var W = 900, H = 210, padL = 66, padR = 22, padT = 24, padB = 30;
  var ys = pts.map(function(p){ return p.profit; });
  var xmin = 0.8, xmax = 3.0;
  var ymin = Math.min(0, Math.min.apply(null,ys));
  var ymax = Math.max(0, Math.max.apply(null,ys));
  if(ymax - ymin < 1) { ymax = 1; ymin = -1; }
  var padY = (ymax - ymin) * 0.10;
  ymin -= padY; ymax += padY;

  function X(v){ return padL + (v - xmin) / (xmax - xmin) * (W - padL - padR); }
  function Y(v){ return H - padB - (v - ymin) / (ymax - ymin) * (H - padT - padB); }
  function kfmt(v){
    var a = Math.abs(v);
    if(a >= 10000) return (v/10000).toFixed(a >= 100000 ? 0 : 1) + '万';
    if(a < 1) return '0';
    return Math.round(v).toString();
  }

  var zeroY = Y(0);
  var path = pts.map(function(p,i){ return (i===0?'M':'L') + X(p.r).toFixed(1) + ' ' + Y(p.profit).toFixed(1); }).join(' ');
  var areaUp = pts.map(function(p){ return X(p.r).toFixed(1)+' '+Math.min(Y(p.profit),zeroY).toFixed(1); }).join(' L ');
  var areaDn = pts.slice().reverse().map(function(p){ return X(p.r).toFixed(1)+' '+Math.max(Y(p.profit),zeroY).toFixed(1); }).join(' L ');

  var beX = isFinite(m.beRoi) && m.beRoi >= xmin && m.beRoi <= xmax ? X(m.beRoi) : null;
  var curX = X(m.targetRoi);
  var curY = Y(m.spend * m.targetRoi * m.netRate - m.spend * (1 - m.rebate));

  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;max-height:230px">';
  svg += '<defs><linearGradient id="gUp" x1="0" y1="0" x2="0" y2="1">'
       + '<stop offset="0%" stop-color="#1B6A4D" stop-opacity=".14"/>'
       + '<stop offset="100%" stop-color="#1B6A4D" stop-opacity="0"/></linearGradient>'
       + '<linearGradient id="gDn" x1="0" y1="1" x2="0" y2="0">'
       + '<stop offset="0%" stop-color="#CB3A22" stop-opacity=".14"/>'
       + '<stop offset="100%" stop-color="#CB3A22" stop-opacity="0"/></linearGradient></defs>';

  // 上下分区底色
  svg += '<rect x="' + padL + '" y="' + padT + '" width="' + (W-padL-padR) + '" height="' + (zeroY-padT) + '" fill="#F8F9F5"/>';
  svg += '<rect x="' + padL + '" y="' + zeroY + '" width="' + (W-padL-padR) + '" height="' + (H-padB-zeroY) + '" fill="#FBF4F1"/>';

  // 横向网格 + 纵轴刻度（取整步长，确保含 0 线）
  var nStep = function(x){
    var e = Math.pow(10, Math.floor(Math.log10(Math.abs(x) || 1)));
    var f = x / e;
    var m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return m * e;
  };
  var yStep = nStep((ymax - ymin) / 4);
  var yFirst = Math.ceil(ymin / yStep) * yStep;
  for(var yv = yFirst; yv <= ymax + 1e-6; yv += yStep){
    var yy = Y(yv);
    var isZero = Math.abs(yv) < 1e-6;
    svg += '<line x1="' + padL + '" y1="' + yy.toFixed(1) + '" x2="' + (W-padR) + '" y2="' + yy.toFixed(1)
         + '" stroke="' + (isZero ? '#BFC2B9' : '#E7E9E2') + '" stroke-width="' + (isZero ? 1.2 : 1) + '"/>';
    svg += '<text x="' + (padL-9) + '" y="' + (yy+3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="'
         + (isZero ? '#6E736C' : '#9AA09A') + '" font-family="JetBrains Mono,monospace">'
         + (yv > 0 ? '+' : '') + kfmt(yv) + '</text>';
  }

  // 面积
  svg += '<path d="M ' + areaUp + ' L ' + X(xmax).toFixed(1) + ' ' + zeroY.toFixed(1) + ' L ' + X(xmin).toFixed(1) + ' ' + zeroY.toFixed(1) + ' Z" fill="url(#gUp)"/>';
  svg += '<path d="M ' + areaDn + ' L ' + X(xmax).toFixed(1) + ' ' + zeroY.toFixed(1) + ' L ' + X(xmin).toFixed(1) + ' ' + zeroY.toFixed(1) + ' Z" fill="url(#gDn)"/>';

  // 保本线
  if(beX !== null){
    svg += '<line x1="' + beX.toFixed(1) + '" y1="' + padT + '" x2="' + beX.toFixed(1) + '" y2="' + (H-padB) + '" stroke="#CB3A22" stroke-width="1.5" stroke-dasharray="4 3"/>';
    svg += '<text x="' + (beX+5).toFixed(1) + '" y="' + (H-padB+16) + '" font-size="9.5" fill="#CB3A22" font-family="JetBrains Mono,monospace">保本 ' + plain(m.beRoi,2) + '</text>';
  }

  // 曲线 + 当前点
  svg += '<path d="' + path + '" fill="none" stroke="#191A17" stroke-width="2" stroke-linejoin="round"/>';
  svg += '<line x1="' + curX.toFixed(1) + '" y1="' + padT + '" x2="' + curX.toFixed(1) + '" y2="' + (H-padB) + '" stroke="#191A17" stroke-width="1" stroke-opacity=".45"/>';
  if(curY >= padT && curY <= H-padB){
    svg += '<circle cx="' + curX.toFixed(1) + '" cy="' + curY.toFixed(1) + '" r="4" fill="' + (m.profit>=0?'#1B6A4D':'#CB3A22') + '" stroke="#fff" stroke-width="1.5"/>';
  }
  svg += '</svg>';

  // 横轴刻度（等距）
  var xt = [], t = 0.8;
  while(t < xmax - 1e-9){ xt.push(Math.round(t*100)/100); t += 0.4; }
  xt.push(xmax);
  var labels = xt.map(function(r){
    var lp = X(r) / W * 100;
    var align = lp < 4 ? 'translateX(0)' : (lp > 96 ? 'translateX(-100%)' : 'translateX(-50%)');
    return '<span style="position:absolute;left:' + lp.toFixed(2) + '%;transform:' + align
      + ';white-space:nowrap">' + plain(r,1) + '</span>';
  }).join('');

  $('trend').innerHTML = svg
    + '<div style="position:relative;height:16px;margin-top:2px;font-size:10px;color:var(--muted);font-family:JetBrains Mono,monospace">'
    + labels + '</div>'
    + '<div style="display:flex;justify-content:space-between;font-size:10.5px;color:var(--muted);margin-top:4px;padding-top:9px;border-top:1px dashed var(--rule)">'
    + '<span>净利随投流 ROI 变化 · 消耗固定 ' + money(m.spend) + '</span>'
    + '<span>上区＝盈利　下区＝亏损</span></div>';
}

function renderMatrix(m){
  var levels = [0.80,0.90,1.00,1.10,1.13,1.20,1.30,1.50,1.80,2.00,2.50,3.00];
  // 把保本 ROI 插进去
  if(isFinite(m.beRoi) && m.beRoi > 0.3 && m.beRoi < 4){
    var b = Math.round(m.beRoi*100)/100;
    if(!levels.some(function(x){ return Math.abs(x-b) < 0.005; })){
      levels.push(b);
      levels.sort(function(a,c){ return a-c; });
    }
  }
  // 目标 ROI 也插进去
  var t = Math.round(m.targetRoi*100)/100;
  if(!levels.some(function(x){ return Math.abs(x-t) < 0.005; }) && t > 0 && t < 4){
    levels.push(t); levels.sort(function(a,c){ return a-c; });
  }

  var html = '';
  levels.forEach(function(r){
    var gmv = m.spend * r;
    var orders = m.price > 0 ? gmv / m.price : 0;
    var grossBefore = gmv * m.netRate;
    var profit = grossBefore - m.spend * (1 - m.rebate);
    var pr = gmv > 0 ? profit / gmv : 0;
    var up = orders > 0 ? profit / orders : 0;
    var pos = profit >= 0;
    var isHere = Math.abs(r - m.targetRoi) < 0.005;
    var isBe = isFinite(m.beRoi) && Math.abs(r - m.beRoi) < 0.005;

    html += '<tr class="' + (isHere?'here':(pos?'profit':'loss')) + '">'
      + '<td>' + plain(r,2)
      + (isBe ? '<span class="tag" style="background:#CB3A22">保本</span>' : '')
      + (isHere ? '<span class="tag">当前</span>' : '')
      + '</td>'
      + '<td>' + money(gmv) + '</td>'
      + '<td>' + money(grossBefore) + '</td>'
      + '<td>' + money(m.spend*(1-m.rebate)) + '</td>'
      + '<td class="' + (pos?'pos':'neg') + '">' + money(profit) + '</td>'
      + '<td class="' + (pos?'pos':'neg') + '">' + pct(pr*100,1) + '</td>'
      + '<td class="' + (pos?'pos':'neg') + '">' + money(up) + '</td>'
      + '</tr>';
  });
  $('mxBody').innerHTML = html;
}

var NOTES = [
  ['ROI 定义','ROI ＝ 支付 GMV ÷ 账面广告消耗。若后台展示的是「成交（退款后）GMV」，会略低于本表，本测算台一律按支付口径。'],
  ['平台扣点','按售价计提，退款单的扣点默认随退款返还。若你的平台退款不退扣点，把「退货单损失」调高约 0.5 元。'],
  ['广告返点','返点按消耗比例返还，实际广告成本 ＝ 消耗 ×（1－返点率）。阶梯返点未达标时，把返点率改成实际到手的那一档。'],
  ['退货处理','每 100 个支付单里按退货率扣掉相应单数；成交单赚毛利，退货单承担「退货单损失」。默认＝货＋运费全损（退货不能再卖）。'],
  ['只损运费的情形','若退货商品可入仓二次销售，把「退货单损失」改成来回运费中真正损失的部分，保本 ROI 会随之下降。'],
  ['未计入项','达人佣金、支付通道手续费、包材、人工、赠品与优惠券成本默认未计入。已提供「分销佣金」与「高级成本项」入口，填入后自动并入。'],
  ['保本 ROI 速算式','保本 ROI ＝（1－返点率）÷ 净毛利率。净毛利率＝单笔净毛利÷售价。'],
  ['怎么用','盯两个数：一是「保本 ROI（含退货＋返点）」，低于它就别放量；二是「每单净利」，低于 1 元说明模型太薄，先优化退货或客单价。']
];
function renderNotes(){
  $('notesBody').innerHTML = NOTES.map(function(n){
    return '<div class="note-item"><div class="note-t">' + n[0] + '</div>'
      + '<div class="note-d">' + n[1] + '</div></div>';
  }).join('');
}
$('notesHead').addEventListener('click', function(){
  $('notes').classList.toggle('open');
  $('notesBody').classList.toggle('show');
});

/* ============================================================
   事件绑定
   ============================================================ */
['inPrice','inCost','inPlat','inRebate','inRefund','inRefundLoss','inSpend','inRoi',
 'inCommRate','inCommFixed','inPay','inIns','inOther'].forEach(function(id){
  $(id).addEventListener('input', function(){
    if(id === 'inPrice') syncSkuNote();
    refresh();
  });
});

$('commSeg').addEventListener('click', function(e){
  var b = e.target.closest('[data-cm]');
  if(!b) return;
  S.commMode = b.dataset.cm;
  Array.prototype.forEach.call(this.querySelectorAll('[data-cm]'), function(el){
    el.classList.toggle('on', el.dataset.cm === S.commMode);
  });
  $('commEntryPercent').style.display = S.commMode === 'percent' ? 'flex' : 'none';
  $('commEntryFixed').style.display = S.commMode === 'fixed' ? 'flex' : 'none';
  refresh();
});

$('advToggle').addEventListener('click', function(){
  this.classList.toggle('open');
  $('advBody').classList.toggle('show');
});

$('backToLib').addEventListener('click', showLib);

$('wipe').addEventListener('click', function(){
  if(!S.products.length){ toast('商品库已经是空的'); return; }
  S.products = [];
  STORE.remove();
  S.current = null;
  renderLib(); showLib();
  toast('已清空商品库');
});

/* ============================================================
   启动
   ============================================================ */
loadLib();
renderLib();
if(OPTS.readHash){ pullGrab(); }
if(S.products.length){ showLib(); } else { showLib(); }

/* 默认值初始化：保证首屏就是测算表那套参数 */
(function boot(){
  $('inPrice').value = '19.90';
  $('inCost').value = '3.00';
  $('inPlat').value = '5';
  $('inRebate').value = '0';
  $('inRefund').value = '0';
  $('inSpend').value = '200000';
  $('inRoi').value = '1.20';
  S.skus = [{id:uid(),name:'默认规格',cost:3,pieces:1,ship:0,salePieces:1}];
  S.activeSku = S.skus[0].id;
})();

/* 没有商品时也能直接试算：切到"手工试算"模式 */
(function fallbackWorkbench(){
  if(S.products.length) return;
  // 允许空商品下直接展示测算台，用户可以先看默认参数的结果
  $('workbench').classList.add('show');
  $('lib').classList.remove('show');
  $('wbProduct').textContent = '手工试算（未选商品）';
  $('wbLink').style.display = 'none';
  renderSkuChips();
  loadSku();
  refresh();
})();

    // ---- 对外 API ----
    var api = {
      host: host,
      shadow: shadow,
      /** 重新计算并重绘 */
      refresh: refresh,
      /** 读取当前全部指标（传给报表 / 后端都行） */
      metrics: function () { return model(); },
      /** 批量写入商品（代替 1688 书签回填，适合从你自己的接口灌数据） */
      importProducts: function (rows) {
        var added = 0;
        (rows || []).forEach(function (r) {
          if (!r || !r.title || String(r.title).length < 2) return;
          r.title = String(r.title).slice(0, 120);
          if (S.products.some(function (x) { return x.title === r.title; })) return;
          S.products.push(r); added++;
        });
        saveLib(); renderLib();
        if (added) showLib();
        return added;
      },
      /** 直接设定一整套参数（不经过界面），常用于从别的模块带参跳进来 */
      setParams: function (p) {
        if (!p) return;
        var map = {
          price: 'inPrice', goodsCost: 'inCost', platRate: 'inPlat', rebate: 'inRebate',
          refundRate: 'inRefund', refundLoss: 'inRefundLoss', spend: 'inSpend',
          targetRoi: 'inRoi', commRate: 'inCommRate', commFixed: 'inCommFixed',
          payRate: 'inPay', insurance: 'inIns', otherCost: 'inOther'
        };
        Object.keys(map).forEach(function (k) {
          if (p[k] === undefined || p[k] === null) return;
          $(map[k]).value = String(p[k]);
        });
        if (p.sku) {
          S.skus = [{ id: uid(), name: p.sku.name || '默认规格',
                      cost: p.sku.cost || 0, pieces: p.sku.pieces || 1,
                      ship: p.sku.ship || 0, salePieces: p.sku.salePieces || 1 }];
          S.activeSku = S.skus[0].id;
          renderSkuChips(); loadSku();
        }
        refresh();
      },
      /** 取当前参数，便于回传宿主 */
      getParams: function () {
        return {
          price: num('inPrice'), goodsCost: num('inCost'),
          platRate: num('inPlat'), rebate: num('inRebate'),
          refundRate: num('inRefund'), refundLoss: $('inRefundLoss').value,
          spend: num('inSpend'), targetRoi: num('inRoi'),
          commMode: S.commMode, skus: JSON.parse(JSON.stringify(S.skus))
        };
      },
      destroy: function () {
        if (host.shadowRoot === shadow) {
          while (shadow.firstChild) shadow.removeChild(shadow.firstChild);
        }
        host.innerHTML = '';
      }
    };

    if (typeof OPTS.onReady === 'function') OPTS.onReady(api);
    return api;
  }

  return { mount: mount, version: '1.0.0' };
});
