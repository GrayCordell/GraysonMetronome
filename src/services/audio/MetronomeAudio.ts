import { clamp } from '~/utils/graysonsMscUtils'

export interface TimeSignature {
  beatsPerBar: number
  beatUnit: 4 | 8
}

export interface MetronomeParams {
  bpm: number
  timeSignature: TimeSignature
  volume: number
  isAccentFirstBeat: boolean
}

interface BeatEvent {
  beatIndex: number // 0..beatsPerBar-1
  scheduledTime: number // AudioContext time
}

type OnBeatFn = (evt: BeatEvent) => void

const DEFAULT_PARAMS: MetronomeParams = {
  bpm: 120,
  timeSignature: { beatsPerBar: 4, beatUnit: 4 },
  volume: 0.8,
  isAccentFirstBeat: true,
}

// Scheduling constants
const LOOKAHEAD_MS = 25 as const
const SCHEDULE_AHEAD_SEC = 0.15 as const

// small smoothing to reduce zipper/click noise when volume changes. Note we dont actually do that at all right now.
const MASTER_GAIN_SMOOTH_SEC = 0.01 as const


function mergeParams(base: MetronomeParams, patch: Partial<MetronomeParams>): MetronomeParams {
  const { timeSignature, ...rest } = patch
  return {
    ...base,
    ...rest,
    timeSignature: {
      ...base.timeSignature,
      ...(timeSignature ?? {}),
    },
  }
}

export const mergeWithDefault = (patch: Partial<MetronomeParams>) =>
  mergeParams(DEFAULT_PARAMS, patch)

/**
 * Clamp/sanitize params to ensure runtime safety.
 */
export function normalizeParams(
  metronomeParams: MetronomeParams,
): MetronomeParams {
  // We still merge with defaults here defensively, even if caller already did.
  // const merged = mergeWithDefault(metronomeParams)

  return {
    ...metronomeParams,
    bpm: clamp(metronomeParams.bpm, 20, 400),
    volume: clamp(metronomeParams.volume, 0, 1),
    timeSignature: {
      beatsPerBar: Math.max(1, Math.floor(metronomeParams.timeSignature.beatsPerBar)),
      beatUnit: metronomeParams.timeSignature.beatUnit,
    },
  }
}

/**
 * WebAudio lookahead scheduler metronome.
 * - JS timer schedules ahead into AudioContext time
 * - Oscillator click with short gain envelope
 */
export class MetronomeAudio {
  private ctx: AudioContext | null = null // Should be initialized via start().
  private master: GainNode | null = null // Should be initialized via start().

  // null when stopped
  private timerId: ReturnType<typeof window.setInterval> | null = null

  private nextNoteTime = 0
  private beatIndex = 0

  private params: MetronomeParams = mergeWithDefault({})

  private onBeatFn: OnBeatFn | null = null

  // store timeout ids only
  private uiTimeouts = new Set<number>()

  // Keep references to scheduled audio so stop() can cancel already-scheduled clicks
  private scheduledStops = new Set<() => void>()

  /**
   * Merge partial params into current params (NOT defaults), then clamp/sanitize.
   */
  public changeParams = (metronomeParams: Partial<MetronomeParams>): void => {
    const mergedWithCurrent = mergeParams(this.params, metronomeParams)
    this.params = normalizeParams(mergedWithCurrent)

    if (!this.master || !this.ctx) {
      console.warn('MetronomeAudio: changeParams() called before start()')
      return
    }

    // Smooth gain changes to reduce clicks
    const currentTime = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(currentTime)
    this.master.gain.setTargetAtTime(this.params.volume, currentTime, MASTER_GAIN_SMOOTH_SEC)
  }

  public setOnBeat = (cb: OnBeatFn | null) => this.onBeatFn = cb

  public isRunning = () => this.timerId !== null

  /**
   * Start the metronome.
   * @param customMetronomeParams If omitted, uses default params.
   */
  public async start(
    customMetronomeParams: Partial<MetronomeParams> = {},
  ): Promise<void> {
    // Merge custom params with defaults and clamp values
    const metronomeParams = normalizeParams(mergeWithDefault(customMetronomeParams))

    // setup CTX and Master if not already done.
    // +gain node for volume control
    if (!this.ctx)
      this.ctx = new AudioContext()
    if (!this.master) {
      this.master = this.ctx.createGain()
      this.master.connect(this.ctx.destination)
    }

    // Some browsers start in suspended state until user interacts apparently?
    if (this.ctx.state === 'suspended')
      await this.ctx.resume()

    // Setup all settings for other parts
    // NOTE: start() should overwrite params (not merge into current),
    // so we avoid using changeParams() here.
    this.params = metronomeParams

    // Smooth set volume
    {
      const currentTime = this.ctx.currentTime
      this.master.gain.cancelScheduledValues(currentTime)
      this.master.gain.setTargetAtTime(this.params.volume, currentTime, MASTER_GAIN_SMOOTH_SEC)
    }

    if (this.timerId !== null) {
      console.warn('MetronomeAudio: start() called while already running')
      // Already running
      return
    }

    // Start slightly in the future to avoid “first click swallowed”
    this.beatIndex = 0
    // start slightly in future to avoid swallowed first click. Only here in start().
    this.nextNoteTime = this.ctx.currentTime + 0.05

    // timerId is used to indicate running state and for stopping via clearInterval(timerId)
    // calls every LOOKAHEAD_MS
    this.timerId = window.setInterval(() => this.schedulerTick(), LOOKAHEAD_MS)
  }

