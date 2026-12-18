// Apply the theme before styles render. An explicit choice overrides the system theme.
(() => {
  const root = document.documentElement
  const system = matchMedia('(prefers-color-scheme: dark)')
  const key = 'portfolio-theme'
  let choice
  try { choice = localStorage.getItem(key) } catch {}
  if (choice !== 'light' && choice !== 'dark') choice = null
  let toggle

  function apply() {
    const dark = choice ? choice === 'dark' : system.matches
    root.dataset.theme = dark ? 'dark' : 'light'
    if (toggle) {
      const pt = root.lang === 'pt-PT'
      // The label describes the setting; aria-pressed exposes its current state.
      toggle.setAttribute('aria-label', pt ? 'Modo escuro' : 'Dark mode')
      toggle.setAttribute('aria-pressed', String(dark))
      toggle.title = dark
        ? (pt ? 'Ativar modo claro' : 'Switch to light mode')
        : (pt ? 'Ativar modo escuro' : 'Switch to dark mode')
    }
  }

  apply()
  system.addEventListener('change', apply)
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      choice = event.newValue === 'dark' || event.newValue === 'light' ? event.newValue : null
      apply()
    }
  })
  document.addEventListener('DOMContentLoaded', () => {
    toggle = document.querySelector('.theme-toggle')
    if (!toggle) return
    toggle.addEventListener('click', () => {
      choice = root.dataset.theme === 'dark' ? 'light' : 'dark'
      try { localStorage.setItem(key, choice) } catch {}
      apply()
    })
    document.addEventListener('languagechange', apply)
    apply()
    toggle.hidden = false
  })
})()