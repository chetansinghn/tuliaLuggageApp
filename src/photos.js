// Real photographs, bundled locally. Credits: PHOTO-CREDITS.md
const m = import.meta.glob('./assets/photos/*.jpg', { eager: true, query: '?url', import: 'default' })
export const PHOTOS = Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop().replace('.jpg', ''), v]))
export const src = (n) => (!n ? PHOTOS.set : n.startsWith('data:') || n.startsWith('blob:') ? n : PHOTOS[n] || PHOTOS.set)
