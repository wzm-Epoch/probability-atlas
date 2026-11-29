import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import './learning-path.css'

type PathView = 'path' | 'list'
const viewStorageKey = 'probability-atlas:course-view:v1'

function readView(): PathView {
  try {
    return window.localStorage.getItem(viewStorageKey) === 'path' ? 'path' : 'list'
  } catch {
    return 'list'
  }
}

export type PathStop = {
  id: string
  href: string
  title: string
  label: string
  completed: number
  total: number
  challenge?: boolean
}

export function PathViews({ label, stops, layout, nextId, children }: {
  label: string; stops: PathStop[]; layout: 'course' | 'chapter'; nextId?: string; children: ReactNode
}) {
  const [view, setView] = useState(readView)

  function selectView(next: PathView) {
    setView(next)
    try {
      window.localStorage.setItem(viewStorageKey, next)
    } catch { /* The toggle still works when the browser disables storage. */ }
  }

  return <div className="path-views">
    <div className="path-toolbar">
      {view === 'path' && <p>进度按原创练习统计</p>}
      <div className="path-switch" role="group" aria-label={label + '显示方式'}>
        <button type="button" aria-pressed={view === 'list'} onClick={() => selectView('list')}>列表</button>
        <button type="button" aria-pressed={view === 'path'} onClick={() => selectView('path')}>路线</button>
      </div>
    </div>
    {view === 'path' ? <LearningPath label={label} stops={stops} layout={layout} nextId={nextId} /> : children}
  </div>
}

function LearningPath({ label, stops, layout, nextId }: {
  label: string; stops: PathStop[]; layout: 'course' | 'chapter'; nextId?: string
}) {
  const board = useRef<HTMLDivElement>(null)
  const trail = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = trail.current
    const container = board.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !container || !ctx) return
    const markers = Array.from(container.querySelectorAll('.path-marker'))

    const draw = () => {
      const surface = canvas.getBoundingClientRect()
      const scale = Math.min(window.devicePixelRatio || 1, 3)
      const width = Math.round(surface.width * scale)
      const height = Math.round(surface.height * scale)
      if (width === 0 || height === 0) return
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.clearRect(0, 0, surface.width, surface.height)

      const points = markers.map((marker) => {
        const rect = marker.getBoundingClientRect()
        return { x: rect.left + rect.width / 2 - surface.left, y: rect.top + rect.height / 2 - surface.top }
      })
      if (points.length < 2) return
      const vertical = Math.abs(points[0].x - points[1].x) < 2
      const route = new Path2D()
      const arrows: { x: number; y: number; angle: number }[] = []
      route.moveTo(points[0].x, points[0].y)
      for (let i = 1; i < points.length; i++) {
        const from = points[i - 1]
        const to = points[i]
        if (vertical) {
          route.lineTo(to.x, to.y)
          arrows.push({ x: from.x, y: (from.y + to.y) / 2, angle: Math.PI / 2 })
        } else if (Math.abs(from.x - to.x) < 2) {
          const direction = from.x > surface.width / 2 ? 1 : -1
          const edge = direction > 0 ? surface.width - 18 : 18
          const radius = Math.min(18, (to.y - from.y) / 3)
          const corner = edge - direction * radius
          route.lineTo(corner, from.y)
          route.quadraticCurveTo(edge, from.y, edge, from.y + radius)
          route.lineTo(edge, to.y - radius)
          route.quadraticCurveTo(edge, to.y, corner, to.y)
          route.lineTo(to.x, to.y)
          arrows.push({ x: edge, y: (from.y + to.y) / 2, angle: Math.PI / 2 })
        } else {
          route.lineTo(to.x, to.y)
          arrows.push({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2, angle: to.x > from.x ? 0 : Math.PI })
        }
      }

      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 8
      ctx.strokeStyle = '#e0e9ee'
      ctx.stroke(route)
      ctx.lineWidth = 3
      ctx.strokeStyle = '#88a6b8'
      ctx.stroke(route)
      ctx.strokeStyle = '#3c6076'
      ctx.lineWidth = 1.8
      for (const { x, y, angle } of arrows) {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.moveTo(-3, -3.5)
        ctx.lineTo(1, 0)
        ctx.lineTo(-3, 3.5)
        ctx.stroke()
        ctx.restore()
      }
    }

    draw()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    })
    observer.observe(container)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [layout])

  return <div ref={board} className={'path-board path-board-' + layout}>
    <canvas ref={trail} className="path-trail" aria-hidden="true" />
    <ol className="path-stops" role="list" aria-label={label}>
      {stops.map(({ id, href, title, label, completed, total, challenge }, index) => {
        const complete = total > 0 && completed === total
        const next = id === nextId
        const state = complete ? 'done' : next ? 'next' : completed ? 'started' : 'idle'
        const meter = { '--path-value': (total ? completed / total * 100 : 0) + '%' } as CSSProperties
        const description = label + '，' + title + '，已完成 ' + completed + ' / ' + total + ' 道原创练习' + (next ? '，下一站' : '')
        return <li className="path-stop" key={id}>
          <a className="path-link" href={href} data-state={state} data-challenge={challenge || undefined} aria-label={description}>
            <span className="path-marker" style={meter} aria-hidden="true">
              <span className="path-marker-value">{complete ? '✓' : challenge ? '◆' : String(index + 1).padStart(2, '0')}</span>
            </span>
            <span className="path-card">
              <span className="path-card-meta"><small>{label}</small>{next && <span className="path-next">下一站</span>}</span>
              <strong>{title}</strong>
              <span className="path-card-footer">
                <span>已完成 <b>{completed}/{total}</b> 道</span><span className="path-card-arrow" aria-hidden="true">↗</span>
              </span>
            </span>
          </a>
        </li>
      })}
    </ol>
  </div>
}