  /**
   * Stop the metronome, Will cancel any scheduled clicks and UI callbacks.
   */
  public stop(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId)
      this.timerId = null
    }

    // Cancel already-scheduled audio clicks
    for (const cancel of this.scheduledStops)
      cancel()
    this.scheduledStops.clear()

    // Cancel any queued UI callbacks
    for (const id of this.uiTimeouts)
      window.clearTimeout(id)
    this.uiTimeouts.clear()

    this.beatIndex = 0
    this.nextNoteTime = 0
  }

  public resetEverything(): void {
    this.stop()
    this.ctx = null
    this.master = null
    this.onBeatFn = null
    this.params = DEFAULT_PARAMS
  }

  /**
   * Optionally can fully close the AudioContext (frees resources).
   */
  public async dispose(): Promise<void> {
    this.stop()
    if (this.ctx)
      await this.ctx.close()
    this.ctx = null
    this.master = null
    this.onBeatFn = null
    this.params = DEFAULT_PARAMS
  }

  // Util function to compute seconds per beat
  private static secondsPerBeat(bpm: number, beatUnit: 4 | 8): number {
    const quarterSeconds = 60 / bpm

    // Convert quarter-note duration to denominator duration
    // beatUnit=4 => multiplier 1; beatUnit=8 => 0.5
    return quarterSeconds * (4 / beatUnit)
  }

  private schedulerTick(): void {
    if (this.timerId === null)
      return
    if (!this.ctx)
      return

    const currentTime = this.ctx.currentTime
    const secsPerBeat = MetronomeAudio.secondsPerBeat(this.params.bpm, this.params.timeSignature.beatUnit)

    while (this.nextNoteTime < currentTime + SCHEDULE_AHEAD_SEC) {
      const scheduledTime = this.nextNoteTime
      const beatIndex = this.beatIndex

      this.scheduleClick(scheduledTime, beatIndex)
      this.scheduleUiBeat(scheduledTime, beatIndex)

      // Advance time + beat index
      this.nextNoteTime += secsPerBeat
      this.beatIndex = (this.beatIndex + 1) % this.params.timeSignature.beatsPerBar
    }
  }

  private scheduleUiBeat(time: number, beatIndex: number): void {
    if (!this.ctx)
      return

    // Fire the callback as close as possible to the actual audible click.
    // Clamp delay to 0 so we never schedule negative timeouts.
    const delayMs = Math.max((time - this.ctx.currentTime) * 1000, 0)

    const timeoutId = window.setTimeout(() => {
      this.uiTimeouts.delete(timeoutId)
      this.onBeatFn?.({ beatIndex, scheduledTime: time })
    }, delayMs)

    this.uiTimeouts.add(timeoutId)
  }

  private scheduleClick(time: number, beatIndex: number): void {
    if (!this.ctx || !this.master)
      return

    const isAccent = this.params.isAccentFirstBeat && beatIndex === 0

    // Oscillator click
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()

    // Frequency + loudness difference for accent
    osc.frequency.value = isAccent ? 1400 : 900

    // Short envelope
    const base = isAccent ? 0.9 : 0.65 // relative amplitude

    // Exponential ramps require > 0
    const floor = 0.0001
    const peak = floor + base

    // If time is extremely close to now, some browsers can warn about scheduling in the past.
    // Start from max(time, currentTime) to reduce warnings without affecting audible behavior much.
    const scheduledTime = Math.max(time, this.ctx.currentTime)

    gain.gain.setValueAtTime(floor, scheduledTime)
    gain.gain.exponentialRampToValueAtTime(peak, scheduledTime + 0.002)
    gain.gain.exponentialRampToValueAtTime(floor, scheduledTime + 0.03)

    osc.connect(gain)
    gain.connect(this.master)

    osc.start(scheduledTime)
    osc.stop(scheduledTime + 0.05) // quickly stop after envelope

    // Allow stop() to cancel already-scheduled clicks
    const cancel = () => {
      this.scheduledStops.delete(cancel) // remove self from scheduledStops if exists
      try {
        // stop at "now" to be explicit (and avoid some browser edge cases)
        osc.stop(this.ctx!.currentTime)
      }
      catch { /* ignore stop errors */ }
      try {
        osc.disconnect()
        gain.disconnect()
      }
      catch { /* ignore disconnect errors */ }
    }
    this.scheduledStops.add(cancel)

    // Cleanup probobly not needed?
    osc.onended = () => {
      this.scheduledStops.delete(cancel)
      try {
        osc.disconnect()
        gain.disconnect()
      }
      catch { /* ignore disconnect errors */ }
    }
  }
}
