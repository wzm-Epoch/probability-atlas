import { useEffect, useMemo, useRef, useState } from 'react'
import { bayes, normalCdf, normalDensity, sampleMeans, upperNormalQuantile } from './math.ts'

type Curve = { mean: number; sd: number; color: string; fill?: string; region?: [number, number]; dashed?: boolean }
type ChartProps = {
  label: string
  min: number
  max: number
  yMax: number
  curves: Curve[]
  bars?: { min: number; max: number; density: number }[]
  dark?: boolean
}

const blue = '#78a1ff'
const peach = '#fbb994'
const percent = (value: number) => (value * 100).toFixed(2) + '%'
const points = 150

function Plot({ label, min, max, yMax, curves, bars, dark }: ChartProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current
    const ctx = element?.getContext('2d')
    if (!element || !ctx) return
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (width < 50 || height < 50) return
      const scale = Math.min(window.devicePixelRatio || 1, 3)
      const pixelWidth = Math.round(width * scale)
      const pixelHeight = Math.round(height * scale)
      if (element.width !== pixelWidth) element.width = pixelWidth
      if (element.height !== pixelHeight) element.height = pixelHeight
      ctx.clearRect(0, 0, pixelWidth, pixelHeight)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      const left = dark ? 15 : 43
      const right = width - (dark ? 12 : 20)
      const top = 13
      const baseline = height - 29
      const tx = (x: number) => left + (x - min) / (max - min) * (right - left)
      const ty = (y: number) => baseline - y / yMax * (baseline - top)
      const grid = dark ? '#273954' : '#e1e7e8'
      const ink = dark ? '#8c9eb8' : '#576776'

      function line(x1: number, y1: number, x2: number, y2: number) {
        ctx!.beginPath()
        ctx!.moveTo(x1, y1)
        ctx!.lineTo(x2, y2)
        ctx!.stroke()
      }
      ctx.strokeStyle = grid
      ctx.textBaseline = 'middle'
      ctx.font = '11px monospace'
      for (let i = 0; i <= 4; i++) {
        const value = i * yMax / 4
        line(left, ty(value), right, ty(value))
        if (!dark) {
          ctx.textAlign = 'right'
          ctx.fillStyle = ink
          ctx.fillText(value.toFixed(2), left - 8, ty(value))
        }
      }
      const tickCount = width < 390 ? 4 : 8
      for (let i = 0; i <= tickCount; i++) {
        const value = min + (max - min) * i / tickCount
        line(tx(value), top, tx(value), baseline)
        ctx.textAlign = 'center'
        ctx.fillStyle = ink
        ctx.fillText(Number(value.toFixed(1)).toString(), tx(value), baseline + 15)
      }

      ctx.save()
      ctx.beginPath()
      ctx.rect(left, top, right - left, baseline - top)
      ctx.clip()

      if (bars) {
        ctx.fillStyle = '#a4c9f0'
        for (const bar of bars) {
          const y = ty(bar.density)
          ctx.fillRect(tx(bar.min) + 1, y, Math.max(0, tx(bar.max) - tx(bar.min) - 2), baseline - y)
        }
      }

      const trace = (curve: Curve, start: number, end: number) => {
        for (let i = 0; i <= points; i++) {
          const x = start + (end - start) * i / points
          ctx.lineTo(tx(x), ty(normalDensity(x, curve.mean, curve.sd)))
        }
      }
      for (const curve of curves) {
        if (!curve.fill) continue
        const start = Math.max(min, curve.region?.[0] ?? min)
        const end = Math.min(max, curve.region?.[1] ?? max)
        if (start >= end) continue
        const fill = ctx.createLinearGradient(0, top, 0, baseline)
        fill.addColorStop(0, curve.fill)
        fill.addColorStop(1, dark ? '#526f9c21' : '#81a6d22b')
        ctx.beginPath()
        ctx.moveTo(tx(start), baseline)
        trace(curve, start, end)
        ctx.lineTo(tx(end), baseline)
        ctx.closePath()
        ctx.fillStyle = fill
        ctx.fill()
      }

      if (dark) {
        const curve = curves.at(-1)
        if (curve) {
          ctx.strokeStyle = '#c9dbfd68'
          ctx.setLineDash([3, 5])
          line(tx(curve.mean), ty(normalDensity(curve.mean, curve.mean, curve.sd)), tx(curve.mean), baseline)
          ctx.setLineDash([])
        }
      }
      for (const curve of curves) {
        ctx.beginPath()
        ctx.moveTo(left, ty(normalDensity(min, curve.mean, curve.sd)))
        trace(curve, min, max)
        ctx.lineWidth = dark ? 2.2 : 2.5
        ctx.strokeStyle = curve.color
        ctx.setLineDash(curve.dashed ? [6, 7] : [])
        ctx.stroke()
      }
      ctx.restore()
    }
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    })
    observer.observe(element)
    draw()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [min, max, yMax, dark, bars, curves])
  return <canvas ref={canvas} className={dark ? 'plot plot-dark' : 'plot'} role="img" aria-label={label} />
}

