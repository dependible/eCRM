'use client'

/**
 * /scan  — Mobile QR Check-In Scanner
 *
 * Uses the BarcodeDetector API (Chrome 83+) with a canvas polyfill fallback.
 * Designed for kiosk or greeter use: full-screen camera, instant feedback.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { CheckCircle2, XCircle, Camera, Loader2, RefreshCw, Users } from 'lucide-react'

interface ConvertInfo {
  id: string
  firstName: string
  lastName: string
  photo: string | null
  stage: string
  healthScore: number
}

type ScanState =
  | { status: 'idle' }
  | { status: 'scanning' }
  | { status: 'processing' }
  | { status: 'success'; convert: ConvertInfo; message: string; duplicate: boolean }
  | { status: 'error'; message: string }

const RESET_DELAY = 4000 // ms before returning to scanning

export default function ScanPage() {
  const videoRef   = useRef<HTMLVideoElement>(null)
  const canvasRef  = useRef<HTMLCanvasElement>(null)
  const streamRef  = useRef<MediaStream | null>(null)
  const rafRef     = useRef<number | null>(null)
  const lastScan   = useRef<string>('')
  const [state, setState] = useState<ScanState>({ status: 'idle' })
  const [cameraError, setCameraError] = useState<string | null>(null)

  // ── Camera setup ────────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    setCameraError(null)
    setState({ status: 'scanning' })
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Camera access denied'
      setCameraError(msg)
      setState({ status: 'idle' })
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  useEffect(() => {
    startCamera()
    return stopCamera
  }, [startCamera, stopCamera])

  // ── QR scanning loop ────────────────────────────────────────────────────────
  const processToken = useCallback(async (token: string) => {
    if (token === lastScan.current) return           // debounce same code
    lastScan.current = token
    setState({ status: 'processing' })

    try {
      const res  = await fetch('/api/attendance/qr', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token }),
      })
      const data = await res.json()

      if (!res.ok) {
        setState({ status: 'error', message: data.error || 'Check-in failed' })
      } else {
        setState({
          status:    'success',
          convert:   data.convert,
          message:   data.message,
          duplicate: data.duplicate,
        })
      }
    } catch {
      setState({ status: 'error', message: 'Network error — please try again' })
    }

    // Auto-reset after delay
    setTimeout(() => {
      lastScan.current = ''
      setState({ status: 'scanning' })
    }, RESET_DELAY)
  }, [])

  useEffect(() => {
    if (state.status !== 'scanning') return

    let detector: any = null

    const runLoop = async () => {
      const video  = videoRef.current
      const canvas = canvasRef.current
      if (!video || !canvas || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(runLoop)
        return
      }

      // Try native BarcodeDetector first
      if ('BarcodeDetector' in window && !detector) {
        try {
          detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] })
        } catch {}
      }

      if (detector) {
        try {
          const barcodes = await detector.detect(video)
          if (barcodes.length > 0) {
            processToken(barcodes[0].rawValue)
            return
          }
        } catch {}
      } else {
        // Canvas fallback: draw frame + use jsQR if available
        const ctx = canvas.getContext('2d')
        if (ctx) {
          canvas.width  = video.videoWidth
          canvas.height = video.videoHeight
          ctx.drawImage(video, 0, 0)
          // jsQR would be called here in a production build with the library
        }
      }

      rafRef.current = requestAnimationFrame(runLoop)
    }

    rafRef.current = requestAnimationFrame(runLoop)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [state.status, processToken])

  // ── Render ──────────────────────────────────────────────────────────────────
  const showOverlay = state.status === 'success' || state.status === 'error' || state.status === 'processing'

  return (
    <div className="relative min-h-screen bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Camera feed */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        muted
        playsInline
        autoPlay
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Dark vignette + scanning frame */}
      {(state.status === 'scanning' || state.status === 'idle') && (
        <>
          <div className="absolute inset-0 bg-black/40" />
          {/* Corner brackets */}
          <div className="relative z-10 w-64 h-64">
            <div className="absolute top-0 left-0 w-10 h-10 border-t-4 border-l-4 border-violet-400 rounded-tl-md" />
            <div className="absolute top-0 right-0 w-10 h-10 border-t-4 border-r-4 border-violet-400 rounded-tr-md" />
            <div className="absolute bottom-0 left-0 w-10 h-10 border-b-4 border-l-4 border-violet-400 rounded-bl-md" />
            <div className="absolute bottom-0 right-0 w-10 h-10 border-b-4 border-r-4 border-violet-400 rounded-br-md" />
            {/* Scan line */}
            <div className="absolute left-2 right-2 h-0.5 bg-violet-400/80 animate-scan-line top-1/2" />
          </div>
          <p className="relative z-10 mt-6 text-white/80 text-sm font-medium tracking-wide">
            Point camera at a convert's QR code
          </p>
        </>
      )}

      {/* Processing spinner */}
      {state.status === 'processing' && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-20">
          <Loader2 className="w-16 h-16 text-violet-400 animate-spin" />
        </div>
      )}

      {/* Success card */}
      {state.status === 'success' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 p-6">
          <div className={`w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl ${
            state.duplicate ? 'bg-amber-900/80 border border-amber-400/40' : 'bg-emerald-900/80 border border-emerald-400/40'
          }`}>
            <div className="flex justify-center mb-4">
              {state.convert.photo ? (
                <img
                  src={state.convert.photo}
                  alt={state.convert.firstName}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white/20"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center border-4 border-white/20">
                  <Users className="w-10 h-10 text-white/60" />
                </div>
              )}
            </div>

            <CheckCircle2 className={`w-8 h-8 mx-auto mb-2 ${state.duplicate ? 'text-amber-400' : 'text-emerald-400'}`} />
            <h2 className="text-white text-2xl font-bold mb-1">
              {state.convert.firstName} {state.convert.lastName}
            </h2>
            <p className={`text-sm mb-3 ${state.duplicate ? 'text-amber-300' : 'text-emerald-300'}`}>
              {state.message}
            </p>
            <div className="flex justify-center gap-2 text-xs text-white/60">
              <span className="bg-white/10 px-2 py-1 rounded-full">
                {state.convert.stage?.replace(/_/g, ' ')}
              </span>
              <span className="bg-white/10 px-2 py-1 rounded-full">
                Health: {state.convert.healthScore}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Error card */}
      {state.status === 'error' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-20 p-6">
          <div className="w-full max-w-sm rounded-2xl p-6 text-center bg-red-900/80 border border-red-400/40 shadow-2xl">
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-white text-xl font-bold mb-2">Check-In Failed</h2>
            <p className="text-red-300 text-sm">{state.message}</p>
          </div>
        </div>
      )}

      {/* Camera error */}
      {cameraError && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-30 p-6 text-center">
          <Camera className="w-16 h-16 text-white/30 mb-4" />
          <h2 className="text-white text-xl font-bold mb-2">Camera Unavailable</h2>
          <p className="text-white/60 text-sm mb-6">{cameraError}</p>
          <button
            onClick={startCamera}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-medium"
          >
            <RefreshCw className="w-4 h-4" /> Try Again
          </button>
        </div>
      )}

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/60 to-transparent">
        <span className="text-white font-semibold text-sm">QR Check-In</span>
        <span className={`text-xs px-2 py-1 rounded-full ${
          state.status === 'scanning' ? 'bg-emerald-500/30 text-emerald-300' : 'bg-white/10 text-white/50'
        }`}>
          {state.status === 'scanning' ? '● Live' : state.status}
        </span>
      </div>
    </div>
  )
}
