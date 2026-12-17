// Bundles the same React source for the design canvas: React comes from the page, photos and map are separate scripts.
import { build } from 'esbuild'
import fs from 'fs'
import { execSync } from 'child_process'
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true })
const shim = { name: 'shim', setup(b) {
  b.onResolve({ filter: /^react$/ }, () => ({ path: 'react', namespace: 'g' })); b.onResolve({ filter: /^react-dom$/ }, () => ({ path: 'react-dom', namespace: 'g' }))
  b.onLoad({ filter: /.*/, namespace: 'g' }, (a) => ({ contents: a.path === 'react' ? 'module.exports = window.React' : 'module.exports = window.ReactDOM', loader: 'js' }))
  b.onLoad({ filter: /src\/photos\.js$/ }, () => ({ contents: `export const PHOTOS = window.TULIA_PHOTOS\nexport const src = (n) => (!n ? PHOTOS.set : n.startsWith('data:') || n.startsWith('blob:') ? n : PHOTOS[n] || PHOTOS.set)`, loader: 'js' }))
  b.onLoad({ filter: /data\/nairobi\.js$/ }, () => ({ contents: 'export default window.TULIA_MAP', loader: 'js' }))
} }
await build({ entryPoints: ['canvas/entry.jsx'], bundle: true, minify: true, format: 'iife', target: 'es2020', charset: 'utf8', jsx: 'transform', plugins: [shim], outfile: out + '/app.js', define: { 'process.env.NODE_ENV': '"production"' } })
fs.writeFileSync(out + '/map.js', fs.readFileSync('src/data/nairobi.js', 'utf8').replace('export default', 'window.TULIA_MAP ='))
const P = fs.readdirSync('src/assets/photos').filter((f) => f.endsWith('.jpg')); const half = Math.ceil(P.length / 2)
;[P.slice(0, half), P.slice(half)].forEach((L, i) => fs.writeFileSync(`${out}/photos${i + 1}.js`, 'window.TULIA_PHOTOS=Object.assign(window.TULIA_PHOTOS||{},{' + L.map((f) => JSON.stringify(f.slice(0, -4)) + ':"data:image/jpeg;base64,' + fs.readFileSync('src/assets/photos/' + f).toString('base64') + '"').join(',\n') + '})'))
execSync(`npx tailwindcss -i src/index.css -o ${out}/app.css --minify`, { stdio: 'ignore' })
