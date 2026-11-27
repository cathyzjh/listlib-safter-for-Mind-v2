#!/usr/bin/env python3
"""Verify a fresh V2 build and create the official-style developer ZIP."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import zipfile
ROOT = Path(__file__).resolve().parents[1]
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def package(output):
    config=json.loads((ROOT/'extension/public/config.json').read_text())
    if not re.fullmatch(r'\d+\.\d+\.\d+',config['version']): raise ValueError('invalid version')
    for field in ['id','author']:
        if not re.fullmatch(r'[A-Za-z0-9]+',config[field]): raise ValueError('invalid '+field)
    name=f"ext-{config['author']}-{config['id']}@{config['version']}"
    build=ROOT/'build'/name
    manifest=json.loads((build/'_build-manifest.json').read_text())
    source=['package.json','package-lock.json','webpack.config.js','.babelrc',
        'scripts/build-l10n.js','scripts/supported-locales.js','scripts/record-build.cjs']
    source += [str(p.relative_to(ROOT)) for d in ['extension','utils'] for p in (ROOT/d).rglob('*') if p.is_file()]
    current={p:digest(ROOT/p) for p in sorted(source)}
    if current!=manifest['sourceSha256']: raise ValueError('source changed: run npm run build again')
    runtime={str(p.relative_to(build)):digest(p) for p in build.rglob('*') if p.is_file() and p.name!='_build-manifest.json'}
    if runtime!=manifest['outputSha256']: raise ValueError('build files missing or modified: rebuild')
    if json.loads((build/'config.json').read_text())!=config: raise ValueError('build config mismatch')
    for required in ['main.js','config.json','cover.png','libraries/listlib/listlib.h','libraries/listlib/library.properties']:
        if required not in runtime: raise ValueError('missing '+required)
    if (build/'libraries/listlib/listlib.h').read_bytes()!=(ROOT/'extension/public/libraries/listlib/listlib.h').read_bytes():
        raise ValueError('runtime header does not match source')
    output.mkdir(parents=True,exist_ok=True)
    archive=output/(name+'.zip')
    payload={f'{name}/{p.relative_to(build)}':p.read_bytes() for p in build.rglob('*') if p.is_file()}
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for filename,data in sorted(payload.items()):
            info=zipfile.ZipInfo(filename,date_time=(2026,1,1,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED;info.external_attr=0o100644<<16
            z.writestr(info,data)
    with zipfile.ZipFile(archive) as z:
        if z.testzip() is not None: raise ValueError('archive CRC check failed')
        if set(z.namelist())!=set(payload): raise ValueError('archive inventory mismatch')
        for filename,data in payload.items():
            if z.read(filename)!=data: raise ValueError('archive mismatch: '+filename)
    archive.with_suffix('.zip.sha256').write_text(f'{digest(archive)}  {archive.name}\n')
    print(f'PASS: verified V2 build {config["version"]}, {len(payload)} files\n{archive}\nUnzip and load: {name}/config.json')
    return archive
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--output-dir',type=Path,default=ROOT/'artifacts')
    package(parser.parse_args().output_dir.resolve())
