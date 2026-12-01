/* Washer Card 1.4.0 — Home Assistant custom card; Mijia/Samsung-inspired visual refresh.
 * Resource: /local/washer-card.js?v=1.4.0 (JavaScript module)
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
      cycles: 'sensor.mibx5_f29gl_d26c_has_washed_times',
      door: 'sensor.mibx5_f29gl_d26c_door_state',
      fault: 'sensor.mibx5_f29gl_d26c_device_fault',
      program: 'select.mibx5_f29gl_d26c_mode',
      temperature: 'select.mibx5_f29gl_d26c_target_temperature',
      spin_speed: 'select.mibx5_f29gl_d26c_spin_speed'
    }
  };
  const TEXT = {
    vi: {
      weighing: 'Đang cân đồ', washing: 'Đang giặt', rinsing: 'Đang xả', spinning: 'Đang vắt',
      drying: 'Đang sấy', cooling: 'Làm nguội sau sấy', steaming: 'Khử trùng bằng hơi nước',
      prewashing: 'Đang giặt sơ', soaking: 'Đang ngâm', anti_crease_soaking: 'Ngâm chống nhăn',
      waiting_shake: 'Chờ thổi và lắc', blowing_shaking: 'Đang thổi và lắc', clothing_care: 'Chăm sóc quần áo', scheduled: 'Đang chờ lịch',
      completed: 'Đã giặt xong', off: 'Đã tắt', idle: 'Sẵn sàng', paused: 'Tạm dừng',
      unavailable: 'Mất kết nối', unknown: 'Chưa rõ trạng thái', running: 'Đang hoạt động', error: 'Có lỗi',
      steps: ['Cân đồ', 'Giặt', 'Xả', 'Vắt', 'Xong'], remaining: 'THỜI GIAN CÒN LẠI',
      dryingStep: 'Sấy', coolingStep: 'Làm nguội', steamStep: 'Hơi nước', compact: 'Rút gọn', detailed: 'Chi tiết',
      expand: 'Hiện điện năng tiêu thụ và thông tin máy', collapse: 'Chỉ hiện trạng thái và điện tức thời',
      minutes: 'phút', hours: 'giờ', finish: 'Dự kiến xong', estimating: 'Đang xác định thời gian',
      timeMissing: 'Chưa có thời gian còn lại', ready: 'Chờ mẻ giặt tiếp theo', takeOut: 'Bạn có thể lấy quần áo',
      connection: 'Chờ cảm biến cập nhật', pauseHint: 'Hoạt ảnh đã tạm dừng', unknownPhase: 'Chưa rõ chu trình',
      live: 'ĐIỆN TỨC THỜI', consumption: 'ĐIỆN NĂNG TIÊU THỤ', machine: 'THÔNG TIN TỪ MÁY',
      power: 'Công suất', voltage: 'Điện áp', current: 'Dòng điện', daily: 'Hôm nay', monthly: 'Tháng này', yearly: 'Năm nay',
      water: 'Nước • máy báo', machine_energy: 'Điện • máy báo', cycles: 'Số lần giặt', cyclesUnit: 'lần',
      washer: 'Trạng thái máy', status: 'Chu trình', fault: 'Lỗi máy', program: 'Chương trình', touch: 'Chạm chỉ số để xem chi tiết',
      missing: 'Chưa có dữ liệu', noUnit: 'Chưa có đơn vị', updated: 'Cập nhật', phaseChanged: 'Chu trình đổi lúc',
      note: 'Chỉ số nước và điện từ máy được hiển thị nguyên gốc; không mặc định là tiêu thụ của mẻ hiện tại.'
    },
    en: {
      weighing: 'Weighing', washing: 'Washing', rinsing: 'Rinsing', spinning: 'Spinning',
      drying: 'Drying', cooling: 'Cooling after drying', steaming: 'Steam sterilization',
      prewashing: 'Prewashing', soaking: 'Soaking', anti_crease_soaking: 'Anti-crease soaking',
      waiting_shake: 'Waiting to blow and shake', blowing_shaking: 'Blowing and shaking', clothing_care: 'Clothing care', scheduled: 'Scheduled',
      completed: 'Cycle complete', off: 'Off', idle: 'Ready', paused: 'Paused', unavailable: 'Unavailable',
      unknown: 'Unknown status', running: 'Running', error: 'Error', steps: ['Weigh', 'Wash', 'Rinse', 'Spin', 'Done'],
      dryingStep: 'Dry', coolingStep: 'Cool', steamStep: 'Steam', compact: 'Compact', detailed: 'Details',
      expand: 'Show energy consumption and washer information', collapse: 'Show only status and live power',
      remaining: 'TIME REMAINING', minutes: 'min', hours: 'hr', finish: 'Estimated finish',
      estimating: 'Estimating remaining time', timeMissing: 'Remaining time unavailable', ready: 'Ready for the next load',
      takeOut: 'Your laundry is ready', connection: 'Waiting for a sensor update', pauseHint: 'Animation paused', unknownPhase: 'Cycle stage unknown',
      live: 'LIVE POWER', consumption: 'ENERGY CONSUMPTION', machine: 'REPORTED BY WASHER',
      power: 'Power', voltage: 'Voltage', current: 'Current', daily: 'Today', monthly: 'This month', yearly: 'This year',
      water: 'Water • reported', machine_energy: 'Energy • reported', cycles: 'Wash count', cyclesUnit: 'cycles',
      washer: 'Machine status', status: 'Cycle stage', fault: 'Machine fault', program: 'Program', touch: 'Tap a value for details', missing: 'No data', noUnit: 'Unit unavailable',
      updated: 'Updated', phaseChanged: 'Stage changed at',
      note: 'Water and machine energy are shown as reported; they are not assumed to represent the current load.'
    }
  };
  const PHASES = ['weighing', 'washing', 'rinsing', 'spinning', 'completed'];
  const DRY_PHASES = [...PHASES.slice(0, -1), 'steaming', 'drying', 'cooling', 'completed'];
  const ACTIVE_PHASES = new Set(DRY_PHASES.filter(phase => phase !== 'completed'));
  const CORE_KEYS = ['status', 'washer', 'remaining', 'power', 'voltage', 'current', 'door', 'fault', 'program', 'temperature', 'spin_speed'];
  let instanceCount = 0;
  const NORM = value => String(value ?? '').trim().toLowerCase().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
  const BAD = new Set(['', 'unknown', 'unavailable', 'none', 'null']);
  const phaseKey = value => ({'washing completed': 'completed', 'clean cavity completed': 'completed', complete: 'completed', completed: 'completed', 'not run': 'idle', pause: 'paused', paused: 'paused', busy: 'running', running: 'running', fault: 'error', delay: 'scheduled', 'performing scheduled task': 'scheduled', prewashing: 'washing', soaking: 'washing', 'anti crease soaking': 'washing', 'waiting blow and shake': 'cooling', 'blowing and shaking': 'drying', 'clothing care': 'drying', 'cooling after drying': 'cooling', 'steam sterilization': 'steaming', steam: 'steaming'})[value] || value;
  const rawStatusLabelKey = value => ({prewashing:'prewashing', soaking:'soaking', 'anti crease soaking':'anti_crease_soaking', 'waiting blow and shake':'waiting_shake', 'blowing and shaking':'blowing_shaking', 'clothing care':'clothing_care', 'performing scheduled task':'scheduled', delay:'scheduled'})[value] || value;
  const ICONS = {
    power: '<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
    voltage: '<path d="M3 12c3-12 6 12 9 0s6 12 9 0"/>',
    current: '<path d="m5 19 7-14 7 14M8 14h8"/>',
    water: '<path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/><path d="M8 15a4 4 0 0 0 4 4"/>',
    machine_energy: '<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
    cycles: '<rect x="4" y="2" width="16" height="20" rx="3"/><circle cx="12" cy="14" r="5"/><path d="M7 6h4m5 0h1"/>',
    door: '<rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="13" r="4"/><path d="M8 7h8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    arrow: '<path d="m9 6 6 6-6 6"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[key] || ICONS.power}</svg>`;
  const MACHINE = `<svg class="machine-svg" viewBox="0 0 220 260" aria-hidden="true">
    <defs>
      <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffffff"/><stop offset=".42" stop-color="#eef3f7"/><stop offset="1" stop-color="#b3c3d1"/></linearGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#788da2"/><stop offset=".28" stop-color="#fbfdff"/><stop offset=".58" stop-color="#b9cbd9"/><stop offset="1" stop-color="#52677e"/></linearGradient>
      <radialGradient id="glass" cx="34%" cy="28%"><stop stop-color="#244c62"/><stop offset=".62" stop-color="#102a3d"/><stop offset="1" stop-color="#06131f"/></radialGradient>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#79eff4" stop-opacity=".7"/><stop offset="1" stop-color="#078baa" stop-opacity=".38"/></linearGradient>
      <linearGradient id="lcd" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#172f42"/><stop offset="1" stop-color="#07141e"/></linearGradient>
      <clipPath id="porthole"><circle cx="110" cy="150" r="61"/></clipPath>
    </defs>
    <ellipse class="machine-shadow" cx="110" cy="247" rx="91" ry="10" fill="#06121d" opacity=".28"/>
    <g class="machine-body">
      <path d="M33 231h20v12H33zm134 0h20v12h-20z" fill="#687b90"/>
      <rect x="21" y="14" width="178" height="222" rx="18" fill="url(#body)" stroke="#c4d2de"/>
      <path d="M29 19h162q4 0 4 5v39H25V24q0-5 4-5Z" fill="#f8fbfd" opacity=".72"/>
      <rect x="22" y="14" width="176" height="53" rx="17" fill="none" stroke="#ffffff" stroke-opacity=".72"/>
      <path d="M23 67h174" stroke="#c3d1dc"/>
      <path d="M31 25h62" stroke="#ffffff" stroke-width="2" opacity=".8"/>
      <rect x="34" y="31" width="51" height="22" rx="4" fill="#d7e1ea" stroke="#bdccd8"/>
      <path d="M41 39h34M41 44h23" stroke="#91a6b8" stroke-width="1.6" stroke-linecap="round"/>
      <text x="42" y="50" fill="#6d8194" font-size="4.5" font-family="system-ui,sans-serif" letter-spacing=".8">MIJIA</text>
      <g class="program-dial">
        <circle cx="107" cy="41" r="17" fill="#b7c6d2" opacity=".55"/>
        <circle class="program-ring" cx="107" cy="41" r="16" fill="none" stroke="var(--accent)" stroke-opacity=".24" stroke-width="1" stroke-dasharray="1 3"/>
        <g class="program-leds" fill="var(--accent)">
          <circle cx="107" cy="23.5" r="1.35"/><circle cx="116" cy="26" r="1.35"/><circle cx="123" cy="32" r="1.35"/>
          <circle cx="124.5" cy="41" r="1.35"/><circle cx="121" cy="49" r="1.35"/><circle cx="114" cy="55" r="1.35"/>
          <circle cx="105" cy="57" r="1.35"/><circle cx="97" cy="53" r="1.35"/><circle cx="91.5" cy="46" r="1.35"/>
          <circle cx="90" cy="37" r="1.35"/><circle cx="94" cy="29" r="1.35"/><circle cx="100" cy="25" r="1.35"/>
        </g>
        <circle cx="107" cy="41" r="12.7" fill="#c6d3de" stroke="#9eafbf"/>
        <circle cx="107" cy="41" r="9.8" fill="url(#rim)" stroke="#f8fbfd" stroke-opacity=".55"/>
        <path d="M107 30v6" stroke="var(--accent)" stroke-width="2.1" stroke-linecap="round"/>
        <path d="M101 35q6-5 12 0" fill="none" stroke="#ffffff" stroke-opacity=".38" stroke-width="1"/>
      </g>
      <rect x="132" y="27" width="52" height="28" rx="5" fill="url(#lcd)" stroke="#63798d"/>
      <path d="M135 30h46" stroke="#ffffff" stroke-opacity=".12"/>
      <text id="display-status" x="158" y="36" fill="#7ba7b8" text-anchor="middle" font-size="5.2" font-family="system-ui,sans-serif" letter-spacing=".6">READY</text>
      <text id="display-time" x="158" y="48" fill="#7bf0db" text-anchor="middle" font-size="13" font-family="ui-monospace,SFMono-Regular,monospace" font-weight="700">—</text>
      <circle class="led" cx="183" cy="62" r="2" fill="var(--accent)"/>
      <circle class="status-halo" cx="110" cy="150" r="78" fill="none" stroke="var(--accent)" stroke-width="2"/>
      <circle cx="110" cy="150" r="77" fill="url(#rim)" stroke="#91a6b9"/>
      <circle cx="110" cy="150" r="68" fill="#12283a" stroke="#dce9f1" stroke-opacity=".25" stroke-width="2"/>
      <circle cx="110" cy="150" r="61" fill="url(#glass)"/>
      <g clip-path="url(#porthole)">
        <g class="drum">
          <circle cx="110" cy="150" r="54" fill="none" stroke="#587187" stroke-width="2.4" stroke-dasharray="1.5 7" opacity=".82"/>
          <circle cx="110" cy="150" r="48" fill="none" stroke="#7891a4" stroke-width=".8" stroke-dasharray="1 5" opacity=".5"/>
          <g class="drum-holes" fill="#b8e1e5" opacity=".23">
            <circle cx="110" cy="106" r="1.2"/><circle cx="125" cy="109" r="1.2"/><circle cx="139" cy="118" r="1.2"/><circle cx="149" cy="132" r="1.2"/><circle cx="153" cy="150" r="1.2"/><circle cx="148" cy="168" r="1.2"/><circle cx="139" cy="182" r="1.2"/><circle cx="124" cy="191" r="1.2"/><circle cx="110" cy="194" r="1.2"/><circle cx="95" cy="191" r="1.2"/><circle cx="81" cy="182" r="1.2"/><circle cx="72" cy="168" r="1.2"/><circle cx="67" cy="150" r="1.2"/><circle cx="72" cy="132" r="1.2"/><circle cx="81" cy="118" r="1.2"/><circle cx="95" cy="109" r="1.2"/>
          </g>
          <path d="M110 99v25m44 52-22-12m-66 12 22-12" stroke="#425f73" stroke-width="6" stroke-linecap="round" opacity=".9"/>
          <path d="M110 101v21m-28 45 18-11m38 11-18-11" stroke="#9fc4cf" stroke-width="1.2" stroke-linecap="round" opacity=".38"/>
          <g class="laundry">
            <path d="m67 145 19-12 15 9 17 24-15 22-24-5-14-19z" fill="#d8e8e8" opacity=".9"/>
            <path d="m116 116 25 6 13 24-12 18-22-6-12-23z" fill="#5fbaa9"/>
            <path d="m92 156 25-8 22 15-8 28-31-5z" fill="#83a6d6" opacity=".94"/>
            <path d="M71 145q12 5 24 0m24-23q12 8 28 3m-45 41q12 5 24 1" fill="none" stroke="#ffffff" stroke-opacity=".32" stroke-width="1.4"/>
          </g>
        </g>
        <g class="water-group">
          <path class="wave wave-back" d="M-110 156q27-15 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0v100H-110Z" fill="url(#water)"/>
          <path class="wave" d="M-110 165q27-13 55 0t55 0t55 0t55 0t55 0t55 0t55 0t55 0v100H-110Z" fill="url(#water)"/>
          <path class="foam-line" d="M35 164q15-7 30 0t30 0t30 0t30 0t30 0t30 0" fill="none" stroke="#d9ffff" stroke-opacity=".7" stroke-width="1.4"/>
          <g class="bubbles" fill="none" stroke="#c5fcff" stroke-width="1.5"><circle cx="78" cy="187" r="4"/><circle cx="108" cy="173" r="3"/><circle cx="136" cy="190" r="5"/><circle cx="150" cy="168" r="2"/><circle cx="93" cy="203" r="2"/></g>
        </g>
        <g class="foam" fill="none" stroke="#f1ffff" stroke-width="1.2" opacity=".85"><circle cx="75" cy="164" r="4"/><circle cx="88" cy="161" r="2.4"/><circle cx="101" cy="165" r="3.6"/><circle cx="118" cy="162" r="2.5"/><circle cx="132" cy="165" r="4"/><circle cx="146" cy="161" r="2.2"/></g>
        <g class="vortex" fill="none" stroke="#7ce8f0" stroke-width="1.5" stroke-linecap="round"><ellipse cx="110" cy="198" rx="36" ry="12" stroke-dasharray="22 14"/><ellipse cx="110" cy="198" rx="25" ry="8" stroke-dasharray="16 10"/><ellipse cx="110" cy="198" rx="13" ry="4" stroke-dasharray="8 7"/></g>
        <g class="spin-streaks" fill="none" stroke="var(--accent)" stroke-linecap="round"><path d="M110 98v22M146 114l-13 17M162 150h-22M146 186l-13-17M110 202v-22M74 186l13-17M58 150h22M74 114l13 17" stroke-width="2.4"/><path d="M110 103v16M157 132l-15 8M157 168l-15-8M110 197v-16M63 168l15-8M63 132l15 8" stroke-width="1" opacity=".55"/></g>
        <g class="sparkles" fill="none" stroke="#d9ffff" stroke-linecap="round"><path d="m81 125 2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path d="m143 137 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/><path d="m126 184 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/></g>
        <g class="steam" fill="none" stroke="#e9ffff" stroke-width="2" stroke-linecap="round"><path d="M83 185c-10-12 10-18 0-31"/><path d="M110 185c-10-12 10-18 0-31"/><path d="M137 185c-10-12 10-18 0-31"/></g>
        <path d="M70 107q30-26 65-12L69 181q-23-38 1-74" fill="#fff" opacity=".1"/>
        <path class="glass-glint" d="M73 112q18-16 38-18" fill="none" stroke="#ffffff" stroke-opacity=".42" stroke-width="3" stroke-linecap="round"/>
      </g>
      <path d="M161 130q9 20 0 39" fill="none" stroke="#d4e2eb" stroke-width="7" stroke-linecap="round"/>
      <path d="M163 130q7 20 0 38" fill="none" stroke="#ffffff" stroke-opacity=".36" stroke-width="2" stroke-linecap="round"/>
      <rect x="37" y="215" width="35" height="3" rx="1.5" fill="#a9baca"/>
      <g class="dry-air" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round">
        <path d="M89 169c-12-12 12-22 0-35m21 35c-12-12 12-22 0-35m21 35c-12-12 12-22 0-35"/>
      </g>
      <g id="door-lock" class="door-lock" fill="none" stroke="var(--accent)" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="172" cy="219" r="8" fill="#0b1d2b" fill-opacity=".45" stroke-width="1.2"/>
        <rect x="168.5" y="218" width="7" height="5.5" rx="1.2" stroke-width="1.2"/>
        <path d="M170 218v-2.2a2 2 0 0 1 4 0v2.2" stroke-width="1.2"/>
      </g>
      <g class="pause-mark"><circle cx="110" cy="150" r="24" fill="#101d30" fill-opacity=".6" stroke="var(--accent)" stroke-width="1.5"/><path d="M103 140v20m14-20v20" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/></g>
      <g class="scheduled-mark" fill="none" stroke="var(--accent)" stroke-linecap="round"><circle cx="110" cy="150" r="24" fill="#101d30" fill-opacity=".55" stroke-width="1.5"/><circle cx="110" cy="150" r="13" stroke-width="1.6"/><path d="M110 142v8l6 4" stroke-width="2.4"/></g>
      <g class="error-mark" fill="none" stroke="#ff8c9e" stroke-linecap="round" stroke-linejoin="round"><circle cx="110" cy="150" r="24" fill="#3a1825" fill-opacity=".78" stroke-width="1.6"/><path d="M110 138v15m0 6v.5" stroke-width="3.2"/></g>
      <g class="complete-mark"><circle cx="110" cy="150" r="27" fill="#15a87f" fill-opacity=".92"/><path d="m96 150 9 9 20-21" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
    </g>
  </svg>`;
  const CSS = `
    :host{display:block;width:100%;min-width:0;max-width:100%;container-type:inline-size;font-family:var(--ha-font-family-body,system-ui,-apple-system,'Segoe UI',sans-serif);font-variant-numeric:tabular-nums}
    *{box-sizing:border-box} [hidden]{display:none!important}
    ha-card{--bg:#101d30;--surface:#17273c;--ink:#f0f5fc;--muted:#a4b5ca;--line:#ffffff12;--soft:#ffffff08;--accent:#60daca;display:block;color:var(--ink);background:linear-gradient(145deg,var(--bg),color-mix(in srgb,var(--bg) 82%,var(--accent)));border:1px solid var(--line);border-radius:26px;overflow:hidden;box-shadow:0 16px 42px #00000022,0 0 0 1px #ffffff05 inset;position:relative;isolation:isolate}
    ha-card[data-theme=light]{--bg:#f8fafc;--surface:#edf2f7;--ink:#172b42;--muted:#586c83;--line:#17385715;--soft:#17385705}
    ha-card::before{content:"";position:absolute;inset:-25%;pointer-events:none;z-index:-1;background:radial-gradient(ellipse at 12% 18%,color-mix(in srgb,var(--accent) 20%,transparent),transparent 42%),radial-gradient(ellipse at 90% 88%,color-mix(in srgb,var(--accent) 10%,transparent),transparent 42%);filter:blur(18px);opacity:.7;transition:background .8s ease,opacity .8s ease}
    .content{padding:20px;position:relative;background:linear-gradient(180deg,color-mix(in srgb,var(--bg) 75%,transparent),color-mix(in srgb,var(--bg) 93%,transparent));}
    button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;text-align:left;padding:0;min-width:0}button:focus-visible{outline:2px solid var(--accent);outline-offset:4px;border-radius:9px}button:hover{filter:brightness(1.1)}
    .header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;min-width:0}.header>div:first-child{min-width:0}.eyebrow{font-size:10px;letter-spacing:2.3px;font-weight:700;color:var(--muted)}h2{font-size:24px;letter-spacing:-.7px;margin:4px 0 0;font-weight:700;line-height:1.2;overflow-wrap:anywhere}.program-meta{display:flex;align-items:center;gap:5px;min-width:0;margin-top:6px;color:var(--muted);font-size:10px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.program-meta[hidden]{display:none}.program-dot{width:6px;height:6px;flex:none;border-radius:50%;background:var(--accent);box-shadow:0 0 7px var(--accent)}#program-label{color:var(--ink);font-weight:650;overflow:hidden;text-overflow:ellipsis}#program-spec{overflow:hidden;text-overflow:ellipsis}.status-pill{display:flex;align-items:center;gap:6px;flex:none;max-width:46%;margin-top:2px;padding:6px 9px;border:1px solid color-mix(in srgb,var(--accent) 28%,var(--line));border-radius:999px;background:color-mix(in srgb,var(--accent) 10%,transparent);color:var(--accent);font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.status-dot{width:7px;height:7px;border-radius:50%;flex:none;background:currentColor;box-shadow:0 0 8px currentColor}.status-pill[data-online=false]{color:var(--muted);background:var(--soft);border-color:var(--line)}.status-pill[data-mode=completed]{color:#66dab1}.status-pill[data-mode=error]{color:#ff8c9e}
    .hero{display:flex;justify-content:center;align-items:center;padding:12px 0 4px}.machine{display:block;width:92%;max-width:440px;margin-inline:auto;filter:drop-shadow(0 16px 18px #00000020);transition:filter .7s ease,transform .7s ease}.machine:hover{transform:translateY(-2px)}.machine-svg{width:100%;height:auto;display:block;overflow:visible;aspect-ratio:220/260}.drum{transform-origin:110px 150px}.machine-body{transform-origin:110px 235px}.water-group,.complete-mark,.pause-mark,.scheduled-mark,.error-mark,.foam,.vortex,.spin-streaks,.sparkles,.steam{opacity:0;transform-box:fill-box;transform-origin:center}.led{opacity:.4}.program-dial{transform-origin:107px 41px}.program-ring{transition:stroke-opacity .35s}.program-leds circle{opacity:.2;transition:opacity .3s,filter .3s;transform-box:fill-box;transform-origin:center}.machine-svg #display-status{letter-spacing:.55px}.machine-svg #display-time{filter:drop-shadow(0 0 2px var(--accent))}.machine-shadow{transform-origin:110px 247px}.status-halo{transform-origin:110px 150px;opacity:0}
    .timeline{display:grid;grid-template-columns:repeat(5,1fr);list-style:none;padding:6px 0 8px;margin:0;gap:5px}.step{text-align:center;color:var(--muted);font-size:10px;min-width:0;line-height:1.4}.step-label{display:block;overflow-wrap:anywhere}.track{height:4px;position:relative;overflow:hidden;border-radius:5px;background:var(--line);margin-bottom:7px;box-shadow:inset 0 1px 1px #00000014}.track::after{content:"";position:absolute;top:0;bottom:0;left:-35%;width:32%;border-radius:inherit;background:linear-gradient(90deg,transparent,var(--accent),transparent);opacity:0}.step[data-step=current]{color:var(--accent);font-weight:700}.step[data-step=current] .track{background:color-mix(in srgb,var(--accent) 38%,var(--line));box-shadow:0 0 10px color-mix(in srgb,var(--accent) 25%,transparent)}.step[data-step=current] .track::after{opacity:1;animation:timeline-sweep 1.7s ease-in-out infinite}.step[data-step=previous] .track{background:color-mix(in srgb,var(--accent) 48%,var(--line))}.step[data-step=previous] .track::after{opacity:.25}
    .section-label{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--muted);font-size:9px;letter-spacing:1.4px;font-weight:650;margin:12px 0 8px}
    .view-toggle{display:inline-flex;align-items:center;gap:4px;min-height:36px;padding:4px 9px;border:1px solid var(--line);border-radius:10px;font-size:11px;letter-spacing:0;color:var(--muted);flex-shrink:0}.view-toggle svg{width:14px;height:14px;transform:rotate(90deg)}.view-toggle[aria-expanded=true] svg{transform:rotate(-90deg)}
    .timeline[data-drying=true]{grid-template-columns:repeat(8,minmax(0,1fr))}.step{min-width:0;overflow-wrap:anywhere;line-height:1.4}.dry-air{opacity:0}
    ha-card[data-mode=drying] .drum{animation:wash 7.5s ease-in-out infinite}ha-card[data-mode=cooling] .drum{animation:wash 10s ease-in-out infinite}ha-card[data-mode=drying] .dry-air,ha-card[data-mode=cooling] .dry-air{opacity:.7;animation:pulse 3.5s ease-in-out infinite}
    .metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.metric{background:linear-gradient(145deg,color-mix(in srgb,var(--surface) 92%,white),var(--surface));border:1px solid var(--line);border-radius:15px;padding:11px 10px;overflow:hidden;box-shadow:0 8px 18px #0000000b,inset 0 1px 0 #ffffff08;transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease}.metric:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--accent) 35%,var(--line));box-shadow:0 10px 20px #00000016,0 0 14px color-mix(in srgb,var(--accent) 8%,transparent)}.metric-top{display:flex;align-items:center;gap:6px;font-size:10px;color:var(--muted);line-height:1.4}.metric-top svg{width:15px;height:15px;color:var(--accent);flex-shrink:0}.metric-value{font-size:22px;letter-spacing:-.5px;font-weight:650;margin-top:6px;line-height:1.25;overflow-wrap:anywhere}.unit{font-size:10px;color:var(--muted);font-weight:500;margin-left:3px;letter-spacing:0}.energy .metric{background:var(--soft);padding:11px 10px}.energy .metric-value{font-size:19px}.energy .metric:first-child{border-color:color-mix(in srgb,var(--accent) 27%,var(--line))}.energy .metric:first-child .metric-value{color:var(--accent)}
    .details{display:grid;gap:1px;background:var(--soft);border:1px solid var(--line);border-radius:15px;padding:3px 12px}.detail{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px;border-bottom:1px solid var(--line);width:100%}.detail:last-child{border:0}.detail-label{display:flex;align-items:center;gap:8px;color:var(--muted);font-size:11px}.detail-label svg{width:15px;height:15px}.detail-value{font-size:12px;font-weight:600;text-align:right;overflow-wrap:anywhere;max-width:54%}.machine-note{font-size:10px;color:var(--muted);line-height:1.5;margin:8px 0 0}
    .footer{display:flex;gap:10px;justify-content:space-between;border-top:1px solid var(--line);margin-top:12px;padding-top:10px;color:var(--muted);font-size:9px;line-height:1.5}.footer span:last-child{text-align:right}
    ha-card[data-mode=weighing] .drum{animation:weigh 4.5s ease-in-out infinite}ha-card[data-mode=washing] .drum{animation:wash 5.5s ease-in-out infinite}ha-card[data-mode=rinsing] .drum{animation:wash 4s ease-in-out infinite}ha-card[data-mode=spinning] .drum{animation:spin .65s linear infinite}ha-card[data-mode=spinning] .machine-body{animation:shake .16s linear infinite}ha-card[data-mode=steaming] .drum{animation:wash 7.5s ease-in-out infinite}
    ha-card[data-mode=washing] .water-group,ha-card[data-mode=rinsing] .water-group{opacity:1}ha-card:is([data-mode=washing],[data-mode=rinsing]) .wave{animation:wave 3s linear infinite}ha-card:is([data-mode=washing],[data-mode=rinsing]) .wave-back{animation-direction:reverse;animation-duration:4.2s}ha-card:is([data-mode=washing],[data-mode=rinsing]) .bubbles{animation:bubble 3s ease-in-out infinite}ha-card[data-mode=rinsing] .water-group{transform:translateY(-9px)}ha-card[data-mode=rinsing] .bubbles{opacity:.3}
    ha-card[data-mode=completed] .complete-mark{opacity:1;animation:check-in .5s ease-out}ha-card[data-active=true] .led,ha-card[data-active=true] .program-leds circle{opacity:1}ha-card[data-active=true] .program-leds circle{animation:program-led 2.2s ease-in-out infinite}ha-card:not([data-active=true]) .wave,ha-card:not([data-active=true]) .bubbles{animation:none}
    ha-card[data-mode=paused] .pause-mark{opacity:1}ha-card[data-mode=paused] .program-leds circle{opacity:.45}ha-card[data-mode=scheduled] .scheduled-mark{opacity:1;animation:mark-pop .65s ease-out}ha-card[data-mode=scheduled] .scheduled-mark circle:last-child{animation:clock-turn 8s linear infinite}ha-card[data-mode=error] .error-mark{opacity:1;animation:mark-pop .55s ease-out}ha-card[data-mode=completed] .status-halo{opacity:1;stroke:#66dab1;animation:halo 2.6s ease-out infinite}ha-card[data-mode=error] .status-halo{opacity:1;stroke:#ff8c9e;animation:halo 1.2s ease-out infinite}ha-card[data-mode=completed] .sparkles{opacity:.95;animation:sparkle 2.4s ease-in-out infinite}ha-card:is([data-mode=steaming],[data-mode=drying],[data-mode=cooling],[data-phase=steaming]) .steam{opacity:.62;animation:steam-rise 3.8s ease-in-out infinite}
    ha-card[data-door=locked] .door-lock{opacity:1;stroke:var(--accent);animation:lock-beat 1.6s ease-in-out infinite}ha-card[data-door=open] .door-lock{opacity:.82;stroke:#66dab1}ha-card[data-door=unknown] .door-lock{opacity:.28;stroke:var(--muted)}
    ha-card[data-mode=washing] .water-group,ha-card[data-mode=rinsing] .water-group{opacity:1}ha-card[data-mode=washing] .foam{opacity:.78;animation:foam-bob 2.2s ease-in-out infinite}ha-card[data-mode=washing] .bubbles{opacity:1}ha-card[data-mode=rinsing] .water-group{transform:translateY(-9px)}ha-card[data-mode=rinsing] .bubbles{opacity:.3}ha-card[data-mode=rinsing] .vortex{opacity:.46;animation:vortex-spin 3.5s linear infinite}ha-card[data-mode=spinning] .spin-streaks{opacity:.86;animation:spin-streak 1.1s linear infinite}ha-card[data-mode=spinning] .water-group{transform:translateY(100%);opacity:.12}ha-card[data-mode=spinning] .drum{filter:blur(.45px)}
    ha-card[data-phase=steaming] .drum{animation:wash 7.5s ease-in-out infinite}
    ha-card[data-rawphase="prewashing"] .drum{animation:wash 7s ease-in-out infinite}ha-card[data-rawphase="prewashing"] .water-group{opacity:.72}ha-card[data-rawphase="prewashing"] .bubbles{opacity:.35}
    ha-card[data-rawphase="soaking"] .drum,ha-card[data-rawphase="anti crease soaking"] .drum{animation:soak-float 4.6s ease-in-out infinite}ha-card[data-rawphase="soaking"] .water-group,ha-card[data-rawphase="anti crease soaking"] .water-group{opacity:1}ha-card[data-rawphase="soaking"] .foam,ha-card[data-rawphase="anti crease soaking"] .foam{opacity:.62;animation:foam-bob 3.8s ease-in-out infinite}
    ha-card[data-rawphase="waiting blow and shake"] .status-halo{opacity:.8;stroke:var(--accent);animation:halo 2.4s ease-out infinite}ha-card[data-rawphase="blowing and shaking"] .dry-air,ha-card[data-rawphase="clothing care"] .dry-air{opacity:.78;animation:air-flow 2.2s ease-in-out infinite}ha-card[data-rawphase="blowing and shaking"] .drum{animation:wash 7s ease-in-out infinite}ha-card[data-rawphase="clothing care"] .drum{animation:wash 8.5s ease-in-out infinite}
    ha-card[data-phase=washing] .drum{animation:wash 5.5s ease-in-out infinite}ha-card[data-phase=washing] .water-group{opacity:1}ha-card[data-phase=washing] .wave{animation:wave 3s linear infinite}ha-card[data-phase=washing] .wave-back{animation:wave 4.2s linear infinite reverse}ha-card[data-phase=washing] .bubbles{opacity:1;animation:bubble 3s ease-in-out infinite}ha-card[data-phase=washing] .foam{opacity:.78;animation:foam-bob 2.2s ease-in-out infinite}
    ha-card[data-phase=rinsing] .drum{animation:wash 4s ease-in-out infinite}ha-card[data-phase=rinsing] .water-group{opacity:1;transform:translateY(-9px)}ha-card[data-phase=rinsing] .wave{animation:wave 3s linear infinite}ha-card[data-phase=rinsing] .wave-back{animation:wave 4.2s linear infinite reverse}ha-card[data-phase=rinsing] .bubbles{opacity:.3}ha-card[data-phase=rinsing] .vortex{opacity:.46;animation:vortex-spin 3.5s linear infinite}
    ha-card[data-phase=spinning] .drum{animation:spin .65s linear infinite;filter:blur(.45px)}ha-card[data-phase=spinning] .spin-streaks{opacity:.86;animation:spin-streak 1.1s linear infinite}ha-card[data-phase=spinning] .water-group{transform:translateY(100%);opacity:.12}
    ha-card[data-mode=off] .machine-svg,ha-card[data-mode=unavailable] .machine-svg,ha-card[data-mode=unknown] .machine-svg{opacity:.65}
    :host([data-motion=off]) *, :host([data-visible=no]) *, :host([data-page-hidden]) *{animation-play-state:paused!important}
    @keyframes spin{to{transform:rotate(360deg)}}@keyframes wash{0%,12%{transform:rotate(-45deg)}42%,58%{transform:rotate(210deg)}88%,100%{transform:rotate(-45deg)}}@keyframes weigh{0%,35%,100%{transform:rotate(0)}12%,23%{transform:rotate(38deg)}55%,70%{transform:rotate(-30deg)}}@keyframes soak-float{0%,100%{transform:rotate(-7deg) translateY(1px)}50%{transform:rotate(7deg) translateY(-1px)}}@keyframes shake{0%,100%{transform:translateX(-.35px)}50%{transform:translateX(.35px)}}@keyframes wave{to{transform:translateX(110px)}}@keyframes bubble{0%,100%{transform:translateY(4px);opacity:.2}50%{transform:translateY(-20px);opacity:.8}}@keyframes pulse{50%{opacity:.4}}@keyframes air-flow{0%,100%{transform:translateY(3px);opacity:.3}50%{transform:translateY(-5px);opacity:1}}@keyframes mark-pop{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}@keyframes clock-turn{to{transform:rotate(360deg)}}@keyframes check-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes timeline-sweep{to{transform:translateX(430%)}}@keyframes program-led{0%,100%{transform:scale(1);opacity:.72}50%{transform:scale(1.5);opacity:1;filter:drop-shadow(0 0 4px var(--accent))}}@keyframes halo{0%{transform:scale(.97);opacity:.78}100%{transform:scale(1.08);opacity:0}}@keyframes vortex-spin{to{transform:rotate(360deg)}}@keyframes spin-streak{to{transform:rotate(360deg)}}@keyframes foam-bob{50%{transform:translateY(-1.5px);opacity:.45}}@keyframes sparkle{0%,100%{transform:scale(.7);opacity:.15}50%{transform:scale(1.15);opacity:1}}@keyframes steam-rise{0%{transform:translateY(7px) scale(.75);opacity:0}30%{opacity:.7}100%{transform:translateY(-12px) scale(1.08);opacity:0}}@keyframes lock-beat{0%,100%{transform:scale(1);opacity:.82}50%{transform:scale(1.14);opacity:1}}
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
          {type:'expandable',name:'entities',title:'Cảm biến / Sensors',flatten:false,schema:Object.keys(DEFAULTS.entities).map(name=>({name,default:DEFAULTS.entities[name],selector:{entity:{filter:{domain:['sensor','select']}}}}))},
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
      if (phase === 'steaming' || phase === 'drying' || phase === 'cooling') this._hasDrying=true;
      else if (['off','idle','weighing','washing','rinsing','spinning'].includes(mode)) this._hasDrying=false;
      const phases=this._hasDrying ? DRY_PHASES : PHASES;
      const timeline=this.shadowRoot.querySelector('.timeline');
      if (this._timelinePhases !== phases) {
        const labels={...Object.fromEntries(PHASES.map((key,i)=>[key,this._t.steps[i]])),steaming:this._t.steamStep,drying:this._t.dryingStep,cooling:this._t.coolingStep};
        timeline.innerHTML=phases.map(key=>`<li class="step"><div class="track"></div><span class="step-label">${labels[key]}</span></li>`).join('');
        timeline.dataset.drying=String(this._hasDrying);
        this._timelinePhases=phases;
      }
      const selectedPhase=phases.includes(phase) ? phase : mode === 'running' ? 'washing' : mode;
      const index=phases.indexOf(selectedPhase);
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
        <div class="header"><div><div class="eyebrow" id="subtitle"></div><h2 id="name"></h2><div class="program-meta" id="program-meta" hidden><span class="program-dot"></span><span id="program-label"></span><span id="program-spec"></span></div></div><div class="status-pill" id="status-pill"><span class="status-dot"></span><span id="status-label"></span></div></div>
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
      const raw = this._raw('status'), washer = this._raw('washer'), fault = this._raw('fault');
      const phase = phaseKey(raw), machine = phaseKey(washer);
      const phaseTime = Date.parse(this._state('status')?.last_changed) || 0;
      const washerTime = Date.parse(this._state('washer')?.last_changed) || 0;
      const faulted=fault && !['no faults','no fault','normal','0'].includes(fault);
      if (washer === 'unavailable' && washerTime >= phaseTime) return {mode:'unavailable'};
      if (faulted || machine === 'error' || phase === 'error') return {mode:'error'};
      if (washer === 'off' && (!DRY_PHASES.includes(phase) || washerTime >= phaseTime)) return {mode:'off'};
      if (machine === 'paused' && (!ACTIVE_PHASES.has(phase) || washerTime >= phaseTime)) return {mode:'paused',phase:ACTIVE_PHASES.has(phase) ? phase : null};
      if (phase === 'paused' && !(machine === 'running' && washerTime > phaseTime)) return {mode:'paused'};
      if (phase === 'scheduled') return {mode:'scheduled',phase:'scheduled'};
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
      const t=this._t, rawStatus=this._raw('status'), {mode,phase}=this._resolve(), active=ACTIVE_PHASES.has(mode) || mode === 'running';
      const card=this.shadowRoot.querySelector('ha-card');
      card.dataset.mode=mode; card.dataset.phase=phase || (mode === 'running' ? 'washing' : mode); card.dataset.rawphase=rawStatus || 'unknown'; card.dataset.active=String(active);
      card.dataset.paused=String(mode === 'paused'); card.dataset.online=String(mode !== 'unavailable');
      card.dataset.theme=this._config.theme === 'auto' ? (this._hass?.themes?.darkMode ? 'dark':'light') : this._config.theme;
      const light=card.dataset.theme === 'light';
      const color=({weighing:light?'#8b6510':'#edc777',washing:light?'#087f75':'#60daca',rinsing:light?'#127dae':'#71cafa',spinning:light?'#7952c0':'#b6a1f5',steaming:light?'#a34b12':'#ffb778',drying:light?'#ae5313':'#ffb778',cooling:light?'#167d94':'#83d6e8',scheduled:light?'#80651b':'#e8c46a',completed:light?'#16855e':'#66dab1',paused:light?'#956710':'#edc777',error:light?'#c52b45':'#ff8c9e'})[mode] || (light?'#5c7187':'#a5b8ce');
      card.style.setProperty('--accent',color);
      this.dataset.motion=this._config.animation === false || mode === 'paused' ? 'off':'on';
      const displayStatus=({weighing:'WEIGH',washing:'WASH',rinsing:'RINSE',spinning:'SPIN',steaming:'STEAM',drying:'DRY',cooling:'COOL',scheduled:'WAIT',completed:'DONE',paused:'PAUSE',off:'OFF',idle:'READY',unavailable:'OFFLINE',error:'ERROR',running:'RUN'}[mode] || 'READY');
      const faultValue=String(this._state('fault')?.state ?? '').trim();
      const faultIsReal=faultValue && !['no faults','no fault','normal','0','unknown','unavailable'].includes(NORM(faultValue));
      const statusLabel=mode === 'error' && faultIsReal ? `${t.error}: ${faultValue}` : (t[rawStatusLabelKey(rawStatus)] || t[mode] || t.unknown);
      this._text('display-status',displayStatus); this._text('status-label',statusLabel);
      this._els['status-pill'].dataset.mode=mode; this._els['status-pill'].dataset.online=String(mode !== 'unavailable');
      const programState=this._state('program'), programRaw=String(programState?.state ?? '').trim();
      const programValid=!BAD.has(NORM(programRaw));
      const tempRaw=String(this._state('temperature')?.state ?? '').trim(), spinRaw=String(this._state('spin_speed')?.state ?? '').trim();
      const spec=[tempRaw && !BAD.has(NORM(tempRaw)) ? `${tempRaw}°C` : '',spinRaw && !BAD.has(NORM(spinRaw)) ? `${spinRaw} rpm` : ''].filter(Boolean).join(' · ');
      this._text('program-label',programValid ? programRaw : ''); this._text('program-spec',spec);
      this._els['program-meta'].hidden=!programValid;
      const doorRaw=this._raw('door');
      const door=doorRaw === 'open' ? 'open' : /not be opened|unopenable|high water|locked/.test(doorRaw) ? 'locked' : doorRaw.includes('can be opened') ? 'closed' : 'unknown';
      card.dataset.door=door;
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
      const rawStatusValue=this._state('status')?.state;
      const extraStatus=['unknown','running'].includes(mode) && !BAD.has(rawStatus) ? rawStatusValue : '';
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
  if (!window.customCards.some(c=>c.type===TAG)) window.customCards.push({type:TAG,name:'Washer Card · Mijia style',description:'Mijia máy giặt/sấy: hiệu ứng theo từng chu trình, hơi nước, nước, vắt và điện tức thời.',preview:true});
})();
