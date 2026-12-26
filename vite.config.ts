import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Writes one build id into <meta name="build">: a hash of every output file.
// The app shows it as its build label, and publish.sh waits for it on the live page.
function buildId(): Plugin {
  return {
    name: 'ghp-build-id',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        const hash = createHash('sha256').update(html)
        for (const name of Object.keys(ctx.bundle).sort()) {
          const out = ctx.bundle[name]
          hash.update(name).update(out.type === 'chunk' ? out.code : out.source)
        }
        return html.replace('<meta name="build" content="dev">', `<meta name="build" content="${hash.digest('hex').slice(0, 8)}">`)
      },
    },
  }
}

// Files of public/ keep their names, so a browser could mix a new picture with an old shape from its store.
// Every address gets one version, a hash over the content of all of them: src/asset.ts, and the links of the page and the manifest here.
function assetVersion(): Plugin {
  const files = readdirSync('public', { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name)).sort()
  const hash = createHash('sha256')
  for (const f of files) hash.update(f).update(readFileSync(f))
  const version = hash.digest('hex').slice(0, 8)
  let out = 'docs'
  return {
    name: 'asset-version',
    config: () => ({ define: { ASSET_VERSION: JSON.stringify(version) } }),
    configResolved(c) { out = c.build.outDir },
    transformIndexHtml: (html) => html.replace(/href="(manifest\.webmanifest|icons\/[^"?]+)"/g, `href="$1?v=${version}"`),
    writeBundle() {
      const file = join(out, 'manifest.webmanifest')
      if (existsSync(file)) writeFileSync(file, readFileSync(file, 'utf8').replace(/("src": "icons\/[^"?]+)"/g, `$1?v=${version}"`))
    },
  }
}

// Pages on this computer stay silent, so tests never disturb anyone. Add ?sound=1 to hear one.
// The sound still runs and can be measured: only the last step to the speakers is cut. The live page is untouched.
const QUIET = `(() => {
  if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) || new URLSearchParams(location.search).has("sound")) return;
  window.__quiet = true;
  const connect = AudioNode.prototype.connect, ends = new WeakMap();
  AudioNode.prototype.connect = function (to, ...rest) {
    if (!(to instanceof AudioDestinationNode) || this.context instanceof OfflineAudioContext) return connect.call(this, to, ...rest);
    let end = ends.get(this.context);
    if (!end) { end = this.context.createGain(); end.gain.value = 0; connect.call(end, to); ends.set(this.context, end); }
    connect.call(this, end, ...rest);
    return to;
  };
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { this.muted = true; return play.call(this); };
  if ("speechSynthesis" in window) SpeechSynthesis.prototype.speak = (say) => {
    setTimeout(() => say.dispatchEvent(new Event("start")), 0);
    setTimeout(() => say.dispatchEvent(new Event("end")), 300);
  };
})()`

function quietTests(): Plugin {
  return { name: 'quiet-tests', transformIndexHtml: () => [{ tag: 'script', children: QUIET, injectTo: 'head-prepend' }] }
}

// The rules of a boss are large, and a level needs only those of its own boss. Built, each of them is a file that comes with its level (`loadRules`), so the first download does not grow with the number of levels.
// In tests and on this computer the register is used as it is: everything at once.
function rulesLater(): Plugin {
  return {
    name: 'rules-later',
    apply: 'build',
    transform: {
      order: 'pre',
      handler(code, file) {
        if (!file.endsWith('/src/sim/bosses/all.ts')) return
        const ids = [...code.matchAll(/^import \{ (\w+) \} from/gm)].map((m) => m[1])
        if (!ids.length || !code.includes('loadRules')) throw new Error('The register of the bosses has changed: see rulesLater in vite.config.ts')
        return { code: `export const BOSSES = {}\nconst files = { ${ids.map((id) => `${id}: () => import('./${id}.ts')`).join(', ')} }\nexport const loadRules = async (id) => { BOSSES[id] ??= (await files[id]())[id] }\n`, map: null }
      },
    },
  }
}

export default defineConfig({
  base: './',                 // relative URLs: works under /<repo>/ and survives a rename
  build: { outDir: 'docs' },  // Pages serves main /docs; commit docs/
  worker: { format: 'es' },   // the sounds of a later level are a file of their own, also in the worker
  plugins: [react(), rulesLater(), quietTests(), assetVersion(), buildId()],
})
