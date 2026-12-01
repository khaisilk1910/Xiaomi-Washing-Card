/* Washer Card 1.2.2 — Home Assistant custom card; API review 2026-11-07.
 * Resource: /local/washer-card.js?v=1.2.2 (JavaScript module)
 * type: custom:khai-washer-card
 * default_view: compact | detailed (default: compact)
 * The view button is local to this card instance; it never changes YAML or devices.
 * No external dependencies, network requests, polling, or persistent storage.
 */
(() => {
  'use strict';
  const TAG = 'khai-washer-card';
  const DEFAULTS = {
    name: 'Máy giặt', subtitle: 'TẦNG 4', language: 'vi', theme: 'dark', animation: true, default_view: 'compact',
    entities: {
      status: 'sensor.mibx5_f29gl_d26c_run_status',
      washer: 'sensor.mibx5_f29gl_d26c_washer',
      remaining: 'sensor.mibx5_f29gl_d26c_left_time',
      power: 'sensor.tongou_may_giat_t4_power_2',
      voltage: 'sensor.tongou_may_giat_t4_voltage_2',
      current: 'sensor.tongou_may_giat_t4_current_2',
      daily: 'sensor.tongou_may_giat_t4_daily_consumption_1',
      monthly: 'sensor.tongou_may_giat_t4_monthly_consumption_1',
      yearly: 'sensor.tongou_may_giat_t4_yearly_consumption_1',
      water: 'sensor.mibx5_f29gl_d26c_water_consumption',
      machine_energy: 'sensor.mibx5_f29gl_d26c_power_consumption',
      cycles: 'sensor.mibx5_f29gl_d26c_has_washed_times'
    }
  };
  const TEXT = {
    vi: {
      weighing: 'Đang cân đồ', washing: 'Đang giặt', rinsing: 'Đang xả', spinning: 'Đang vắt',
      drying: 'Đang sấy', cooling: 'Làm nguội sau sấy',
      completed: 'Đã giặt xong', off: 'Đã tắt', idle: 'Sẵn sàng', paused: 'Tạm dừng',
      unavailable: 'Mất kết nối', unknown: 'Chưa rõ trạng thái', running: 'Đang hoạt động', error: 'Có lỗi',
      steps: ['Cân đồ', 'Giặt', 'Xả', 'Vắt', 'Xong'], remaining: 'THỜI GIAN CÒN LẠI',
      dryingStep: 'Sấy', coolingStep: 'Làm nguội', compact: 'Rút gọn', detailed: 'Chi tiết',
      expand: 'Hiện điện năng tiêu thụ và thông tin máy', collapse: 'Chỉ hiện trạng thái và điện tức thời',
      minutes: 'phút', hours: 'giờ', finish: 'Dự kiến xong', estimating: 'Đang xác định thời gian',
      timeMissing: 'Chưa có thời gian còn lại', ready: 'Chờ mẻ giặt tiếp theo', takeOut: 'Bạn có thể lấy quần áo',
      connection: 'Chờ cảm biến cập nhật', pauseHint: 'Hoạt ảnh đã tạm dừng', unknownPhase: 'Chưa rõ chu trình',
      live: 'ĐIỆN TỨC THỜI', consumption: 'ĐIỆN NĂNG TIÊU THỤ', machine: 'THÔNG TIN TỪ MÁY',
      power: 'Công suất', voltage: 'Điện áp', current: 'Dòng điện', daily: 'Hôm nay', monthly: 'Tháng này', yearly: 'Năm nay',
      water: 'Nước • máy báo', machine_energy: 'Điện • máy báo', cycles: 'Số lần giặt', cyclesUnit: 'lần',
      washer: 'Trạng thái máy', status: 'Chu trình', touch: 'Chạm chỉ số để xem chi tiết',
      missing: 'Chưa có dữ liệu', noUnit: 'Chưa có đơn vị', updated: 'Cập nhật', phaseChanged: 'Chu trình đổi lúc',
      note: 'Chỉ số nước và điện từ máy được hiển thị nguyên gốc; không mặc định là tiêu thụ của mẻ hiện tại.'
    },
    en: {
      weighing: 'Weighing', washing: 'Washing', rinsing: 'Rinsing', spinning: 'Spinning',
      drying: 'Drying', cooling: 'Cooling after drying',
      completed: 'Cycle complete', off: 'Off', idle: 'Ready', paused: 'Paused', unavailable: 'Unavailable',
      unknown: 'Unknown status', running: 'Running', error: 'Error', steps: ['Weigh', 'Wash', 'Rinse', 'Spin', 'Done'],
      dryingStep: 'Dry', coolingStep: 'Cool', compact: 'Compact', detailed: 'Details',
      expand: 'Show energy consumption and washer information', collapse: 'Show only status and live power',
      remaining: 'TIME REMAINING', minutes: 'min', hours: 'hr', finish: 'Estimated finish',
      estimating: 'Estimating remaining time', timeMissing: 'Remaining time unavailable', ready: 'Ready for the next load',
      takeOut: 'Your laundry is ready', connection: 'Waiting for a sensor update', pauseHint: 'Animation paused', unknownPhase: 'Cycle stage unknown',
      live: 'LIVE POWER', consumption: 'ENERGY CONSUMPTION', machine: 'REPORTED BY WASHER',
      power: 'Power', voltage: 'Voltage', current: 'Current', daily: 'Today', monthly: 'This month', yearly: 'This year',
      water: 'Water • reported', machine_energy: 'Energy • reported', cycles: 'Wash count', cyclesUnit: 'cycles',
      washer: 'Machine status', status: 'Cycle stage', touch: 'Tap a value for details', missing: 'No data', noUnit: 'Unit unavailable',
      updated: 'Updated', phaseChanged: 'Stage changed at',
      note: 'Water and machine energy are shown as reported; they are not assumed to represent the current load.'
    }
  };
  const PHASES = ['weighing', 'washing', 'rinsing', 'spinning', 'completed'];
  const DRY_PHASES = [...PHASES.slice(0, -1), 'drying', 'cooling', 'completed'];
  const ACTIVE_PHASES = new Set(DRY_PHASES.filter(phase => phase !== 'completed'));
  const CORE_KEYS = ['status', 'washer', 'remaining', 'power', 'voltage', 'current'];
  let instanceCount = 0;
  const NORM = value => String(value ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  const BAD = new Set(['', 'unknown', 'unavailable', 'none', 'null']);
  const phaseKey = value => ({'washing completed': 'completed', complete: 'completed', completed: 'completed', 'not run': 'idle', pause: 'paused', paused: 'paused', busy: 'running', running: 'running', fault: 'error', 'cooling after drying': 'cooling'})[value] || value;
  const ICONS = {
    power: '<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
    voltage: '<path d="M3 12c3-12 6 12 9 0s6 12 9 0"/>',
    current: '<path d="m5 19 7-14 7 14M8 14h8"/>',
    water: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
    machine_energy: '<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
    cycles: '<rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="14" r="5"/><path d="M7 6h4m5 0h1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key] || ICONS.power}</svg>`;
  const MACHINE = `<svg class="machine-svg" viewBox="0 0 220 260" aria-hidden="true">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#e9edf2"/><stop offset="1" stop-color="#b8c7d5"/></linearGradient>
      <linearGradient id="rim"><stop stop-color="#8ea0b3"/><stop offset=".35" stop-color="#f9fcff"/><stop offset=".65" stop-color="#bacbda"/><stop offset="1" stop-color="#64758b"/></linearGradient>
      <radialGradient id="glass"><stop stop-color="#1d3e54"/><stop offset="1" stop-color="#081723"/></radialGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#71e6ee" stop-opacity=".65"/><stop offset="1" stop-color="#139cb4" stop-opacity=".35"/></linearGradient>
      <clipPath id="porthole"><circle cx="110" cy="150" r="61"/></clipPath>
    </defs>
    <ellipse cx="110" cy="246" rx="89" ry="10" fill="#06121d" opacity=".25"/>
    <g class="machine-body">
      <path d="M33 231h20v12H33zm134 0h20v12h-20z" fill="#728397"/>
      <rect x="21" y="14" width="178" height="222" rx="18" fill="url(#body)" stroke="#c6d3dd"/>
      <rect x="22" y="14" width="176" height="53" rx="17" fill="#f2f6f9"/>
      <path d="M23 67h174" stroke="#c9d4dd"/>
      <rect x="34" y="31" width="51" height="22" rx="4" fill="#dce4ec"/>
      <path d="M41 40h34" stroke="#98aabc" stroke-width="2"/>
      <circle cx="107" cy="41" r="13" fill="#c3cfda" stroke="#a6b6c6"/>
      <circle cx="107" cy="41" r="10" fill="#f9fbfd"/>
      <path d="M107 30v5" stroke="#6d8096" stroke-width="2"/>
      <rect x="132" y="27" width="52" height="28" rx="5" fill="#172a3d"/>
      <text id="display-time" x="158" y="45" fill="#74ecdf" text-anchor="middle" font-size="13" font-family="monospace">—</text>
      <circle class="led" cx="183" cy="62" r="2" fill="var(--accent)"/>
      <circle cx="110" cy="150" r="75" fill="url(#rim)" stroke="#9aabbe"/>
      <circle cx="110" cy="150" r="66" fill="#152639"/>
      <circle cx="110" cy="150" r="61" fill="url(#glass)"/>
      <g clip-path="url(#porthole)">
        <g class="drum">
          <circle cx="110" cy="150" r="53" fill="none" stroke="#53667b" stroke-width="3" stroke-dasharray="2 8"/>
          <path d="M110 99v25m44 52-22-12m-66 12 22-12" stroke="#425f73" stroke-width="6" stroke-linecap="round"/>
          <path d="m67 145 19-12 15 9 17 24-15 22-24-5-14-19z" fill="#c3dce1" opacity=".9"/>
          <path d="m116 116 25 6 13 24-12 18-22-6-12-23z" fill="#5fbaa9"/>
          <path d="m92 156 25-8 22 15-8 28-31-5z" fill="#83a6d6" opacity=".9"/>
        </g>
        <g class="water-group"><path class="wave wave-back" d="M-110 156q27-15 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0v100H-110Z" fill="url(#water)"/><path class="wave" d="M-110 165q27-13 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0v100H-110Z" fill="url(#water)"/>
          <g class="bubbles" fill="none" stroke="#c5fcff" stroke-width="1.5"><circle cx="78" cy="187" r="4"/><circle cx="108" cy="173" r="3"/><circle cx="136" cy="190" r="5"/><circle cx="150" cy="168" r="2"/></g>
        </g>
        <path d="M70 107q30-26 65-12L69 181q-23-38 1-74" fill="#fff" opacity=".07"/>
      </g>
      <path d="M161 130q9 20 0 39" fill="none" stroke="#c8d7e3" stroke-width="7" stroke-linecap="round"/>
      <rect x="37" y="215" width="35" height="3" rx="1.5" fill="#a9baca"/>
      <g class="dry-air" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round">
        <path d="M89 169c-12-12 12-22 0-35m21 35c-12-12 12-22 0-35m21 35c-12-12 12-22 0-35"/>
      </g>
      <circle cx="172" cy="219" r="7" fill="none" stroke="#acbdcc"/>
      <g class="complete-mark"><circle cx="110" cy="150" r="26" fill="#15a87f"/><path d="m96 150 9 9 20-21" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
    </g>
  </svg>`;
  const CSS = `
    :host{display:block;width:100%;min-width:0;max-width:100%;container-type:inline-size;font-family:var(--ha-font-family-body,system-ui,-apple-system,'Segoe UI',sans-serif);font-variant-numeric:tabular-nums}
    *{box-sizing:border-box} [hidden]{display:none!important}
    ha-card{--bg:#101d30;--surface:#17273c;--ink:#f0f5fc;--muted:#a4b5ca;--line:#ffffff12;--soft:#ffffff08;--accent:#60daca;display:block;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:26px;overflow:hidden;box-shadow:0 14px 38px #00000016;position:relative}
    ha-card[data-theme=light]{--bg:#f8fafc;--surface:#edf2f7;--ink:#172b42;--muted:#586c83;--line:#17385715;--soft:#17385705}
    .content{padding:20px;position:relative;background:radial-gradient(ellipse at 10% 22%,color-mix(in srgb,var(--accent) 9%,transparent),transparent 57%)}
    button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-align:left;padding:0;min-width:0}button:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:9px}button:hover{filter:brightness(1.1)}
    .header{min-width:0}.eyebrow{font-size:10px;letter-spacing:2.3px;font-weight:700;color:var(--muted)}h2{font-size:24px;letter-spacing:-.7px;margin:4px 0 0;font-weight:700;line-height:1.2;overflow-wrap:anywhere}
    .hero{display:flex;justify-content:center;align-items:center;padding:12px 0 4px}.machine{display:block;width:84%;max-width:420px;margin-inline:auto;filter:drop-shadow(0 10px 12px #00000015)}.machine-svg{width:100%;height:auto;display:block;overflow:visible;aspect-ratio:220/260}.drum{transform-origin:110px 150px}.machine-body{transform-origin:110px 235px}.water-group,.complete-mark{opacity:0}.led{opacity:.4}
    .timeline{display:grid;grid-template-columns:repeat(5,1fr);list-style:none;padding:6px 0 8px;margin:0;gap:5px}.step{text-align:center;color:var(--muted);font-size:10px}.track{height:3px;border-radius:5px;background:var(--line);margin-bottom:7px}.step[data-step=current]{color:var(--accent);font-weight:700}.step[data-step=current] .track{background:var(--accent);box-shadow:0 0 10px color-mix(in srgb,var(--accent) 25%,transparent)}.step[data-step=previous] .track{background:color-mix(in srgb,var(--accent) 38%,transparent)}
    .section-label{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--muted);font-size:9px;letter-spacing:1.4px;font-weight:650;margin:12px 0 8px}
    .view-toggle{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:4px 9px;border:1px solid var(--line);border-radius:10px;font-size:11px;letter-spacing:0;color:var(--muted);flex-shrink:0}.view-toggle svg{width:14px;height:14px;transform:rotate(90deg)}.view-toggle[aria-expanded=true] svg{transform:rotate(-90deg)}
    .timeline[data-drying=true]{grid-template-columns:repeat(7,minmax(0,1fr))}.step{min-width:0;overflow-wrap:anywhere;line-height:1.4}.dry-air{opacity:0}
    ha-card[data-mode=drying] .drum{animation:wash 7.5s ease-in-out infinite}ha-card[data-mode=cooling] .drum{animation:wash 10s ease-in-out infinite}ha-card[data-mode=drying] .dry-air,ha-card[data-mode=cooling] .dry-air{opacity:.7;animation:pulse 3.5s ease-in-out infinite}
    .metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.metric{background:var(--surface);border:1px solid var(--line);border-radius:15px;padding:11px 10px;overflow:hidden}.metric-top{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--muted);line-height:1.4}.metric-top svg{width:15px;height:15px;color:var(--accent);flex-shrink:0}.metric-value{font-size:22px;letter-spacing:-.5px;font-weight:650;margin-top:6px;line-height:1.25;overflow-wrap:anywhere}.unit{font-size:10px;color:var(--muted);font-weight:500;margin-left:3px;letter-spacing:0}.energy .metric{background:var(--soft);padding:11px 10px}.energy .metric-value{font-size:19px}.energy .metric:first-child{border-color:color-mix(in srgb,var(--accent) 27%,var(--line))}.energy .metric:first-child .metric-value{color:var(--accent)}
    .details{display:grid;gap:1px;background:var(--soft);border:1px solid var(--line);border-radius:15px;padding:3px 12px}.detail{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px;border-bottom:1px solid var(--line);width:100%}.detail:last-child{border:0}.detail-label{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:11px}.detail-label svg{width:15px;height:15px}.detail-value{font-size:12px;font-weight:600;text-align:right;overflow-wrap:anywhere;max-width:54%}.machine-note{font-size:10px;color:var(--muted);line-height:1.5;margin:8px 0 0}
    .footer{display:flex;gap:10px;justify-content:space-between;border-top:1px solid var(--line);margin-top:12px;padding-top:10px;color:var(--muted);font-size:9px;line-height:1.5}.footer span:last-child{text-align:right}
    ha-card[data-mode=weighing] .drum{animation:weigh 4.5s ease-in-out infinite}ha-card[data-mode=washing] .drum{animation:wash 5.5s ease-in-out infinite}ha-card[data-mode=rinsing] .drum{animation:wash 4s ease-in-out infinite}ha-card[data-mode=spinning] .drum{animation:spin .65s linear infinite}ha-card[data-mode=spinning] .machine-body{animation:shake .16s linear infinite}
    ha-card[data-mode=washing] .water-group,ha-card[data-mode=rinsing] .water-group{opacity:1}ha-card:is([data-mode=washing],[data-mode=rinsing]) .wave{animation:wave 3s linear infinite}ha-card:is([data-mode=washing],[data-mode=rinsing]) .wave-back{animation-direction:reverse;animation-duration:4.2s}ha-card:is([data-mode=washing],[data-mode=rinsing]) .bubbles{animation:bubble 3s ease-in-out infinite}ha-card[data-mode=rinsing] .water-group{transform:translateY(-9px)}ha-card[data-mode=rinsing] .bubbles{opacity:.3}
    ha-card[data-mode=completed] .complete-mark{opacity:1;animation:check-in .5s ease-out}ha-card[data-active=true] .led{opacity:1}ha-card:not([data-active=true]) .wave,ha-card:not([data-active=true]) .bubbles{animation:none}
    ha-card[data-mode=off] .machine-svg,ha-card[data-mode=unavailable] .machine-svg,ha-card[data-mode=unknown] .machine-svg{opacity:.65}
    :host([data-motion=off]) *, :host([data-visible=no]) *, :host([data-page-hidden]) *{animation-play-state:paused!important}
    @keyframes spin{to{transform:rotate(360deg)}}@keyframes wash{0%,12%{transform:rotate(-45deg)}42%,58%{transform:rotate(210deg)}88%,100%{transform:rotate(-45deg)}}@keyframes weigh{0%,35%,100%{transform:rotate(0)}12%,23%{transform:rotate(38deg)}55%,70%{transform:rotate(-30deg)}}@keyframes shake{0%,100%{transform:translateX(-.35px)}50%{transform:translateX(.35px)}}@keyframes wave{to{transform:translateX(110px)}}@keyframes bubble{0%,100%{transform:translateY(4px);opacity:.2}50%{transform:translateY(-20px);opacity:.8}}@keyframes pulse{50%{opacity:.4}}@keyframes check-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
    @media(prefers-reduced-motion:reduce){*{animation:none!important}}
    @container(max-width:365px){.content{padding:16px}.metric{padding:10px 8px}.metric-top{font-size:9px;gap:4px}.metric-value{font-size:20px}.energy .metric-value{font-size:17px}.footer{font-size:8px}h2{font-size:22px}}
    @container(max-width:285px){.metrics{grid-template-columns:1fr}}
  `;

  class KhaiWasherCard extends HTMLElement {
    constructor() {
      super(); this.attachShadow({mode:'open'});
      this._connectionGeneration = 0;
      this._svgPrefix = `${TAG}-${++instanceCount}-`;
      this._onVisibility = () => {
        this.toggleAttribute('data-page-hidden', document.hidden);
        if (!document.hidden) this._refresh();
      };
      this.shadowRoot.addEventListener('click', e => {
        if (e.target.closest?.('button[data-action="toggle-view"]')) {
          this._view = this._view === 'compact' ? 'detailed' : 'compact';
          this._applyView(); this._refresh(true);
          return;
        }
        const button = e.target.closest?.('button[data-entity-key]');
        const entityId = this._config?.entities[button?.dataset.entityKey];
        if (entityId && this._state(button.dataset.entityKey)) {
          this.dispatchEvent(new CustomEvent('hass-more-info', {detail:{entityId}, bubbles:true, composed:true}));
        }
      });
    }
    setConfig(config) {
      if (!config || typeof config !== 'object' || Array.isArray(config)) throw new Error('Cấu hình thẻ không hợp lệ.');
      if (config.entities != null && (typeof config.entities !== 'object' || Array.isArray(config.entities))) throw new Error('entities phải là một mapping YAML.');
      const entities = {...DEFAULTS.entities, ...config.entities};
      for (const value of Object.values(entities)) if (value !== null && value !== '' && typeof value !== 'string') throw new Error('Entity ID phải là chuỗi hoặc null.');
      if (config.theme != null && !['dark','light','auto'].includes(config.theme)) throw new Error('theme: dark, light hoặc auto.');
      if (config.language != null && !['vi','en'].includes(config.language)) throw new Error('language: vi hoặc en.');
      if (config.animation != null && typeof config.animation !== 'boolean') throw new Error('animation phải là true hoặc false.');
      if (config.default_view != null && !['compact','detailed'].includes(config.default_view)) throw new Error('default_view: compact hoặc detailed.');
      for (const key of ['name','subtitle','water_unit']) if (config[key] != null && typeof config[key] !== 'string') throw new Error(`${key} phải là chuỗi.`);
      const defaultView = config.default_view ?? DEFAULTS.default_view;
      if (!this._config || this._config.default_view !== defaultView) this._view = defaultView;
      if (this._config?.entities.status !== entities.status || this._config?.entities.washer !== entities.washer) this._hasDrying = false;
      this._config = {...DEFAULTS, ...config, entities};
      for (const key of ['name','subtitle','language','theme','animation']) this._config[key] = config[key] ?? DEFAULTS[key];
      this._config.default_view = defaultView;
      this._t = TEXT[config.language] || TEXT.vi;
      this._locale = config.language === 'en' ? 'en-US' : 'vi-VN';
      this._build(); this._refresh(true);
    }
    set hass(value) {
      this._hass = value;
      this._refresh();
    }
    get hass() { return this._hass; }
    _refresh(force=false) {
      if (!this._config) return;
      if (this._connected && (document.hidden || this.dataset.visible === 'no')) {
        this._needsRefresh = true; return;
      }
      const states=this._contextStates || this._hass?.states || {};
      const dark=this._hass?.themes?.darkMode, zone=this._hass?.config?.time_zone;
      const keys=this._view === 'compact' ? CORE_KEYS : Object.keys(DEFAULTS.entities);
      if (!force && !this._needsRefresh && this._lastStates && this._lastDark === dark && this._lastZone === zone && keys.every(key => this._lastStates[key] === states[this._config.entities[key]])) return;
      // Retain only the small set of displayed entity references, not an old snapshot of the whole home.
      this._lastStates=Object.fromEntries(keys.map(key => [key,states[this._config.entities[key]]]));
      this._lastDark=dark; this._lastZone=zone; this._needsRefresh=false;
      this._update();
    }
    connectedCallback() {
      this._connected = true;
      this.dataset.visible = 'yes';
      document.addEventListener('visibilitychange', this._onVisibility);
      this._onVisibility();
      const generation = ++this._connectionGeneration;
      // Public context protocol from HA's custom-card documentation. On hosts
      // without a states provider the event is unhandled and hass remains valid.
      const request = new CustomEvent('context-request', {bubbles:true, composed:true, cancelable:true});
      request.context = 'states'; request.subscribe = true;
      request.callback = (states, unsubscribe) => {
        if (!this._connected || generation !== this._connectionGeneration) { if (typeof unsubscribe === 'function') unsubscribe(); return; }
        if (typeof unsubscribe === 'function' && unsubscribe !== this._unsubscribeStates) {
          this._unsubscribeStates?.(); this._unsubscribeStates=unsubscribe;
        }
        if (!states || typeof states !== 'object') return;
        this._contextStates=states; this._refresh();
      };
      this.dispatchEvent(request);
      if (typeof IntersectionObserver !== 'undefined' && !this._observer) {
        this._observer = new IntersectionObserver(entries => {
          const entry=entries[entries.length-1];
          if (!this._connected || !entry) return;
          this.dataset.visible = entry.isIntersecting ? 'yes' : 'no';
          if (entry.isIntersecting) this._refresh();
        });
        this._observer.observe(this);
      }
      this._refresh();
    }
    disconnectedCallback() {
      this._connected=false; this._connectionGeneration++;
      document.removeEventListener('visibilitychange', this._onVisibility);
      this._observer?.disconnect(); this._observer=null;
      this._unsubscribeStates?.(); this._unsubscribeStates=null;
      this._contextStates=null; this._lastStates=null;
    }
    getCardSize() {
      const height=this.getBoundingClientRect?.().height || 0;
      return height>0 ? Math.ceil(height/50) : this._view === 'compact' ? 11 : 16;
    }
    // Natural content height lets Sections adapt when details are expanded.
    getGridOptions() { return {columns:12, rows:'auto', min_columns:6}; }
    static getStubConfig() { return {...DEFAULTS, entities:{...DEFAULTS.entities}}; }
    static getConfigForm() {
      const labels={name:'Tên thẻ / Name',subtitle:'Vị trí / Subtitle',theme:'Giao diện / Theme',language:'Ngôn ngữ / Language',animation:'Hoạt ảnh / Animation',default_view:'Kiểu thẻ mặc định / Default view',water_unit:'Đơn vị nước dự phòng / Water unit',remaining:'Thời gian còn lại / Remaining time',...TEXT.vi};
      labels.remaining='Thời gian còn lại / Remaining time';
      return {
        schema:[
          {name:'name',default:DEFAULTS.name,selector:{text:{}}},
          {name:'subtitle',default:DEFAULTS.subtitle,selector:{text:{}}},
          {name:'default_view',default:'compact',selector:{select:{mode:'dropdown',options:[{value:'compact',label:'Rút gọn / Compact'},{value:'detailed',label:'Chi tiết / Detailed'}]}}},
          {name:'theme',default:DEFAULTS.theme,selector:{select:{mode:'dropdown',options:[{value:'dark',label:'Tối / Dark'},{value:'light',label:'Sáng / Light'},{value:'auto',label:'Theo Home Assistant / Auto'}]}}},
          {name:'language',default:DEFAULTS.language,selector:{select:{mode:'dropdown',options:[{value:'vi',label:'Tiếng Việt'},{value:'en',label:'English'}]}}},
          {name:'animation',default:DEFAULTS.animation,selector:{boolean:{}}},
          {type:'expandable',name:'entities',title:'Cảm biến / Sensors',flatten:false,schema:Object.keys(DEFAULTS.entities).map(name=>({name,default:DEFAULTS.entities[name],selector:{entity:{filter:{domain:'sensor'}}}}))},
          {name:'water_unit',selector:{text:{}}}
        ],
        computeLabel: schema => labels[schema.name] || schema.name,
        computeHelper: schema => ({
          default_view:'Chế độ khi mở thẻ. Nút trên thẻ chỉ chuyển chế độ cho lần xem hiện tại. / Initial view; the card button changes only the current instance.',
          animation:'Tự tạm dừng khi thẻ ngoài màn hình, tab bị ẩn hoặc hệ thống yêu cầu giảm chuyển động. / Respects reduced motion and pauses while hidden.',
          water_unit:'Chỉ điền khi đã xác minh đơn vị nước; ưu tiên đơn vị của cảm biến. / Used only if the sensor has no unit.'
        })[schema.name]
      };
    }
    _state(key) {return (this._contextStates || this._hass?.states || {})[this._config.entities[key]];}
    _raw(key) {return NORM(this._state(key)?.state);}
    _number(key) {const raw = String(this._state(key)?.state ?? '').trim().toLowerCase(); if (BAD.has(raw)) return null; const n = Number(raw); return Number.isFinite(n) && n >= 0 ? n : null;}
    _text(id, text) {const el = this._els?.[id]; if (el && el.textContent !== String(text)) el.textContent = String(text);}
    _applyView() {
      const detailed=this._view === 'detailed', button=this._els['view-toggle'];
      this._els['additional-details'].hidden=!detailed;
      button.setAttribute('aria-expanded',String(detailed));
      button.title=detailed ? this._t.collapse : this._t.expand;
      this._text('view-label',detailed ? this._t.compact : this._t.detailed);
      this.shadowRoot.querySelector('ha-card').dataset.view=this._view;
    }
    _updateTimeline(mode, phase) {
      if (phase === 'drying' || phase === 'cooling') this._hasDrying=true;
      else if (['off','idle','weighing','washing','rinsing','spinning'].includes(mode)) this._hasDrying=false;
      const phases=this._hasDrying ? DRY_PHASES : PHASES;
      const timeline=this.shadowRoot.querySelector('.timeline');
      if (this._timelinePhases !== phases) {
        const labels={...Object.fromEntries(PHASES.map((key,i)=>[key,this._t.steps[i]])),drying:this._t.dryingStep,cooling:this._t.coolingStep};
        timeline.innerHTML=phases.map(key=>`<li class="step"><div class="track"></div>${labels[key]}</li>`).join('');
        timeline.dataset.drying=String(this._hasDrying);
        this._timelinePhases=phases;
      }
      const index=phases.indexOf(phase);
      Array.from(timeline.children).forEach((step,i)=>{
        step.dataset.step=i===index?'current':i<index?'previous':'next';
        if(i===index) step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current');
      });
    }
    _build() {
      const t = this._t;
      const machine=MACHINE.replace(/id="(body|rim|glass|water|porthole)"/g,(_,id)=>`id="${this._svgPrefix}${id}"`).replace(/url\(#(body|rim|glass|water|porthole)\)/g,(_,id)=>`url(#${this._svgPrefix}${id})`);
      const metric = (key, showIcon) => `<button class="metric" data-entity-key="${key}" id="tile-${key}"><div class="metric-top">${showIcon ? icon(key) : ''}<span>${t[key]}</span></div><div class="metric-value"><span id="value-${key}">—</span><span class="unit" id="unit-${key}"></span></div></button>`;
      const detail = key => `<button class="detail" data-entity-key="${key}" id="tile-${key}"><span class="detail-label">${icon(key)}${t[key]}</span><span class="detail-value"><span id="value-${key}">—</span><span class="unit" id="unit-${key}"></span></span></button>`;
      this.shadowRoot.innerHTML = `<style>${CSS}</style><ha-card><div class="content">
        <div class="header"><div class="eyebrow" id="subtitle"></div><h2 id="name"></h2></div>
        <div class="hero"><button type="button" class="machine" id="machine-button" data-entity-key="status" aria-label="${t.status}">${machine}</button></div>
        <ol class="timeline" aria-label="${t.status}"></ol>
        <div class="section-label"><span>${t.live}</span><button type="button" class="view-toggle" id="view-toggle" data-action="toggle-view" aria-expanded="false" aria-controls="additional-details"><span id="view-label"></span>${icon('arrow')}</button></div><div class="metrics">${['power','voltage','current'].map(k=>metric(k,true)).join('')}</div>
        <div id="additional-details" hidden>
        <div id="energy-details"><div class="section-label"><span>${t.consumption}</span></div><div class="metrics energy">${['daily','monthly','yearly'].map(k=>metric(k,false)).join('')}</div></div>
        <div id="machine-details"><div class="section-label"><span>${t.machine}</span></div><div class="details"><button class="detail" data-entity-key="washer"><span class="detail-label">${icon('cycles')}${t.washer}</span><span class="detail-value" id="washer-state"></span></button>${['water','machine_energy','cycles'].map(detail).join('')}</div><p class="machine-note">${t.note}</p></div>
        <div class="footer"><span>${t.touch}</span><span id="update-time"></span></div>
        </div>
      </div></ha-card>`;
      this._els=Object.fromEntries(Array.from(this.shadowRoot.querySelectorAll('[id]'),el=>[el.id,el]));
      this._timelinePhases=null;
      this._applyView();
      this._text('name',this._config.name); this._text('subtitle',this._config.subtitle);
    }
    _resolve() {
      const raw = this._raw('status'), washer = this._raw('washer');
      const phase = phaseKey(raw), machine = phaseKey(washer);
      const phaseTime = Date.parse(this._state('status')?.last_changed) || 0;
      const washerTime = Date.parse(this._state('washer')?.last_changed) || 0;
      if (washer === 'unavailable' && washerTime >= phaseTime) return {mode:'unavailable'};
      if (machine === 'error' || phase === 'error') return {mode:'error'};
      if (washer === 'off' && (!DRY_PHASES.includes(phase) || washerTime >= phaseTime)) return {mode:'off'};
      if (machine === 'paused' && (!ACTIVE_PHASES.has(phase) || washerTime >= phaseTime)) return {mode:'paused',phase:ACTIVE_PHASES.has(phase) ? phase : null};
      if (phase === 'paused' && !(machine === 'running' && washerTime > phaseTime)) return {mode:'paused'};
      if (machine === 'completed' && (!DRY_PHASES.includes(phase) || washerTime >= phaseTime)) return {mode:'completed',phase:'completed'};
      if (machine === 'running' && phase === 'completed' && washerTime > phaseTime) return {mode:'running'};
      // During weighing the washer can still report idle; the explicit phase wins.
      if (DRY_PHASES.includes(phase)) return {mode:phase,phase};
      if (machine === 'running') return {mode:'running'};
      if (raw === 'unavailable' && (BAD.has(washer))) return {mode:'unavailable'};
      if (phase === 'idle' || machine === 'idle') return {mode:'idle'};
      if (washer === 'unavailable' && BAD.has(raw)) return {mode:'unavailable'};
      return {mode:'unknown'};
    }
    _clock(timestamp, withDate=false) {
      const opts = {hour:'2-digit',minute:'2-digit',hour12:false};
      if (withDate) {opts.day='2-digit';opts.month='2-digit';}
      if (this._hass?.config?.time_zone) opts.timeZone = this._hass.config.time_zone;
      try {return new Date(timestamp).toLocaleString(this._locale,opts);} catch {return new Date(timestamp).toLocaleTimeString(this._locale,{hour:'2-digit',minute:'2-digit'});}
    }
    _update() {
      if (!this._config || !this.shadowRoot.querySelector('ha-card')) return;
      const t=this._t, {mode,phase}=this._resolve(), active=ACTIVE_PHASES.has(mode) || mode === 'running';
      const card=this.shadowRoot.querySelector('ha-card');
      card.dataset.mode=mode; card.dataset.active=String(active);
      card.dataset.theme=this._config.theme === 'auto' ? (this._hass?.themes?.darkMode ? 'dark':'light') : this._config.theme;
      const light=card.dataset.theme === 'light';
      const color=({weighing:light?'#8b6510':'#edc777',washing:light?'#087f75':'#60daca',rinsing:light?'#127dae':'#71cafa',spinning:light?'#7952c0':'#b6a1f5',drying:light?'#ae5313':'#ffb778',cooling:light?'#167d94':'#83d6e8',completed:light?'#16855e':'#66dab1',paused:light?'#956710':'#edc777',error:light?'#c52b45':'#ff8c9e'})[mode] || (light?'#5c7187':'#a5b8ce');
      card.style.setProperty('--accent',color);
      this.dataset.motion=this._config.animation === false || mode === 'paused' ? 'off':'on';
      if (this._view === 'detailed') this._text('washer-state',t[phaseKey(this._raw('washer'))] || this._state('washer')?.state || t.missing);
      const rawRemaining=this._number('remaining'), remainingUnit=NORM(this._state('remaining')?.attributes?.unit_of_measurement);
      const multiplier=['s','sec','second','seconds'].includes(remainingUnit) ? 1/60 : ['h','hr','hour','hours'].includes(remainingUnit) ? 60 : 1;
      const remaining=rawRemaining === null ? null : rawRemaining*multiplier;
      let time=mode === 'completed' ? 'END' : '--:--', timeLabel='';
      if (active || mode === 'paused') {
        if (remaining !== null) {
          const minutes=Math.ceil(remaining);
          time=minutes>=60 ? `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}` : String(minutes);
          timeLabel=`${t.remaining}: ${minutes} ${t.minutes}`;
        } else timeLabel=t.timeMissing;
      }
      this._text('display-time',time);
      // Keep status/time available to screen readers and on hover, without a second visible text panel.
      const rawStatus=this._state('status')?.state;
      const extraStatus=['unknown','running'].includes(mode) && !BAD.has(this._raw('status')) ? rawStatus : '';
      const machineLabel=[t[mode],extraStatus,timeLabel].filter(Boolean).join(' · ');
      this._els['machine-button'].setAttribute('aria-label',machineLabel);
      this._els['machine-button'].title=machineLabel;
      this._updateTimeline(mode,phase);
      const fallback={power:'W',voltage:'V',current:'A',daily:'kWh',monthly:'kWh',yearly:'kWh',machine_energy:'Wh',cycles:t.cyclesUnit,water:this._config.water_unit || ''};
      const digits={power:1,voltage:1,current:2,daily:2,monthly:2,yearly:2,machine_energy:2,cycles:0,water:2};
      for (const key of Object.keys(fallback)) {
        if (this._view === 'compact' && !CORE_KEYS.includes(key)) continue;
        const sensor=this._state(key), n=this._number(key), tile=this._els[`tile-${key}`];
        const reportedUnit=sensor?.attributes?.unit_of_measurement;
        const unit=reportedUnit || fallback[key];
        this._text(`value-${key}`,n===null?'—':n.toLocaleString(this._locale,{maximumFractionDigits:digits[key]}));
        this._text(`unit-${key}`,key==='water' && !unit ? (n!==null ? t.noUnit : '') : unit);
        tile.hidden=!this._config.entities[key];
        tile.title=[t[key],this._config.entities[key],n===null?t.missing:'',sensor?.last_updated ? `${t.updated}: ${this._clock(sensor.last_updated,true)}`:''].filter(Boolean).join('\n');
        tile.setAttribute('aria-label',`${t[key]}: ${n===null?t.missing:`${n} ${unit}`}`);
      }
      if (this._view === 'detailed') {
        this._els['energy-details'].hidden=!['daily','monthly','yearly'].some(k=>this._config.entities[k]);
        this._els['machine-details'].hidden=!['washer','water','machine_energy','cycles'].some(k=>this._config.entities[k]);
        const changed=this._state('status')?.last_changed;
        this._text('update-time',changed?`${t.phaseChanged} ${this._clock(changed,true)}`:'');
      }
    }
  }
  if (!customElements.get(TAG)) customElements.define(TAG,KhaiWasherCard);
  window.customCards=window.customCards || [];
  if (!window.customCards.some(c=>c.type===TAG)) window.customCards.push({type:TAG,name:'Washer Card · Máy giặt',description:'Máy giặt/sấy: chu trình, điện tức thời và chế độ Rút gọn / Chi tiết.',preview:true});
})();
