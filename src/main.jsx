import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

// Police Google Fonts
const link = document.createElement('link')
link.rel = 'stylesheet'
link.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=DM+Sans:wght@300;400;500&display=swap'
document.head.appendChild(link)

// Reset CSS minimal
const style = document.createElement('style')
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'DM Sans', sans-serif; background: #FAF6F0; color: #1C1917; -webkit-font-smoothing: antialiased; }
  a { color: inherit; }
  input, textarea, select, button { font-family: inherit; }
  @keyframes spin { to { transform: rotate(360deg); } }
`
document.head.appendChild(style)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
