export default { content: ['./index.html', './src/**/*.{js,jsx}'], theme: { extend: {
  colors: { wine: { 50: '#FAF4F6', 100: '#F4E6EB', 200: '#E4C7D1', 300: '#CFA0B0', 600: '#84294F', 700: '#6E1F40', 800: '#541730', 900: '#3A0F22', 950: '#270916' }, ink: '#1E161A', mute: '#6B5E65', line: '#E8E1E5', ground: '#F8F6F7', ok: '#1B6E47', okbg: '#E4F3EA', warn: '#8A5200', warnbg: '#FDF0D9', bad: '#B3261E', badbg: '#FCE9E7', vis: '#D6F24A', night: '#141216', night2: '#1F1C22', night3: '#2A262E', night4: '#3A3540', fog: '#B9B2BE' },
  fontFamily: { head: ['"Schibsted Grotesk"', '"Schibsted Grotesk Variable"', 'system-ui', 'sans-serif'], body: ['"Instrument Sans"', '"Instrument Sans Variable"', 'system-ui', 'sans-serif'], mono: ['"DM Mono"', 'ui-monospace', 'monospace'] },
} }, plugins: [] }
