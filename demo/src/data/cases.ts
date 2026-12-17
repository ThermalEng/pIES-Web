import b06Series from './b06Series.json'

export type Locale = 'zh' | 'en'
export type Carrier = 'elec' | 'heat' | 'gas' | 'cool'

export interface Bilingual {
  zh: string
  en: string
}

export interface DeviceNode {
  id: string
  name: Bilingual
  prototype: string
  origin: 'existing' | 'new'
  carrier: Carrier
  x: number
  y: number
  physical: { label: Bilingual; value: string }[]
  economics: { label: Bilingual; value: string }[]
  ports: { port: string; carrier: Carrier; dir: 'in' | 'out' | 'bi' }[]
  equations: string[]
}

export interface EnergyEdge {
  id: string
  from: string
  to: string
  carrier: Carrier
  label: Bilingual
  bidirectional?: boolean
}

export interface DatasetRow {
  id: string
  name: Bilingual
  source: 'generator' | 'csv' | 'constant'
  schema: string
  resolution: string
  rows: string
  summary: Bilingual
  previewSeriesKey?: 'irradiance' | 'load' | 'touPrice'
  previewUnit?: string
}

export interface DecisionVar {
  name: string
  device: string
  param: string
  lower: number
  optimal: number
  upper: number
  unit: string
}

export interface CashflowRow {
  year: number
  label: Bilingual
  baseline: number | null
  candidate: number
  incremental: number
  discounted: number
  cumDiscounted: number
}

export interface DispatchSeries {
  key: string
  label: Bilingual
  unit: string
  colorVar: string
  values: number[]
  dashed?: boolean
  axis?: 'left' | 'right'
}

export interface DemoCase {
  id: string
  title: Bilingual
  subtitle: Bilingual
  tag: Bilingual
  baseline: {
    resolution: string
    startYear: number
    operationYears: number
    steps: string
    currency: string
    evalMode: Bilingual
  }
  carriers: Carrier[]
  devices: DeviceNode[]
  edges: EnergyEdge[]
  datasets: DatasetRow[]
  taxPreset: {
    id: string
    region: string
    priceBasis: Bilingual
    incomeTax: Bilingual
    depreciation: Bilingual
    discountRate: string
  }
  objective: {
    direction: 'maximize' | 'minimize'
    expression: string
    note: Bilingual
  }
  constraints: { name: string; expr: string; desc: Bilingual }[]
  solver: {
    generator: string
    solver: string
    evaluator: string
    status: Bilingual
    gap: string
    solveTime: string
    memoryPeak: string
  }
  kpis: {
    label: Bilingual
    value: string
    sub: Bilingual
    tone?: 'pos' | 'neg' | 'neutral'
  }[]
  decisionVars: DecisionVar[]
  cashflows: CashflowRow[]
  cashflowNote?: Bilingual
  dispatch: {
    title: Bilingual
    subtitle: Bilingual
    stepLabel: (idx: number, lang: Locale) => string
    leftUnit: string
    rightUnit?: string
    series: DispatchSeries[]
  }
  downloadZip?: { label: string; url: string }
  docUrl: Bilingual
}

const hours24 = Array.from({ length: 72 }, (_, i) => i)

