import { useEffect, useState } from 'react'
export const useTick = (on, ms = 1000) => { const [, s] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => s((x) => x + 1), ms); return () => clearInterval(t) }, [on, ms]) }
