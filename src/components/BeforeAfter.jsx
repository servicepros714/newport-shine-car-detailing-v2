import { useCallback, useRef, useState } from 'react'

// Before is the base layer; After sits on top and is revealed with clip-path.
export default function BeforeAfter({ before, after, beforeAlt, afterAlt }) {
  const [pos, setPos] = useState(50)
  const box = useRef(null)
  const dragging = useRef(false)

  const move = useCallback((clientX) => {
    const r = box.current.getBoundingClientRect()
    const p = ((clientX - r.left) / r.width) * 100
    setPos(Math.min(100, Math.max(0, p)))
  }, [])

  const onDown = (e) => {
    dragging.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    move(e.clientX)
  }
  const onMove = (e) => dragging.current && move(e.clientX)
  const onUp = () => (dragging.current = false)
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5))
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5))
  }

  return (
    <div
      ref={box}
      className="ba"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <img className="ba-img" src={before} alt={beforeAlt} draggable="false" />
      <img
        className="ba-img ba-after"
        src={after}
        alt={afterAlt}
        draggable="false"
        style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
      />
      <span className="ba-tag ba-tag-before">Before</span>
      <span className="ba-tag ba-tag-after">After</span>
      <div className="ba-line" style={{ left: `${pos}%` }}>
        <button
          type="button"
          className="ba-handle"
          role="slider"
          aria-label="Compare before and after"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          onKeyDown={onKey}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
