import { defineStore } from 'pinia'
import type { TimeSignature, TimeSignatureOption } from '~/types/TimeSignature'

interface MetronomeState {
  bpm: number
  timeSignature: TimeSignature
  isRunning: boolean
  isAccentFirstBeat: boolean
  currentBeatIndex: number
  volume: number
}

export const useMetronomeStore = defineStore('metronome', {
  state: (): MetronomeState => ({
    bpm: 120,
    timeSignature: { beatsPerBar: 4, beatUnit: 4 },
    isRunning: false,
    isAccentFirstBeat: true,
    currentBeatIndex: 0,
    volume: 0.8,
  }),

  getters: {
    getBpm: state => state.bpm,
    getTimeSignature: state => state.timeSignature,
    getIsRunning: state => state.isRunning,
    getIsAccentFirstBeat: state => state.isAccentFirstBeat,
    getCurrentBeatIndex: state => state.currentBeatIndex,
    getVolume: state => state.volume,

    timeSignatureOptions: (): TimeSignatureOption[] => [
      { label: '2 / 4', value: '2/4', timeSignature: { beatsPerBar: 2, beatUnit: 4 } },
      { label: '3 / 4', value: '3/4', timeSignature: { beatsPerBar: 3, beatUnit: 4 } },
      { label: '4 / 4', value: '4/4', timeSignature: { beatsPerBar: 4, beatUnit: 4 } },
      { label: '5 / 4', value: '5/4', timeSignature: { beatsPerBar: 5, beatUnit: 4 } },
      { label: '6 / 8', value: '6/8', timeSignature: { beatsPerBar: 6, beatUnit: 8 } },
    ] as const satisfies TimeSignatureOption[],
  },

  actions: {
    setBpm(newBpm: number) { this.bpm = newBpm },
    setTimeSignature(newTimeSignature: TimeSignature) { this.timeSignature = newTimeSignature },
    setIsRunning(newIsRunning: boolean) { this.isRunning = newIsRunning },
    setIsAccentFirstBeat(newIsAccentFirstBeat: boolean) { this.isAccentFirstBeat = newIsAccentFirstBeat },
    setCurrentBeatIndex(newCurrentBeatIndex: number) { this.currentBeatIndex = newCurrentBeatIndex },
    setVolume(newVolume: number) { this.volume = newVolume },
    resetBeatIndex() { this.currentBeatIndex = 0 },
  },
})
