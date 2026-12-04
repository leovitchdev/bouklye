import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { createRedactedPng, type RedactionRect, validateImageDimensions } from '../lib/redaction'
import { exportFile, isNativeApp } from '../lib/fileExport'
import type { Copy } from '../i18n'

interface RedactionEditorProps {
  source: Blob
  filename: string
  t: Copy
  onMessage: (message: string) => void
}

type PercentRect = RedactionRect

export function RedactionEditor({ source, filename, t, onMessage }: RedactionEditorProps) {
  const [sourceUrl, setSourceUrl] = useState('')
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>()
  const [masks, setMasks] = useState<PercentRect[]>([])
  const [drawPreview, setDrawPreview] = useState<PercentRect>()
  const [draft, setDraft] = useState<PercentRect>({ x: 5, y: 5, width: 30, height: 12 })
  const [busy, setBusy] = useState(false)
  const dragStart = useRef<{ x: number; y: number } | undefined>(undefined)

  useEffect(() => {
    let active = true
    const url = URL.createObjectURL(source)
    const image = new Image()
    image.onload = () => {
      if (!active) return
      try {
        validateImageDimensions(image.naturalWidth, image.naturalHeight)
        setSourceUrl(url)
        setDimensions({ width: image.naturalWidth, height: image.naturalHeight })
      } catch {
        setDimensions(undefined)
        onMessage(t.imageTooManyPixels)
      }
    }
    image.onerror = () => { if (active) onMessage(t.redactionFailed) }
    image.src = url
    return () => {
      active = false
      image.onload = null
      image.onerror = null
      URL.revokeObjectURL(url)
    }
  }, [onMessage, source, t.imageTooManyPixels, t.redactionFailed])

  const previewMasks = useMemo(() => masks.map((mask, index) => (
    <div
      aria-label={`${t.addMask} ${index + 1}`}
      className="redaction-mask"
      key={`${mask.x}-${mask.y}-${mask.width}-${mask.height}-${index}`}
      style={{ left: `${mask.x}%`, top: `${mask.y}%`, width: `${mask.width}%`, height: `${mask.height}%` }}
    />
  )), [masks, t.addMask])

  function pointOnImage(event: ReactPointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return undefined
    return {
      x: Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100)),
      y: Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100)),
    }
  }

  function rectangleFromPoints(start: { x: number; y: number }, end: { x: number; y: number }): PercentRect {
    const tenth = (value: number) => Math.round(value * 10) / 10
    return {
      x: tenth(Math.min(start.x, end.x)),
      y: tenth(Math.min(start.y, end.y)),
      width: tenth(Math.abs(end.x - start.x)),
      height: tenth(Math.abs(end.y - start.y)),
    }
  }

  function startDrawing(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    const point = pointOnImage(event)
    if (!point) return
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    dragStart.current = point
    setDrawPreview({ x: point.x, y: point.y, width: 0, height: 0 })
  }

  function continueDrawing(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return
    const point = pointOnImage(event)
    if (point) setDrawPreview(rectangleFromPoints(dragStart.current, point))
  }

  function finishDrawing(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragStart.current) return
    const start = dragStart.current
    const end = pointOnImage(event)
    dragStart.current = undefined
    setDrawPreview(undefined)
    if (!end) return
    const rectangle = rectangleFromPoints(start, end)
    if (rectangle.width < 1 || rectangle.height < 1) {
      onMessage(t.maskTooSmall)
      return
    }
    setDraft(rectangle)
    setMasks((current) => [...current, rectangle])
  }

  function cancelDrawing() {
    dragStart.current = undefined
    setDrawPreview(undefined)
  }

  function addMask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const { x, y, width, height } = draft
    if (![x, y, width, height].every(Number.isFinite) || x < 0 || y < 0 || width <= 0 || height <= 0 || x + width > 100 || y + height > 100) {
      onMessage(t.noMask)
      return
    }
    setMasks((current) => [...current, draft])
  }

  async function downloadCopy() {
    if (masks.length === 0) {
      onMessage(t.noMask)
      return
    }
    setBusy(true)
    try {
      const png = await createRedactedPng(source, masks)
      const base = filename.replace(/\.[^.]+$/, '') || 'preuve'
      const exported = await exportFile(png, `${base}-masquee.png`, t.nativeShareTitle)
      if (exported) onMessage(t.redactedReady)
    } catch {
      onMessage(t.redactionFailed)
    } finally {
      setBusy(false)
    }
  }

  function updateDraft(field: keyof PercentRect, value: string) {
    setDraft((current) => ({ ...current, [field]: Number(value) }))
  }

  return (
    <section className="panel redactor" aria-labelledby="redaction-heading">
      <div className="section-heading">
        <div>
          <span className="eyebrow">{t.selectedImage}</span>
          <h2 id="redaction-heading">{t.redactionTitle}</h2>
        </div>
        <span className="privacy-chip"><span aria-hidden="true">●</span> {t.localOnly}</span>
      </div>
      <p className="muted">{t.redactionIntro}</p>
      <div className="image-stage-wrap">
        {dimensions && sourceUrl ? (
          <div
            aria-label={t.drawMaskLabel}
            aria-describedby="draw-mask-hint"
            className="image-stage image-stage-drawable"
            onPointerCancel={cancelDrawing}
            onPointerDown={startDrawing}
            onPointerMove={continueDrawing}
            onPointerUp={finishDrawing}
            role="group"
            style={{ aspectRatio: `${dimensions.width} / ${dimensions.height}` }}
          >
            <img src={sourceUrl} alt={`${t.selectedImage}: ${filename}`} />
            <div className="mask-layer" aria-hidden="true">
              {previewMasks}
              {drawPreview && drawPreview.width > 0 && drawPreview.height > 0 && <div className="redaction-mask redaction-mask-draft" style={{ left: `${drawPreview.x}%`, top: `${drawPreview.y}%`, width: `${drawPreview.width}%`, height: `${drawPreview.height}%` }} />}
            </div>
          </div>
        ) : <p className="empty-state">{t.loading}</p>}
      </div>
      <p className="microcopy draw-mask-hint" id="draw-mask-hint">{t.drawMaskHint}</p>
      <form className="mask-form" onSubmit={addMask}>
        <fieldset>
          <legend>{t.redactionTitle}</legend>
          <div className="mask-fields">
            <label>{t.maskX}<input type="number" min="0" max="99" step="1" value={draft.x} onChange={(event) => updateDraft('x', event.target.value)} /></label>
            <label>{t.maskY}<input type="number" min="0" max="99" step="1" value={draft.y} onChange={(event) => updateDraft('y', event.target.value)} /></label>
            <label>{t.maskWidth}<input type="number" min="1" max="100" step="1" value={draft.width} onChange={(event) => updateDraft('width', event.target.value)} /></label>
            <label>{t.maskHeight}<input type="number" min="1" max="100" step="1" value={draft.height} onChange={(event) => updateDraft('height', event.target.value)} /></label>
          </div>
          <button className="button button-secondary" type="submit">{t.addMask}</button>
        </fieldset>
      </form>
      {masks.length > 0 && (
        <ul className="mask-list" aria-label={t.redactionTitle}>
          {masks.map((mask, index) => <li key={`${index}-${mask.x}-${mask.y}`}><span>{index + 1}. X {mask.x}% · Y {mask.y}% · {mask.width}% × {mask.height}%</span><button className="button button-quiet" onClick={() => setMasks((current) => current.filter((_, item) => item !== index))} type="button">{t.removeMask}</button></li>)}
        </ul>
      )}
      <div className="redaction-actions">
        <p className="microcopy">{masks.length === 0 ? t.noMask : t.maskApplied}</p>
        <button className="button button-primary" disabled={!dimensions || masks.length === 0 || busy} onClick={downloadCopy} type="button">
          {busy ? t.loading : isNativeApp() ? t.saveOrShare : t.downloadRedacted}
        </button>
      </div>
    </section>
  )
}
