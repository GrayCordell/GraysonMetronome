import { useDark } from '@vueuse/core'
import { flags } from '~/app/environment/urlFlags'

interface Scheme {
  variables: {
    [key: string]: string
  }
}
interface Theme {
  condition: () => boolean
  lightScheme?: Scheme
  darkScheme?: Scheme
  theme?: Scheme
  isDefault?: boolean
}

interface AllThemes {
  [key: string]: Theme
}

// PLACE THEMES HERE. Nothing else needs to be done to add conditional themes.
// Default dark and light are set in index.pcss
const allThemes: AllThemes = {
  authColorScheme: {
    condition: () => false, // flags.getIsAuth(),
    theme: {
      variables: {
        /*      '--accent': '#1e293b',
        '--accent-hover': '#4ade80',
        '--accent-darker': 'black', */
      },
    },
  },
  kidsScheme: {
    condition: () => flags.getIsKids(), // ?kids=true
    theme: {
      variables: {
        /*        '--accent': '#7EC8E3',
        '--accent-hover': '#6599cb', */
      },
    },
  },
  // (Defaults is in index.pcss)
  defaultScheme: {
    condition: () => true,
    isDefault: true,
    theme: {
      variables: {},
    },
  },
}

export const isDark = useDark({
  selector: 'body',
  attribute: 'color-scheme',
  valueDark: 'dark',
  valueLight: 'light',
})

export const setTheme = (colorSchemes: Theme) => {
  const darkSchemeVars
    = colorSchemes?.darkScheme?.variables
      || colorSchemes?.theme?.variables
      || colorSchemes?.lightScheme?.variables || {}
  const lightSchemeVars
    = colorSchemes?.lightScheme?.variables
      || colorSchemes?.theme?.variables
      || colorSchemes?.darkScheme?.variables || {}

  const usingSchemeVars = isDark?.value
    ? darkSchemeVars
    : lightSchemeVars

  Object.entries(usingSchemeVars).forEach(([key, value]) => {
    document.body.style.setProperty(key, value)
  })
}

// Runtime theme initialization. This is only really needed for conditional theming. There are some issues with doing it this way, so its not recomened unless your project needs lots of themes. By default the default theme will just be used in index.pcss.
export const initTheme = () => {
  const allNonDefaultThemes = Object.values(allThemes).filter(theme => !theme.isDefault)
  let foundTheme = false
  Object.values(allNonDefaultThemes).forEach((scheme) => {
    if (scheme.condition()) {
      setTheme(scheme)
      foundTheme = true
    }
  })
  if (!foundTheme)
    setTheme(allThemes.defaultScheme!)
}
