export interface TimeSignature {
  beatsPerBar: number
  beatUnit: 4 | 8 // quarter note or eighth note
}

export interface TimeSignatureOption {
  label: string
  value: string // e.g. "4/4"
  timeSignature: TimeSignature
}
