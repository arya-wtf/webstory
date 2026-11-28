// Shared launcher: finds playwright-core and an already-downloaded Chromium, so nothing is installed.
// Override with PW_CORE=/path/to/node_modules/playwright-core and PW_EXE=/path/to/chrome if the search misses.
const fs = require('fs'), path = require('path'), os = require('os');

function findCore() {
  let globalRoot = '';
  try { globalRoot = require('child_process').execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { /* no npm */ }
  const tries = [
    process.env.PW_CORE,
    path.join(process.cwd(), 'node_modules/playwright-core'),
    path.join(process.cwd(), 'node_modules/playwright'),
    globalRoot && path.join(globalRoot, 'playwright-core'),
    globalRoot && path.join(globalRoot, 'playwright'),
    'playwright-core',
    'playwright',
  ].filter(Boolean);
  for (const t of tries) { try { return require(t); } catch (e) { /* next */ } }
  // last resort: any project one level below the working directory that already has Playwright
  try {
    for (const d of fs.readdirSync(process.cwd())) {
      for (const m of ['playwright-core', 'playwright']) {
        const p = path.join(process.cwd(), d, 'node_modules', m);
        if (fs.existsSync(path.join(p, 'package.json'))) { try { return require(p); } catch (e) { /* next */ } }
      }
    }
  } catch (e) { /* unreadable */ }
  throw new Error('playwright-core not found. Set PW_CORE=/path/to/node_modules/playwright-core (any project that has it will do).');
}

function findExe() {
  if (process.env.PW_EXE) return process.env.PW_EXE;
  const home = os.homedir();
  const inner = [
    'chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell', 'chrome-headless-shell-linux/chrome-headless-shell',
    'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux/chrome',
  ];
  for (const base of [path.join(home, 'Library/Caches/ms-playwright'), path.join(home, '.cache/ms-playwright')]) {
    if (!fs.existsSync(base)) continue;
    const dirs = fs.readdirSync(base).filter((d) => /^chromium(_headless_shell)?-\d+$/.test(d))
      .sort((a, b) => parseInt(b.split('-').pop(), 10) - parseInt(a.split('-').pop(), 10));
    for (const d of dirs) for (const i of inner) { const p = path.join(base, d, i); if (fs.existsSync(p)) return p; }
  }
  return undefined; // let Playwright use its own default
}

exports.launch = async (opts = {}) => {
  const { chromium } = findCore();
  const exe = findExe();
  return chromium.launch({ headless: true, ...(exe ? { executablePath: exe } : {}), ...opts });
};

// tiny flag parser: --w 1440 --tag d --coda  ->  { w: '1440', tag: 'd', coda: true, _: [positional] }
exports.args = (argv = process.argv.slice(2)) => {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) { const k = a.slice(2); const v = argv[i + 1]; if (v === undefined || v.startsWith('--')) o[k] = true; else { o[k] = v; i++; } }
    else o._.push(a);
  }
  return o;
};
