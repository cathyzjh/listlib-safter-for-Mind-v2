#!/usr/bin/env python3
"""Exercise valid, stale, tampered and incomplete developer builds in isolation."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import shutil
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('packager',ROOT/'scripts/package.py')
packager=importlib.util.module_from_spec(spec);spec.loader.exec_module(packager)
config=json.loads((ROOT/'extension/public/config.json').read_text())
NAME=f"ext-{config['author']}-{config['id']}@{config['version']}"

class PackageTests(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory(prefix='listlib-v2-package-')
        self.root=Path(self.temp.name)
        manifest=json.loads((ROOT/'build'/NAME/'_build-manifest.json').read_text())
        for name in manifest['sourceSha256']:
            target=self.root/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/name,target)
        shutil.copytree(ROOT/'build'/NAME,self.root/'build'/NAME)
        packager.ROOT=self.root
    def tearDown(self):
        packager.ROOT=ROOT;self.temp.cleanup()
    def package(self):
        with contextlib.redirect_stdout(io.StringIO()):return packager.package(self.root/'artifacts')
    def test_valid_and_repeatable(self):
        a=self.package();expected=a.read_bytes();self.assertEqual(self.package().read_bytes(),expected)
        self.assertTrue(a.with_suffix('.zip.sha256').exists())
    def test_stale_source_rejected(self):
        p=self.root/'extension/func.js';p.write_text(p.read_text()+'\n// new source\n')
        with self.assertRaisesRegex(ValueError,'source changed'):self.package()
    def test_tampered_output_rejected(self):
        p=self.root/'build'/NAME/'main.js';p.write_text(p.read_text()+'\n// modified build\n')
        with self.assertRaisesRegex(ValueError,'build files missing or modified'):self.package()
    def test_missing_output_rejected(self):
        (self.root/'build'/NAME/'main.js').unlink()
        with self.assertRaisesRegex(ValueError,'build files missing or modified'):self.package()

if __name__=='__main__':unittest.main()
