import { describe, expect, it, vi } from 'vitest'
import { createShakeDetector, type MotionSample } from './shakeLock'

function acceleration(x: number, y = 0, z = 0): MotionSample {
  return { acceleration: { x, y, z } }
}

describe('optional shake-to-lock detector', () => {
  it('locks after two rapid direction reversals', () => {
    let now = 0
    const onShake = vi.fn()
    const detect = createShakeDetector(onShake, () => now)

    detect(acceleration(18))
    now = 280
    detect(acceleration(-18))
    now = 560
    detect(acceleration(18))

    expect(onShake).toHaveBeenCalledTimes(1)
  })

  it('ignores gentle movement, a single jolt, and movement without reversals', () => {
    let now = 0
    const onShake = vi.fn()
    const detect = createShakeDetector(onShake, () => now)

    detect(acceleration(4))
    now = 250
    detect(acceleration(18))
    now = 500
    detect(acceleration(19))
    now = 750
    detect(acceleration(17))

    expect(onShake).not.toHaveBeenCalled()
  })

  it('does not lock repeatedly during one shake burst', () => {
    let now = 0
    const onShake = vi.fn()
    const detect = createShakeDetector(onShake, () => now)

    detect(acceleration(18))
    now = 240
    detect(acceleration(-18))
    now = 480
    detect(acceleration(18))
    now = 720
    detect(acceleration(-18))
    now = 960
    detect(acceleration(18))

    expect(onShake).toHaveBeenCalledTimes(1)
  })
})