export const labInfo = [
  { id: 'bayes', title: '贝叶斯更新', description: '改变先验与误报率，观察证据怎样更新概率。', chapterId: 'events', icon: 'events' },
  { id: 'normal', title: '正态曲线', description: '调节均值、标准差与区间，查看曲线下的面积。', chapterId: 'distributions', icon: 'normal' },
  { id: 'clt', title: '中心极限定理', description: '反复抽样，对比标准化样本均值与标准正态。', chapterId: 'limits', icon: 'limits' },
  { id: 'errors', title: '两类错误', description: '移动拒绝阈值，观察显著性水平与检验功效。', chapterId: 'testing', icon: 'testing' },
] as const

const heroCurves: Curve[] = [
  { mean: -1.2, sd: 1.38, color: '#74a4ef', dashed: true },
  { mean: 1.25, sd: 1.09, color: blue },
  { mean: 0.1, sd: 0.86, color: peach, fill: '#eda78d89', region: [-0.76, 0.96] },
]

export function HeroPlot() {
  return <div className="hero-plot">
    <div className="hero-plot-head"><span><i /> 分布观察</span><span>N(μ, σ²)</span></div>
    <Plot label="不同均值与标准差的三条正态密度曲线，中央曲线有一段阴影" min={-4} max={4} yMax={0.51} curves={heroCurves} dark />
    <div className="hero-plot-foot"><span><i /> 正态密度</span><span><i /> 区间概率</span></div>
  </div>
}

function Slider({ title, value, min, max, step, onChange, display }: {
  title: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; display?: string
}) {
  return <label className="slider"><span>{title}<span className="slider-value" aria-hidden="true">{display ?? value}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={(event) => onChange(event.currentTarget.valueAsNumber)} />
  </label>
}

function Metric({ label, value }: { label: string; value: string }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong></div>
}

function BayesLab() {
  const [prevalence, setPrevalence] = useState(1)
  const [sensitivity, setSensitivity] = useState(95)
  const [falseRate, setFalseRate] = useState(5)
  const result = bayes(prevalence / 100, sensitivity / 100, falseRate / 100)
  return <div className="lab-layout">
    <div className="lab-controls">
      <Slider title="先验概率 P(A)" value={prevalence} min={0} max={100} step={1} onChange={setPrevalence} display={prevalence + '%'} />
      <Slider title="真阳性率 P(+|A)" value={sensitivity} min={0} max={100} step={1} onChange={setSensitivity} display={sensitivity + '%'} />
      <Slider title="假阳性率 P(+|Aᶜ)" value={falseRate} min={0} max={100} step={1} onChange={setFalseRate} display={falseRate + '%'} />
    </div>
    <div className="lab-output">
      <div className="metrics"><Metric label="阳性总概率" value={percent(result.positive)} /><Metric label="阳性后的后验概率 P(A|+)" value={result.posterior === null ? '未定义' : percent(result.posterior)} /></div>
      {result.posterior === null ? <p>阳性总概率为 0，无法在这个条件下更新。</p> : <>
        <h3>阳性结果的构成</h3>
        <div className="bayes-strip" aria-hidden="true"><i style={{ width: percent(result.posterior) }} /><i /></div>
        <div className="legend"><span>真阳性占 {percent(result.posterior)}</span><span>假阳性占 {percent(1 - result.posterior)}</span></div>
      </>}
    </div>
  </div>
}

