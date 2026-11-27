#!/usr/bin/env python3
"""Check the actual V2 build, its generated C++, and core runtime regressions."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import sys
ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--node', default=os.environ.get('NODE', 'node'))
parser.add_argument('--cxx', default=os.environ.get('CXX', shutil.which('clang++') or 'g++'))
parser.add_argument('--no-sanitizers', action='store_true')
args = parser.parse_args()
def run(command): subprocess.run([str(x) for x in command], check=True, cwd=ROOT)
with tempfile.TemporaryDirectory(prefix='listlib-v2-check-') as temp:
    temp = Path(temp)
    flags = ['-std=c++11', '-fno-exceptions', '-Wall', '-Wextra', '-Werror', '-g',
             '-I', ROOT/'tests', '-I', ROOT/'extension/public/libraries/listlib']
    if not args.no_sanitizers: flags += ['-fsanitize=address,undefined', '-fno-omit-frame-pointer']
    run([args.cxx, *flags, ROOT/'tests/test_listlib.cpp', '-o', temp/'test_listlib'])
    run([temp/'test_listlib'])
    run([args.node, ROOT/'tests/test_extension.cjs', temp/'generated.cpp'])
    run([args.cxx, *flags, '-fsyntax-only', temp/'generated.cpp'])
run([sys.executable, ROOT/'tests/test_package.py'])
print('PASS: all V2 host checks; actual Mind+ V2 import/board upload still requires validation')
