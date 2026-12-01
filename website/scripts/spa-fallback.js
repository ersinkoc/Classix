// GitHub Pages serves 404.html for unknown paths. Copying the SPA shell there
// lets deep links such as /docs/variants load and be resolved by react-router.
import { copyFileSync } from 'node:fs'

copyFileSync('dist/index.html', 'dist/404.html')
console.log('dist/404.html written (SPA fallback)')