function NormalLab() {
  const [mean, setMean] = useState(0)
  const [sd, setSd] = useState(1)
  const [lower, setLower] = useState(-1)
  const [upper, setUpper] = useState(1)
  const probability = normalCdf((upper - mean) / sd) - normalCdf((lower - mean) / sd)
  return <div className="lab-layout">
    <div className="lab-controls">
      <Slider title="均值 μ" value={mean} min={-3} max={3} step={0.1} onChange={setMean} />
      <Slider title="标准差 σ" value={sd} min={0.3} max={2.5} step={0.1} onChange={setSd} />
      <Slider title="区间下界" value={lower} min={-5} max={upper} step={0.1} onChange={setLower} />
      <Slider title="区间上界" value={upper} min={lower} max={5} step={0.1} onChange={setUpper} />
    </div>
    <div className="lab-output"><Plot label={'均值 ' + mean + '、标准差 ' + sd + ' 的正态密度，阴影区间为 ' + lower + ' 到 ' + upper}
      min={-8} max={8} yMax={normalDensity(mean, mean, sd) * 1.12}
      curves={[{ mean, sd, color: '#3265b8', fill: '#8eb5f2c9', region: [lower, upper] }]} />
      <div className="metrics"><Metric label={'区间概率 P(' + lower + ' ≤ X ≤ ' + upper + ')'} value={percent(probability)} /></div>
    </div>
  </div>
}

const repetitions = 2400
function CltLab() {
  const [n, setN] = useState(8)
  const [seed, setSeed] = useState(24783)
  const samples = useMemo(() => sampleMeans(n, repetitions, seed), [n, seed])
  const min = -4
  const max = 4
  const width = 0.32
  const counts = Array.from({ length: 25 }, () => 0)
  for (const sample of samples) {
    const index = Math.floor((sample - min) / width)
    if (index >= 0 && index < counts.length) counts[index]++
  }
  const bars = counts.map((count, index) => ({ min: min + index * width, max: min + (index + 1) * width, density: count / (repetitions * width) }))
  return <div className="lab-layout">
    <div className="lab-controls">
      <Slider title="每次抽样的样本量 n" value={n} min={1} max={100} step={1} onChange={setN} />
      <button className="button outline" onClick={() => setSeed((previous) => (previous + 13007) >>> 0)}>重新抽样</button>
      <p>每次从速率为 1 的指数分布独立抽样，计算 √n(样本均值−1)。</p>
    </div>
    <div className="lab-output"><Plot label={'样本量 ' + n + ' 时标准化样本均值的直方图与标准正态密度曲线'}
      min={min} max={max} yMax={Math.max(0.45, ...bars.map(({ density }) => density * 1.08))}
      bars={bars} curves={[{ mean: 0, sd: 1, color: '#245a9f' }]} />
      <div className="legend"><span>{repetitions} 次抽样的密度直方图</span><span className="curve-key">标准正态密度</span></div>
      <p className="plot-note">图框外样本 {repetitions - counts.reduce((total, count) => total + count, 0)} 个。</p>
    </div>
  </div>
}

function ErrorLab() {
  const [alpha, setAlpha] = useState(5)
  const [effect, setEffect] = useState(2)
  const critical = upperNormalQuantile(alpha / 100)
  const beta = normalCdf(critical - effect)
  return <div className="lab-layout">
    <div className="lab-controls">
      <Slider title="显著性水平 α" value={alpha} min={1} max={20} step={1} onChange={setAlpha} display={alpha + '%'} />
      <Slider title="备择下的均值偏移（标准误单位）" value={effect} min={0.1} max={4} step={0.1} onChange={setEffect} />
      <p>已知总体方差的右侧 z 检验。统计量在原假设下服从 N(0,1)，在指定备择下服从 N(偏移,1)。</p>
    </div>
    <div className="lab-output"><Plot label={'右尾检验的零分布与备择分布，临界点 ' + critical.toFixed(3)}
      min={-4} max={8} yMax={0.46} curves={[
        { mean: 0, sd: 1, color: '#3265b8', fill: '#91b8f5', region: [critical, Infinity] },
        { mean: effect, sd: 1, color: '#a24b32', fill: '#e9a78c99', region: [-Infinity, critical] },
      ]} />
      <div className="legend"><span>蓝色阴影 α</span><span>暖色阴影 β</span></div>
      <div className="metrics"><Metric label="拒绝阈值" value={critical.toFixed(3)} /><Metric label="第二类错误 β" value={percent(beta)} /><Metric label="功效 1−β" value={percent(1 - beta)} /></div>
    </div>
  </div>
}

export function Lab({ id }: { id: string }) {
  switch (id) {
    case 'bayes': return <BayesLab />
    case 'normal': return <NormalLab />
    case 'clt': return <CltLab />
    case 'errors': return <ErrorLab />
    default: return null
  }
}
