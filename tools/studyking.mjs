import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, cpSync, mkdtempSync, rmSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = '/public/studyking/';
export default function studyking() {
  return {
    name: 'studyking',
    hooks: {
      'astro:build:done': ({ dir }) => buildDemo(fileURLToPath(dir)),
    },
  };
}

function buildDemo(output) {
  const [commit, tree] = readFileSync('studyking.lock', 'utf8').trim().split('\n');
  if (![commit, tree].every(value => /^[a-f0-9]{40}$/.test(value))) throw Error('Invalid StudyKing revision');
  const repo = mkdtempSync(join(tmpdir(), 'studyking-'));
  const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();
  try {
    git('init', '-q');
    git('remote', 'add', 'origin', 'https://github.com/TomiWebPro/StudyKing.git');
    git('fetch', '--depth=1', '--filter=blob:none', 'origin', commit);
    if (git('rev-parse', 'FETCH_HEAD:website') !== tree) throw Error('StudyKing website tree mismatch');
    git('sparse-checkout', 'set', '--no-cone', '/website/');
    git('checkout', '--detach', 'FETCH_HEAD');
    const options = { cwd: join(repo, 'website'), stdio: 'inherit' };
    execFileSync('npm', ['ci', '--no-audit', '--no-fund'], options);
    execFileSync('npm', ['run', 'build', '--', '--site', 'https://tomiweb.pro', '--base', base], options);
    const dist = join(options.cwd, 'dist');
    // Astro prefixes bundled assets, but leaves literal root links unchanged.
    for (const file of readdirSync(dist, { recursive: true })) {
      if (!file.endsWith('.html')) continue;
      const path = join(dist, file);
      const html = readFileSync(path, 'utf8')
        .replace(/((?:href|src)=")\/(?!\/|public\/studyking\/)/g, '$1' + base)
        .replace(/(property="og:image" content=")\/?assets\//g, '$1https://tomiweb.pro' + base + 'assets/');
      writeFileSync(path, html);
    }
    const target = join(output, base);
    cpSync(dist, target, { recursive: true });
    writeFileSync(join(target, 'source.txt'), tree + '\n');
  } finally {
    rmSync(repo, { recursive: true, force: true });
  }
}