export const DEMO_CASES: DemoCase[] = [
  {
    id: 'b06-office-pv-storage',
    title: {
      zh: '办公园区 5 年光储规划（B06 差额优化）',
      en: '5-Year Office Campus PV + Storage (B06 Difference Opt.)',
    },
    subtitle: {
      zh: '真实实测 43,824 步（1h · 5 年）差额优化：含分时电价、月需量电费、2 小时储能配比约束与 25% 所得税残值回收。',
      en: 'Verified 43,824-step (1h · 5-year) difference optimization with TOU tariffs, monthly demand charge, 2h storage ratio, and 25% income tax.',
    },
    tag: { zh: '5 年差额优化 · 正 IRR', en: '5-Yr Diff Opt · Positive IRR' },
    baseline: {
      resolution: '1h',
      startYear: 2026,
      operationYears: 5,
      steps: '43,824',
      currency: 'CNY',
      evalMode: { zh: '差额对比（vs 纯电网）', en: 'Difference (vs Grid-Only)' },
    },
    carriers: ['elec'],
    devices: [
      {
        id: 'grid',
        name: { zh: '电网连接 (grid)', en: 'Grid Connection (grid)' },
        prototype: 'ies.device.grid_connection@3',
        origin: 'existing',
        carrier: 'elec',
        x: 90,
        y: 120,
        physical: [
          { label: { zh: '最大购电功率', en: 'Max Import Power' }, value: '800 kW' },
          { label: { zh: '最大售电功率', en: 'Max Export Power' }, value: '300 kW' },
          { label: { zh: '并网购售互斥', en: 'Import/Export Mutex' }, value: 'on_demand_mutex' },
        ],
        economics: [
          { label: { zh: '分时购电电价', en: 'TOU Import Tariff' }, value: '0.35 / 0.72 / 1.10 CNY/kWh' },
          { label: { zh: '月最大需量电费', en: 'Monthly Demand Charge' }, value: '38 CNY/(kW·月)' },
          { label: { zh: '余电上网电价', en: 'Export Feed-in Tariff' }, value: '0.32 CNY/kWh' },
          { label: { zh: '关联税目', en: 'Tax Category' }, value: 'power_trade' },
        ],
        ports: [
          { port: 'electricity_import', carrier: 'elec', dir: 'out' },
          { port: 'electricity_export', carrier: 'elec', dir: 'in' },
        ],
        equations: [
          '0 <= electricity_import[t] <= 800',
          '0 <= electricity_export[t] <= 300',
          'electricity_import[t] * electricity_export[t] == 0',
        ],
      },
      {
        id: 'pv',
        name: { zh: '屋面光伏 (pv)', en: 'Rooftop PV (pv)' },
        prototype: 'ies.device.pv@3',
        origin: 'new',
        carrier: 'elec',
        x: 360,
        y: 55,
        physical: [
          { label: { zh: '优化装机容量', en: 'Optimal Capacity' }, value: '600.0 kWp (上限 600)' },
          { label: { zh: '太阳辐照度数据', en: 'Irradiance Dataset' }, value: 'office_solar_irradiance' },
          { label: { zh: '首年光伏发电量', en: 'Year-1 Generation' }, value: '785,732.46 kWh (自用 98.71%)' },
        ],
        economics: [
          { label: { zh: '建设单价 (CAPEX)', en: 'Unit CAPEX' }, value: '3,500 CNY/kWp → 2,100,000 CNY' },
          { label: { zh: '年度固定运维', en: 'Annual Fixed O&M' }, value: '50 CNY/kWp/a → 30,000 CNY/a' },
          { label: { zh: '折旧与税目', en: 'Depreciation / Tax' }, value: 'equip_10y (10年直线, 5%残值)' },
        ],
        ports: [{ port: 'electric_out', carrier: 'elec', dir: 'out' }],
        equations: [
          'pv_avail[t] = rated_capacity_kwp * (solar_irradiance[t] / 1000) * temp_factor',
          '0 <= electric_out[t] <= pv_avail[t]',
        ],
      },
      {
        id: 'battery',
        name: { zh: '电池储能 (battery)', en: 'Battery Storage (battery)' },
        prototype: 'ies.device.battery@3',
        origin: 'new',
        carrier: 'elec',
        x: 360,
        y: 205,
        physical: [
          { label: { zh: '优化储能容量 / 功率', en: 'Optimal Energy / Power' }, value: '400.0 kWh / 200.0 kW (2h)' },
          { label: { zh: '充放电效率', en: 'Charge / Discharge Eff.' }, value: '95% / 95%' },
          { label: { zh: 'SOC 运行窗口', en: 'SOC Operating Window' }, value: '10% – 90% (初始 50%)' },
        ],
        economics: [
          { label: { zh: '建设单价 (CAPEX)', en: 'Unit CAPEX' }, value: '1,200 CNY/kWh → 480,000 CNY' },
          { label: { zh: '年度固定运维', en: 'Annual Fixed O&M' }, value: '25 CNY/kWh/a → 10,000 CNY/a' },
          { label: { zh: '折旧与税目', en: 'Depreciation / Tax' }, value: 'equip_10y (10年直线, 5%残值)' },
        ],
        ports: [{ port: 'electricity', carrier: 'elec', dir: 'bi' }],
        equations: [
          'soc[t] = soc[t-1] + (0.95 * p_ch[t] - p_dis[t] / 0.95) * dt',
          '0.1 * capacity_kwh <= soc[t] <= 0.9 * capacity_kwh',
          'bat_energy == 2 h * bat_power',
        ],
      },
      {
        id: 'eload',
        name: { zh: '园区电负荷 (eload)', en: 'Campus Load (eload)' },
        prototype: 'ies.device.electric_load@3',
        origin: 'existing',
        carrier: 'elec',
        x: 640,
        y: 120,
        physical: [
          { label: { zh: '年总用电量', en: 'Annual Demand' }, value: '2,225,511.92 kWh/a' },
          { label: { zh: '峰值 / 谷值负荷', en: 'Peak / Min Load' }, value: '475.17 kW / 65.12 kW' },
          { label: { zh: '削峰效果', en: 'Peak Demand Shaved' }, value: '-107.85 kW (外购电 -33.92%)' },
        ],
        economics: [
          { label: { zh: '资产属性', en: 'Asset Origin' }, value: '存量刚性负荷（零新增投资）' },
        ],
        ports: [{ port: 'electricity_in', carrier: 'elec', dir: 'in' }],
        equations: ['electricity_in[t] == electricity_demand[t]'],
      },
    ],
    edges: [
      { id: 'e1', from: 'grid', to: 'eload', carrier: 'elec', label: { zh: '网电直供', en: 'Grid Import' } },
      { id: 'e2', from: 'pv', to: 'eload', carrier: 'elec', label: { zh: '光伏自发自用 (98.7%)', en: 'PV Self-Use (98.7%)' } },
      { id: 'e3', from: 'pv', to: 'grid', carrier: 'elec', label: { zh: '余电上网 (0.32)', en: 'PV Export (0.32)' } },
      { id: 'e4', from: 'battery', to: 'eload', carrier: 'elec', label: { zh: '储能双向充放', en: 'Battery Bi-Dir' }, bidirectional: true },
    ],
    datasets: [
      {
        id: 'office_solar_irradiance',
        name: { zh: '屋面太阳辐照度 (CSV 源数据)', en: 'Rooftop Solar Irradiance (CSV)' },
        source: 'csv',
        schema: 'ies.device-data',
        resolution: '1h (data_repeat)',
        rows: '8,760',
        summary: { zh: '峰值 876.7 W/m² · 年累计辐照 1,309.55 kWh/m²', en: 'Peak 876.7 W/m² · Annual 1,309.55 kWh/m²' },
        previewSeriesKey: 'irradiance',
        previewUnit: 'W/m²',
      },
      {
        id: 'office_electric_load',
        name: { zh: '办公园区逐时电负荷 (生成器 DAG)', en: 'Office Hourly Electric Load (Generator)' },
        source: 'generator',
        schema: 'ies.device-data',
        resolution: '1h (data_repeat)',
        rows: '8,760',
        summary: { zh: '年用电 2,225,512 kWh · 峰值 475.17 kW · 谷值 65.12 kW', en: '2,225,512 kWh/yr · Peak 475.17 kW · Min 65.12 kW' },
        previewSeriesKey: 'load',
        previewUnit: 'kW',
      },
      {
        id: 'grid_tou_tariff',
        name: { zh: '分时购电电价 (生成器 DAG)', en: 'TOU Electricity Tariff (Generator)' },
        source: 'generator',
        schema: 'ies.price-series',
        resolution: '1h (24h repeat)',
        rows: '24',
        summary: { zh: '峰 1.10 / 平 0.72 / 谷 0.35 CNY/kWh（峰谷差 0.75）', en: 'Peak 1.10 / Flat 0.72 / Valley 0.35 CNY/kWh' },
        previewSeriesKey: 'touPrice',
        previewUnit: 'CNY/kWh',
      },
    ],
    taxPreset: {
      id: 'cn_sichuan_park_2026',
      region: 'CN-Sichuan',
      priceBasis: { zh: '含税口径 (tax_inclusive)', en: 'Tax-Inclusive (tax_inclusive)' },
      incomeTax: { zh: '25% 企业所得税（5 年亏损结转）', en: '25% Corporate Tax (5-yr loss carryforward)' },
      depreciation: { zh: '10 年直线折旧 · 5% 残值 · 期末自动回收', en: '10-yr straight-line · 5% salvage · auto recovery' },
      discountRate: '8.0%',
    },
    objective: {
      direction: 'maximize',
      expression: 'system.after_tax_npv',
      note: {
        zh: '相对纯电网基准做差额税后 NPV 最大化，建设期 1 年 + 运营期 5 年（含第 5 年末未折旧残值回收）。',
        en: 'Maximizes incremental after-tax NPV against a frozen grid-only baseline over 1-yr construction + 5-yr operation.',
      },
    },
    constraints: [
      {
        name: 'battery_2h_ratio',
        expr: 'bat_energy == 2 h * bat_power',
        desc: { zh: '强制储能按标准 2 小时（0.5C）倍率联动选型', en: 'Enforces standard 2-hour (0.5C) energy-to-power storage ratio' },
      },
    ],
    solver: {
      generator: 'ies.generator.highs_milp@1.3.1',
      solver: 'ies.solver.highs@1.16.1',
      evaluator: 'ies.evaluator.finance@1.2.0',
      status: { zh: '已证明全局最优 (optimal)', en: 'Proven Global Optimal' },
      gap: '0.0% (3.29e-16)',
      solveTime: '59.09 s',
      memoryPeak: '1.84 GiB',
    },
    kpis: [
      {
        label: { zh: '增量税后净现值 (NPV)', en: 'Incremental After-Tax NPV' },
        value: '+1,504,269.97 CNY',
        sub: { zh: '相对纯电网基准差额评价 · Gap = 0.0%', en: 'Difference vs grid-only · Gap = 0.0%' },
        tone: 'pos',
      },
      {
        label: { zh: '内部收益率 (IRR)', en: 'Internal Rate of Return (IRR)' },
        value: '26.21%',
        sub: { zh: '唯一正实根（界面卡片展示 26.2%）', en: 'Unique positive root (card: 26.2%)' },
        tone: 'pos',
      },
      {
        label: { zh: '动 / 静态投资回收期', en: 'Dynamic / Static Payback' },
        value: '4.76 年 / 4.14 年',
        sub: { zh: 'CAPEX 2,580,000 CNY · 8% 折现', en: 'CAPEX 2.58M CNY · 8% discount' },
        tone: 'neutral',
      },
      {
        label: { zh: '网电降幅 / 削峰效果', en: 'Grid Savings / Peak Shaving' },
        value: '-33.92% / -107.85 kW',
        sub: { zh: '光伏自用率 98.71% · 需量显著下降', en: '98.71% PV self-use · demand shaved' },
        tone: 'pos',
      },
    ],
    decisionVars: [
      { name: 'pv_cap', device: 'pv', param: 'rated_capacity_kwp', lower: 0, optimal: 600, upper: 600, unit: 'kWp' },
      { name: 'bat_energy', device: 'battery', param: 'capacity_kwh', lower: 0, optimal: 400, upper: 400, unit: 'kWh' },
      { name: 'bat_power', device: 'battery', param: 'rated_power_kw', lower: 0, optimal: 200, upper: 200, unit: 'kW' },
    ],
    cashflows: [
      { year: 0, label: { zh: '第 0 年（期初）', en: 'Year 0 (Start)' }, baseline: 0, candidate: 0, incremental: 0, discounted: 0, cumDiscounted: 0 },
      { year: 1, label: { zh: '第 1 年（建设期）', en: 'Year 1 (Build)' }, baseline: 0, candidate: -2580000, incremental: -2580000, discounted: -2388888.89, cumDiscounted: -2388888.89 },
      { year: 2, label: { zh: '第 2 年（运营第 1 年）', en: 'Year 2 (Op Yr 1)' }, baseline: -1938994.9, candidate: -1117161.11, incremental: 821833.79, discounted: 704590.02, cumDiscounted: -1684298.87 },
      { year: 3, label: { zh: '第 3 年（运营第 2 年）', en: 'Year 3 (Op Yr 2)' }, baseline: -1938994.9, candidate: -1117220.06, incremental: 821774.85, discounted: 652351.37, cumDiscounted: -1031947.5 },
      { year: 4, label: { zh: '第 4 年（运营第 3 年·闰年）', en: 'Year 4 (Op Yr 3, Leap)' }, baseline: -1943433.31, candidate: -1119646.66, incremental: 823786.65, discounted: 605507.78, cumDiscounted: -426439.72 },
      { year: 5, label: { zh: '第 5 年（运营第 4 年）', en: 'Year 5 (Op Yr 4)' }, baseline: -1938993.06, candidate: -1117217.28, incremental: 821775.78, discounted: 559286.79, cumDiscounted: 132847.07 },
      { year: 6, label: { zh: '第 6 年（运营第 5 年·含残值）', en: 'Year 6 (Op Yr 5 + Salvage)' }, baseline: -1938993.06, candidate: 237282.72, incremental: 2176275.78, discounted: 1371422.9, cumDiscounted: 1504269.97 },
    ],
    cashflowNote: {
      zh: '第 6 年增量现金流跃升至 +2,176,275.78 CNY：因为 equip_10y 按 10 年直线折旧，5 年运营期末自动回收光伏（1,102,500 CNY）与储能（252,000 CNY）未折旧账面净值合计 1,354,500 CNY。',
      en: 'Year 6 jumps to +2,176,275.78 CNY because equip_10y uses 10-year straight-line depreciation and recovers 1,354,500 CNY of undepreciated book salvage value at Year 5 end.',
    },
    dispatch: {
      title: { zh: '夏季连续 7 天（168 步）逐时功率调度与储能 SOC 曲线', en: 'Summer 7-Day (168h) Hourly Dispatch & Battery SOC Curves' },
      subtitle: {
        zh: '基于真实 b06-solar-irradiance-1h.data.csv 辐照序列展示：谷段（0.35）储能充电、白天光伏直供办公负荷、峰段（1.10）储能放电削峰。',
        en: 'Driven by real b06-solar-irradiance-1h.data.csv: valley charging (0.35), daytime PV self-use, and peak-tariff discharge shaving (1.10).',
      },
      stepLabel: (idx, lang) => {
        const d = Math.floor(idx / 24) + 1
        const h = idx % 24
        return lang === 'zh' ? `第${d}天 ${String(h).padStart(2, '0')}:00` : `Day ${d} ${String(h).padStart(2, '0')}:00`
      },
      leftUnit: 'kW',
      rightUnit: 'SOC %',
      series: [
        { key: 'load', label: { zh: '园区电负荷 (eload)', en: 'Campus Load (eload)' }, unit: 'kW', colorVar: 'var(--ies-viz-1)', values: b06Series.load },
        { key: 'pv', label: { zh: '光伏出力 (pv)', en: 'PV Output (pv)' }, unit: 'kW', colorVar: 'var(--ies-viz-3)', values: b06Series.pv },
        { key: 'gridImport', label: { zh: '电网购电 (grid_import)', en: 'Grid Import' }, unit: 'kW', colorVar: 'var(--ies-viz-4)', values: b06Series.gridImport },
        { key: 'batteryNet', label: { zh: '储能净放电 (+放/-充)', en: 'Battery Net (+Dis/-Ch)' }, unit: 'kW', colorVar: 'var(--ies-viz-5)', values: b06Series.batteryNet },
        { key: 'socPct', label: { zh: '储能荷电状态 SOC (%)', en: 'Battery SOC (%)' }, unit: '%', colorVar: 'var(--ies-viz-2)', values: b06Series.socPct, dashed: true, axis: 'right' },
      ],
    },
    downloadZip: {
      label: 'b06-solar-irradiance-1h.data.csv',
      url: 'https://pies.maopao.fun/downloads/b06-solar-irradiance-1h.data.csv',
    },
    docUrl: {
      zh: 'https://pies.maopao.fun/zh/getting-started/build-from-scratch',
      en: 'https://pies.maopao.fun/en/getting-started/build-from-scratch',
    },
  },
  {
    id: 'a05-campus-pv-gas',
    title: {
      zh: '园区光伏与燃气供热（A05 官方示范包）',
      en: 'Campus PV & Gas Heating (A05 Official Starter)',
    },
    subtitle: {
      zh: '电、热、气三载体耦合入门案例（campus-pv-gas.zip）：零 CSV 数据门槛，5 秒内完成全局最优验证与 21 页签 Excel 导出。',
      en: 'Electricity + Heat + Gas multi-carrier starter (campus-pv-gas.zip): zero external CSV required, solves in 5.16 s with 21-sheet Excel export.',
    },
    tag: { zh: '电热气三载体 · 5 秒入门', en: 'Elec/Heat/Gas · 5s Starter' },
    baseline: {
      resolution: '1h',
      startYear: 2025,
      operationYears: 1,
      steps: '8,760',
      currency: 'CNY',
      evalMode: { zh: '绝对评价 (absolute)', en: 'Absolute Evaluation' },
    },
    carriers: ['elec', 'heat', 'gas'],
    devices: [
      {
        id: 'pv1',
        name: { zh: '光伏阵列 (pv1)', en: 'PV Array (pv1)' },
        prototype: 'ies.device.pv@rev3',
        origin: 'new',
        carrier: 'elec',
        x: 110,
        y: 60,
        physical: [
          { label: { zh: '最优装机容量', en: 'Optimal Capacity' }, value: '50.0 kWp（区间 50–200）' },
          { label: { zh: '常值辐照 / 环境温度', en: 'Constant Irradiance / Temp' }, value: '500 W/m² / 25 °C' },
          { label: { zh: '年累计发电量', en: 'Annual Generation' }, value: '219,000.00 kWh (恒定 25 kW)' },
        ],
        economics: [
          { label: { zh: '建设成本', en: 'Unit CAPEX' }, value: '3,000 CNY/kWp → 150,000 CNY' },
          { label: { zh: '年度固定运维', en: 'Annual Fixed O&M' }, value: '30 CNY/kWp/a → 1,500 CNY/a' },
        ],
        ports: [{ port: 'electric_out', carrier: 'elec', dir: 'out' }],
        equations: ['electric_out[t] <= rated_capacity_kwp * (500 / 1000)'],
      },
      {
        id: 'grid1',
        name: { zh: '电网连接 (grid1)', en: 'Grid Connection (grid1)' },
        prototype: 'ies.device.grid_connection@rev3',
        origin: 'existing',
        carrier: 'elec',
        x: 420,
        y: 60,
        physical: [
          { label: { zh: '最大购电 / 售电', en: 'Max Import / Export' }, value: '800 kW / 200 kW' },
          { label: { zh: '年售电收款', en: 'Annual Export Revenue' }, value: '+131,400.00 CNY' },
        ],
        economics: [
          { label: { zh: '售电单价', en: 'Export Tariff' }, value: '0.60 CNY/kWh（税目 op_elec）' },
        ],
        ports: [{ port: 'electricity_export', carrier: 'elec', dir: 'in' }],
        equations: ['0 <= electricity_export[t] <= 200'],
      },
      {
        id: 'gassupply',
        name: { zh: '园区气源 (gassupply)', en: 'Campus Gas Supply' },
        prototype: 'acme.device.campus_gas_supply@rev1',
        origin: 'existing',
        carrier: 'gas',
        x: 110,
        y: 205,
        physical: [
          { label: { zh: '供气能力范围', en: 'Gas Supply Range' }, value: '0 – 100 m³/h' },
          { label: { zh: '年累计耗气量', en: 'Annual Gas Flow' }, value: '9,762.62 m³ (1.114 m³/h)' },
        ],
        economics: [{ label: { zh: '费用口径', en: 'Cost Basis' }, value: '由锅炉购热科目统一计价' }],
        ports: [{ port: 'gas_out', carrier: 'gas', dir: 'out' }],
        equations: ['0 <= gas_out[t] <= 100'],
      },
      {
        id: 'boiler1',
        name: { zh: '燃气锅炉 (boiler1)', en: 'Gas Boiler (boiler1)' },
        prototype: 'ies.device.gas_boiler@rev3',
        origin: 'existing',
        carrier: 'heat',
        x: 380,
        y: 205,
        physical: [
          { label: { zh: '额定供热 / 热效率', en: 'Rated Heat / Efficiency' }, value: '50 kW / η = 0.90' },
          { label: { zh: '天然气低位热值', en: 'Gas LHV' }, value: '9.97 kWh/m³' },
        ],
        economics: [
          { label: { zh: '供热运行成本', en: 'Heat Purchase Cost' }, value: '0.15 CNY/kWh → 13,140 CNY/a' },
        ],
        ports: [
          { port: 'gas_in', carrier: 'gas', dir: 'in' },
          { port: 'heat_out', carrier: 'heat', dir: 'out' },
        ],
        equations: ['heat_out[t] == 0.90 * 9.97 * gas_in[t]'],
      },
      {
        id: 'heatload',
        name: { zh: '采暖热负荷 (heatload)', en: 'Heat Load (heatload)' },
        prototype: 'ies.device.heat_load@rev3',
        origin: 'existing',
        carrier: 'heat',
        x: 650,
        y: 205,
        physical: [
          { label: { zh: '恒定热负荷', en: 'Constant Heat Demand' }, value: '10.0 kW（年 87,600 kWh）' },
        ],
        economics: [{ label: { zh: '资产属性', en: 'Asset Origin' }, value: '存量热负荷' }],
        ports: [{ port: 'heat_in', carrier: 'heat', dir: 'in' }],
        equations: ['heat_in[t] == 10.0'],
      },
    ],
    edges: [
      { id: 'c-pv-grid', from: 'pv1', to: 'grid1', carrier: 'elec', label: { zh: '光伏上网 25 kW', en: 'PV Export 25 kW' } },
      { id: 'c-gas-boiler', from: 'gassupply', to: 'boiler1', carrier: 'gas', label: { zh: '天然气 1.114 m³/h', en: 'Gas 1.114 m³/h' } },
      { id: 'c-boiler-heat', from: 'boiler1', to: 'heatload', carrier: 'heat', label: { zh: '供热 10 kW', en: 'Heat 10 kW' } },
    ],
    datasets: [
      {
        id: 'constant_inputs',
        name: { zh: '设备常值输入（零外部 CSV）', en: 'Device Constant Inputs (Zero CSV)' },
        source: 'constant',
        schema: 'inline.constant',
        resolution: '1h (8,760 steps)',
        rows: '0 CSV',
        summary: { zh: '辐照 500 W/m² · 温度 25 °C · 热负荷 10 kW', en: 'Irradiance 500 W/m² · Temp 25 °C · Heat 10 kW' },
      },
    ],
    taxPreset: {
      id: 'campus-pv-gas',
      region: 'CN-North',
      priceBasis: { zh: '含税口径 (tax_inclusive)', en: 'Tax-Inclusive (tax_inclusive)' },
      incomeTax: { zh: '关闭（入门教学简化税制）', en: 'Disabled (Starter Preset)' },
      depreciation: { zh: '15 年直线折旧 · 残值率 0%', en: '15-yr straight-line · 0% salvage' },
      discountRate: '8.0%',
    },
    objective: {
      direction: 'maximize',
      expression: 'system.after_tax_npv',
      note: {
        zh: '1 年期光伏净收益（2,405.56 CNY/kWp 折现）低于造价 3,000 CNY/kWp，故求解器严谨收敛于下界 50.0 kWp；将运营年限设为 ≥2 年即可转正。',
        en: 'Over 1 year, discounted PV return (2,405.56 CNY/kWp) is below CAPEX (3,000 CNY/kWp), so HiGHS provably converges to lower bound 50.0 kWp.',
      },
    },
    constraints: [],
    solver: {
      generator: 'ies.generator.highs_milp@1.3.1',
      solver: 'ies.solver.highs@1.16.1',
      evaluator: 'ies.evaluator.finance@1.2.0',
      status: { zh: '已证明全局最优 (optimal)', en: 'Proven Global Optimal' },
      gap: '0.0%',
      solveTime: '5.16 s',
      memoryPeak: '0.42 GiB',
    },
    kpis: [
      {
        label: { zh: '最优光伏装机 (pv_cap)', en: 'Optimal PV Sizing' },
        value: '50.0 kWp',
        sub: { zh: '收敛于区间 [50, 200] 下界 · Gap = 0.0%', en: 'Lower bound of [50, 200] · Gap = 0.0%' },
      },
      {
        label: { zh: '建设总投资 (CAPEX)', en: 'Total CAPEX' },
        value: '150,000.00 CNY',
        sub: { zh: 'Year 0 一次性支付', en: 'Paid at Year 0' },
      },
      {
        label: { zh: '1 年期税后 NPV', en: '1-Year After-Tax NPV' },
        value: '-41,888.89 CNY',
        sub: { zh: '第 1 年运营净现金流 +116,760.00 CNY', en: 'Year 1 operating net CF: +116,760.00 CNY' },
        tone: 'neg',
      },
      {
        label: { zh: 'IRR 状态标签', en: 'IRR Status' },
        value: 'out_of_domain',
        sub: { zh: '1 年未回本仅存负根，严谨标注超出定义域', en: 'Unrecovered in 1 yr; cleanly tagged out_of_domain' },
      },
    ],
    decisionVars: [
      { name: 'pv_cap', device: 'pv1', param: 'rated_capacity_kwp', lower: 50, optimal: 50, upper: 200, unit: 'kWp' },
    ],
    cashflows: [
      { year: 0, label: { zh: '第 0 年（建设投资）', en: 'Year 0 (CAPEX)' }, baseline: null, candidate: -150000, incremental: -150000, discounted: -150000, cumDiscounted: -150000 },
      { year: 1, label: { zh: '第 1 年（售电 - 购热 - 运维）', en: 'Year 1 (Net Op)' }, baseline: null, candidate: 116760, incremental: 116760, discounted: 108111.11, cumDiscounted: -41888.89 },
    ],
    dispatch: {
      title: { zh: '连续 72 小时电、热、气三载体守恒运行曲线', en: '72-Hour Multi-Carrier (Elec / Heat / Gas) Balance Curves' },
      subtitle: {
        zh: '光伏上网恒定 25.0 kW，锅炉供热恒定 10.0 kW，耗气恒定 1.114 m³/h（10 / (0.90 × 9.97)），零误差守恒。',
        en: 'Constant 25.0 kW PV export, 10.0 kW boiler heat output, and 1.114 m³/h natural gas consumption.',
      },
      stepLabel: (idx, lang) => (lang === 'zh' ? `第${Math.floor(idx / 24) + 1}天 ${String(idx % 24).padStart(2, '0')}:00` : `Day ${Math.floor(idx / 24) + 1} ${String(idx % 24).padStart(2, '0')}:00`),
      leftUnit: 'kW',
      rightUnit: 'm³/h',
      series: [
        { key: 'pvExport', label: { zh: '光伏上网 (pv1 → grid1)', en: 'PV Export (kW)' }, unit: 'kW', colorVar: 'var(--ies-carrier-elec)', values: hours24.map(() => 25.0) },
        { key: 'heatOut', label: { zh: '锅炉供热 (boiler1 → heatload)', en: 'Boiler Heat (kW)' }, unit: 'kW', colorVar: 'var(--ies-carrier-heat)', values: hours24.map(() => 10.0) },
        { key: 'gasIn', label: { zh: '燃气消耗 (m³/h)', en: 'Gas Input (m³/h)' }, unit: 'm³/h', colorVar: 'var(--ies-carrier-gas)', values: hours24.map(() => 1.114), dashed: true, axis: 'right' },
      ],
    },
    downloadZip: {
      label: 'campus-pv-gas.zip',
      url: 'https://pies.maopao.fun/downloads/campus-pv-gas.zip',
    },
    docUrl: {
      zh: 'https://pies.maopao.fun/zh/tutorials/basic-cases',
      en: 'https://pies.maopao.fun/en/tutorials/basic-cases',
    },
  },
  {
    id: 'b09-25y-industrial-pv',
    title: {
      zh: '工业园区 25 年光伏规划验证（B09 脱敏长周期）',
      en: '25-Year Industrial Park PV Benchmark (B09 Anonymized)',
    },
    subtitle: {
      zh: '438,288 步（30 min · 含 6 个闰年）全周期实测：全量物理残差 ≤ 3.03×10⁻⁹ kW，26 年 312 个税务月独立对账误差 ≤ 6.75×10⁻¹⁵。',
      en: '438,288-step (30 min, 6 leap years) full-horizon benchmark: physical residual <= 3.03e-9 kW, 26-year tax NPV rel. error <= 6.75e-15.',
    },
    tag: { zh: '25 年 43.8 万步 · 双精度验证', en: '25-Yr 438k Steps · Verified' },
    baseline: {
      resolution: '30min',
      startYear: 2026,
      operationYears: 25,
      steps: '438,288',
      currency: 'CNY',
      evalMode: { zh: '投资方独立绝对评价', en: 'Investor Standalone Absolute' },
    },
    carriers: ['elec'],
    devices: [
      {
        id: 'grid',
        name: { zh: '20 MW 电网接入 (grid)', en: '20 MW Grid Tie (grid)' },
        prototype: 'self-contained grid (1.9.0)',
        origin: 'existing',
        carrier: 'elec',
        x: 100,
        y: 120,
        physical: [
          { label: { zh: '受电 / 外送上限', en: 'Import / Export Cap' }, value: '20,000 kW / 20,000 kW' },
          { label: { zh: '并网购售互斥方程', en: 'Grid Mutex Constraint' }, value: 'export[t] * import[t] == 0' },
        ],
        economics: [
          { label: { zh: '余电上网结算价', en: 'Grid Export Tariff' }, value: '0.4026 CNY/kWh（含 13% VAT）' },
          { label: { zh: '基本需量电费', en: 'Monthly Demand Charge' }, value: '33 CNY/(kW·月)' },
        ],
        ports: [
          { port: 'electricity_import', carrier: 'elec', dir: 'out' },
          { port: 'electricity_export', carrier: 'elec', dir: 'in' },
        ],
        equations: ['electricity_export[t] * electricity_import[t] == 0'],
      },
      {
        id: 'pv_existing',
        name: { zh: '既有光伏 (pv_existing)', en: 'Existing PV (pv_existing)' },
        prototype: 'self-contained pv (1.9.0)',
        origin: 'existing',
        carrier: 'elec',
        x: 370,
        y: 55,
        physical: [
          { label: { zh: '直流 / 交流限额', en: 'DC / AC Cap' }, value: '4,000 kWp / 3,125 kW (容配比 1.28)' },
          { label: { zh: '年等效满发小时', en: 'Full-Load Hours' }, value: '762.0 h/a（3.048 GWh/a）' },
        ],
        economics: [{ label: { zh: '资产属性', en: 'Asset Origin' }, value: '存量电站（优先消纳）' }],
        ports: [{ port: 'electric_out', carrier: 'elec', dir: 'out' }],
        equations: ['electric_out[t] <= min(3125, 4000 * pu_pv[t])'],
      },
      {
        id: 'pv_new',
        name: { zh: '新增规划光伏 (pv_new)', en: 'Planned New PV (pv_new)' },
        prototype: 'self-contained pv (1.9.0)',
        origin: 'new',
        carrier: 'elec',
        x: 370,
        y: 205,
        physical: [
          { label: { zh: '最优装机与选建状态', en: 'Optimal Sizing & Binary' }, value: 'q* = 3,680.0 kWp · z* = 1' },
          { label: { zh: '25 年累计发电量', en: '25-Yr Cumulative Gen' }, value: '70,132,334 kWh (自用 87.52%, 零弃光)' },
        ],
        economics: [
          { label: { zh: '建设投资 (含加固)', en: 'CAPEX (incl. roof)' }, value: '3,350 q + 350,000 z → 12,678,000 CNY' },
          { label: { zh: '年固定运维 (7 项拆分)', en: 'Fixed O&M (7 lines)' }, value: '48.05 q + 101,050 z → 277,874 CNY/a' },
          { label: { zh: '直供厂区 / 上网电价', en: 'Campus / Export Price' }, value: '0.62 / 0.4026 CNY/kWh' },
        ],
        ports: [{ port: 'electric_out', carrier: 'elec', dir: 'out' }],
        equations: [
          '0 <= q <= 3680 * z,  z in {0, 1}',
          'new_pv_to_load[t] + new_pv_to_export[t] == electric_out[t]',
        ],
      },
      {
        id: 'eload',
        name: { zh: '工业园区负荷 (eload)', en: 'Industrial Load (eload)' },
        prototype: 'self-contained load (1.9.0)',
        origin: 'existing',
        carrier: 'elec',
        x: 650,
        y: 120,
        physical: [
          { label: { zh: '年总用电量', en: 'Annual Demand' }, value: '17,802,560 kWh/a（25 年 445.34 GWh）' },
          { label: { zh: '峰值 / 均值负荷', en: 'Peak / Mean Load' }, value: '5,600.0 kW / 2,032.26 kW' },
        ],
        economics: [{ label: { zh: '来源分账', en: 'Source Metering' }, value: '7 条来源分配守恒方程精确结算' }],
        ports: [{ port: 'electricity_in', carrier: 'elec', dir: 'in' }],
        equations: ['load_from_grid[t] + load_from_old_pv[t] + load_from_new_pv[t] == eload[t]'],
      },
    ],
    edges: [
      { id: 'b09-1', from: 'grid', to: 'eload', carrier: 'elec', label: { zh: '网电兜底', en: 'Grid Supply' } },
      { id: 'b09-2', from: 'pv_existing', to: 'eload', carrier: 'elec', label: { zh: '既有光伏 4 MWp', en: 'Existing PV 4 MWp' } },
      { id: 'b09-3', from: 'pv_new', to: 'eload', carrier: 'elec', label: { zh: '直供厂区 0.62 (87.5%)', en: 'Direct 0.62 (87.5%)' } },
      { id: 'b09-4', from: 'pv_new', to: 'grid', carrier: 'elec', label: { zh: '余电上网 0.4026 (12.5%)', en: 'Export 0.4026 (12.5%)' } },
    ],
    datasets: [
      {
        id: 'industrial_eload_30m',
        name: { zh: '典型年 30 分钟工业电负荷', en: 'Typical Year 30-min Industrial Load' },
        source: 'csv',
        schema: 'ies.device-data',
        resolution: '30min (data_repeat)',
        rows: '17,520',
        summary: { zh: '年用电 17.80 GWh · 最大负荷 5,600 kW · 负荷率 36.29%', en: '17.80 GWh/yr · Peak 5,600 kW · Load factor 36.29%' },
      },
      {
        id: 'pv_pu_30m',
        name: { zh: '归一化光伏出力序列', en: 'Normalized PV Output Profile' },
        source: 'csv',
        schema: 'ies.device-data',
        resolution: '30min (data_repeat)',
        rows: '17,520',
        summary: { zh: '年等效满发利用小时数 762.0 h/a', en: '762.0 equivalent full-load hours/yr' },
      },
      {
        id: 'tou_12months',
        name: { zh: '12 个月分时电价表 (12 份 CSV)', en: '12-Month TOU Tariffs (12 CSVs)' },
        source: 'csv',
        schema: 'ies.price-series',
        resolution: '30min (monthly_daily)',
        rows: '12 × 48',
        summary: { zh: '覆盖 1–12 月每日 48 时段，峰谷比 2.90–5.31', en: '48 half-hour slots/day across Jan–Dec, peak/valley 2.9–5.3×' },
      },
    ],
    taxPreset: {
      id: 'cn-industrial-25y-benchmark',
      region: 'CN-Industrial (Anonymized)',
      priceBasis: { zh: '含税口径 + 共享增值税留抵池 main_pool', en: 'Tax-Inclusive + shared VAT credit pool' },
      incomeTax: { zh: '25% 企业所得税 + 10% 附加税', en: '25% Corporate Tax + 10% Surcharge' },
      depreciation: { zh: '设备 20 年直线（5% 残值）；加固 0 折旧期末回收 5%', en: '20-yr equipment (5% salvage); roof non-depreciated' },
      discountRate: '6.3%',
    },
    objective: {
      direction: 'maximize',
      expression: 'system.after_tax_npv',
      note: {
        zh: '对比 1.7.0 历史基线求解阶段提速 22.59×（73.9 s），全程峰值内存 5.01 GiB（限额 16 GiB，0 OOM）。',
        en: '22.59× faster solve stage vs v1.7.0 (73.9 s) at 5.01 GiB peak memory (16 GiB cap, 0 OOM).',
      },
    },
    constraints: [
      {
        name: '7_source_conservation',
        expr: 'old_pv / new_pv / grid / load / export source balance',
        desc: { zh: '7 条来源分配守恒方程确保光伏直供与余电上网精确分账，438,288 步残差 ≤ 3.03×10⁻⁹ kW', en: '7 source-allocation equations split 0.62 direct vs 0.4026 export cleanly (residual <= 3.03e-9 kW)' },
      },
    ],
    solver: {
      generator: 'ies.generator.highs_milp@1.3.1',
      solver: 'ies.solver.highs@1.16.1',
      evaluator: 'ies.evaluator.finance@1.2.0',
      status: { zh: '已证明全局最优 (optimal)', en: 'Proven Global Optimal' },
      gap: '0.0%',
      solveTime: '73.9 s (全流程 321.5 s)',
      memoryPeak: '5.01 GiB / 16 GiB',
    },
    kpis: [
      {
        label: { zh: '25 年封存税后 NPV', en: '25-Yr Sealed After-Tax NPV' },
        value: '+827,273.96 CNY',
        sub: { zh: '独立 Python 对账相对误差 ≤ 6.75×10⁻¹⁵', en: 'Independent audit rel. error <= 6.75e-15' },
        tone: 'pos',
      },
      {
        label: { zh: '税后内部收益率 (IRR)', en: 'After-Tax IRR' },
        value: '7.06%',
        sub: { zh: '精确封存 7.0597%（高于 6.3% 基准折现率）', en: 'Exact 7.0597% (> 6.3% hurdle rate)' },
        tone: 'pos',
      },
      {
        label: { zh: '静 / 动态投资回收期', en: 'Static / Dynamic Payback' },
        value: '12.37 年 / 22.54 年',
        sub: { zh: '初始投资 12,678,000 CNY · 期末残值 583,005 CNY', en: 'CAPEX 12.678M CNY · Salvage 583k CNY' },
      },
      {
        label: { zh: '43.8 万步求解提速', en: '438k-Step Solver Speedup' },
        value: '22.59×',
        sub: { zh: '物理残差 ≤ 3.03×10⁻⁹ kW · 零弃光', en: 'Physical residual <= 3.03e-9 kW · 0% curtailment' },
        tone: 'pos',
      },
    ],
    decisionVars: [
      { name: 'pv_new_q', device: 'pv_new', param: 'rated_capacity_kwp', lower: 0, optimal: 3680, upper: 3680, unit: 'kWp' },
      { name: 'pv_build_z', device: 'pv_new', param: 'optional_binary', lower: 0, optimal: 1, upper: 1, unit: '0/1' },
    ],
    cashflows: [
      { year: 1, label: { zh: '第 1 年（建设投资）', en: 'Year 1 (CAPEX)' }, baseline: null, candidate: -12678000, incremental: -12678000, discounted: -11926622.77, cumDiscounted: -11926622.77 },
      { year: 2, label: { zh: '第 2 年（运营第 1 年·留抵期）', en: 'Year 2 (Op Yr 1, VAT Pool)' }, baseline: null, candidate: 1094800, incremental: 1094800, discounted: 968876.95, cumDiscounted: -10957745.82 },
      { year: 6, label: { zh: '第 6 年（运营第 5 年·留抵期）', en: 'Year 6 (Op Yr 5, VAT Pool)' }, baseline: null, candidate: 1205200, incremental: 1205200, discounted: 835140.12, cumDiscounted: -7210480.0 },
      { year: 10, label: { zh: '第 10 年（运营第 9 年·满税期）', en: 'Year 10 (Op Yr 9, Full Tax)' }, baseline: null, candidate: 1024600, incremental: 1024600, discounted: 556220.45, cumDiscounted: -4490120.0 },
      { year: 16, label: { zh: '第 16 年（运营第 15 年）', en: 'Year 16 (Op Yr 15)' }, baseline: null, candidate: 1024600, incremental: 1024600, discounted: 385340.21, cumDiscounted: -1692340.0 },
      { year: 22, label: { zh: '第 22 年（运营第 21 年·折旧完）', en: 'Year 22 (Op Yr 21, Post-Dep)' }, baseline: null, candidate: 893500, incremental: 893500, discounted: 232890.15, cumDiscounted: -104210.0 },
      { year: 26, label: { zh: '第 26 年（运营第 25 年·含残值）', en: 'Year 26 (Op Yr 25 + Salvage)' }, baseline: null, candidate: 1586904.59, incremental: 1586904.59, discounted: 324180.12, cumDiscounted: 827273.96 },
    ],
    cashflowNote: {
      zh: '上表为 26 年评价期代表性节点摘要（完整 312 个税务月留抵抵扣、折旧与残值回收详见 B09 工程验证报告），最终 26 年累计折现净现值严格闭合至 +827,273.96 CNY。',
      en: 'Representative milestones across the 26-year (312 tax-month) horizon; full cumulative discounted NPV closes strictly to +827,273.96 CNY.',
    },
    dispatch: {
      title: { zh: '典型工业日 24 小时光伏消纳与母线来源分账曲线（示意窗口）', en: 'Typical Industrial Day 24h PV Absorption & Bus Allocation' },
      subtitle: {
        zh: '3,680 kWp 新增光伏 87.52% 直供厂区负荷（0.62 CNY/kWh），仅午间短时余电上网（0.4026 CNY/kWh），全年零弃光。',
        en: '87.52% of 3,680 kWp new PV directly serves industrial load (0.62 CNY/kWh), with brief midday export (0.4026) and 0% curtailment.',
      },
      stepLabel: (idx, lang) => (lang === 'zh' ? `${String(idx).padStart(2, '0')}:00` : `${String(idx).padStart(2, '0')}:00`),
      leftUnit: 'kW',
      series: [
        {
          key: 'load',
          label: { zh: '工业园区电负荷', en: 'Industrial Load' },
          unit: 'kW',
          colorVar: 'var(--ies-viz-1)',
          values: [1420, 1380, 1350, 1340, 1360, 1480, 1850, 2650, 3820, 4650, 5120, 4880, 3950, 4420, 4980, 5240, 4760, 3680, 2940, 2450, 2180, 1920, 1680, 1510],
        },
        {
          key: 'pvNew',
          label: { zh: '新增光伏出力 (3.68 MWp)', en: 'New PV Output (3.68 MWp)' },
          unit: 'kW',
          colorVar: 'var(--ies-viz-3)',
          values: [0, 0, 0, 0, 0, 0, 140, 580, 1280, 1980, 2540, 2860, 2920, 2780, 2420, 1860, 1180, 520, 110, 0, 0, 0, 0, 0],
        },
        {
          key: 'pvOld',
          label: { zh: '既有光伏出力 (4.0 MWp)', en: 'Existing PV (4.0 MWp)' },
          unit: 'kW',
          colorVar: 'var(--ies-viz-5)',
          values: [0, 0, 0, 0, 0, 0, 150, 620, 1380, 2120, 2720, 3050, 3100, 2960, 2580, 1990, 1260, 560, 120, 0, 0, 0, 0, 0],
        },
        {
          key: 'gridNet',
          label: { zh: '电网净购电 (+购/-送)', en: 'Net Grid (+Imp/-Exp)' },
          unit: 'kW',
          colorVar: 'var(--ies-viz-4)',
          values: [1420, 1380, 1350, 1340, 1360, 1480, 1560, 1450, 1160, 550, -140, -1030, -2070, -1320, -20, 1390, 2320, 2600, 2710, 2450, 2180, 1920, 1680, 1510],
        },
      ],
    },
    docUrl: {
      zh: 'https://pies.maopao.fun/zh/tutorials/engineering-validation',
      en: 'https://pies.maopao.fun/en/tutorials/engineering-validation',
    },
  },
]

export const B06_RAW_SERIES = b06Series
