import { useBasicStore } from '~/store/basicStore'
import { useMetronomeStore } from '~/store/metronomeStore'

// recommended you place all your pinia stores here after creation.
interface PiniaStores {
  basicStore: typeof useBasicStore
  metronomeStore: typeof useMetronomeStore
}
export const piniaStores: PiniaStores = {
  basicStore: useBasicStore,
  metronomeStore: useMetronomeStore,
}

// Recommend avoiding using this and instead use individual stores where needed directly. This is mainly for use in debugging or persisting state.
export const usePiniaStores = (): { [K in keyof PiniaStores]: ReturnType<PiniaStores[K]> } => {
  const entries = Object.entries(piniaStores)
  const stores: Partial<{ [K in keyof PiniaStores]: ReturnType<PiniaStores[K]> }> = {}
  for (const [key, useStore] of entries)
    stores[key as keyof PiniaStores] = useStore()

  return stores as { [K in keyof PiniaStores]: ReturnType<PiniaStores[K]> }
}
// Recommend avoiding using this and instead use individual stores where needed directly. This is mainly for use in debugging or persisting state.
export const getPiniaState = () => {
  const piniaStores = usePiniaStores()
  return Object.fromEntries(Object.entries(piniaStores).map(([key, store]) => [key, store.$state]))
}

