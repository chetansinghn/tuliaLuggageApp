import React from 'react'
import TuliaApp from '../src/Stage.jsx'
window.Tulia = { App: (p) => React.createElement('div', { style: { height: '100%', width: '100%' } }, React.createElement(TuliaApp, { screen: p.screen })) }
