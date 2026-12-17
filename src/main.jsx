import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/schibsted-grotesk'
import '@fontsource-variable/instrument-sans'
import '@fontsource/dm-mono/400.css'
import '@fontsource/dm-mono/500.css'
import './index.css'
import TuliaApp from './Stage.jsx'
createRoot(document.getElementById('root')).render(<TuliaApp screen={new URLSearchParams(location.search).get('screen') || undefined} />)
