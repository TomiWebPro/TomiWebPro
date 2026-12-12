#!/usr/bin/env python3
"""Compatibility entry point for Astro builds; --check compares a clean build."""
import filecmp
import pathlib
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent

def files(root):
    return {p.relative_to(root) for p in root.rglob('*') if p.is_file()}

def main():
    if sys.argv[1:] not in ([], ['--check']):
        print('usage: python3 tools/build.py [--check]', file=sys.stderr)
        return 2
    if not sys.argv[1:]:
        return subprocess.call(['npm', 'run', 'build'], cwd=ROOT)
    with tempfile.TemporaryDirectory(prefix='tomiweb-astro-') as tmp:
        output = pathlib.Path(tmp) / 'site'
        result = subprocess.call(['npm', 'run', 'build', '--', '--outDir', str(output)], cwd=ROOT)
        if result:
            return result
        actual = ROOT / 'site'
        expected_files, actual_files = files(output), files(actual)
        # Astro leaves these internal manifests in a CLI-overridden outDir.
        expected_files -= {pathlib.Path('content-assets.mjs'), pathlib.Path('content-modules.mjs')}
        different = sorted(expected_files ^ actual_files)
        different += [p for p in sorted(expected_files & actual_files)
                      if not filecmp.cmp(output / p, actual / p, shallow=False)]
        if different:
            print('FAIL: site differs from a clean Astro build:', *different[:30], sep='\n  ')
            return 1
    print('OK: ./site matches a clean Astro build')
    return 0

if __name__ == '__main__':
    sys.exit(main())
