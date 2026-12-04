const MIN_ACCELERATION = 15
const SHAKE_WINDOW_MS = 1_100
const MIN_REVERSAL_GAP_MS = 160
const REVERSALS_TO_LOCK = 2
const LOCK_COOLDOWN_MS = 2_500

export interface MotionVector {
  x: number | null
  y: number | null
  z: number | null
}

export interface MotionSample {
  acceleration?: MotionVector | null
}

function vectorFrom(sample: MotionSample): [number, number, number] | undefined {
  const acceleration = sample.acceleration
  if (!acceleration) return undefined
  const vector: [number, number, number] = [acceleration.x ?? 0, acceleration.y ?? 0, acceleration.z ?? 0]
  return vector.every(Number.isFinite) ? vector : undefined
}

function magnitude([x, y, z]: [number, number, number]): number {
  return Math.sqrt(x * x + y * y + z * z)
}

function dot(a: [number, number, number], b: [number, number, number]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/** Detects a deliberate back-and-forth shake from linear acceleration samples. */
export function createShakeDetector(onShake: () => void, now: () => number = Date.now) {
  let previousPeak: { vector: [number, number, number]; magnitude: number; time: number } | undefined
  let reversals = 0
  let cooldownUntil = 0

  return (sample: MotionSample) => {
    const vector = vectorFrom(sample)
    if (!vector) return
    const strength = magnitude(vector)
    if (strength < MIN_ACCELERATION) return

    const time = now()
    if (time < cooldownUntil) return

    if (!previousPeak || time - previousPeak.time > SHAKE_WINDOW_MS) {
      previousPeak = { vector, magnitude: strength, time }
      reversals = 0
      return
    }

    if (time - previousPeak.time < MIN_REVERSAL_GAP_MS) return

    const direction = dot(vector, previousPeak.vector) / (strength * previousPeak.magnitude)
    if (direction > -0.35) return

    reversals += 1
    previousPeak = { vector, magnitude: strength, time }
    if (reversals < REVERSALS_TO_LOCK) return

    cooldownUntil = time + LOCK_COOLDOWN_MS
    previousPeak = undefined
    reversals = 0
    onShake()
  }
}
