/* Test the actual webpack bundle and compare its generators with the V1 snapshot. */
const assert = require('assert').strict;
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const config = require('../extension/public/config.json');
const builtDir = path.join(root, 'build', `ext-${config.author}-${config.id}@${config.version}`);
const built = require(path.join(builtDir, 'main.js'));
const Extension = built.default || built;
assert.equal(typeof Extension, 'function');
const extension = new Extension({}, 'test-instance');
const funcs = extension.getCodePrimitives();
const snapshot = require('./fixtures/v1-blocks.json');
const sourceDefinition = require('../extension/blocks.json');
assert.deepEqual(sourceDefinition, snapshot, 'V1 argument/shape contract changed');
assert.equal(snapshot.length, 42);
const v1 = fs.readFileSync(path.join(__dirname, 'fixtures/v1-main.ts'), 'utf8');
// The fixture uses only a namespace, enum, and simple type annotations.
let legacy = v1.slice(v1.indexOf('function nameCode'));
legacy = legacy.replace(/namespace listlib_safter\s*\{/, '').replace(/export function/g, 'function').replace(/:\s*(any|string)\b/g, '');
legacy = legacy.slice(0, legacy.lastIndexOf('}'));
let legacyCommands = [];
const sandbox = {Generator: {addInclude() {}, addCode(code) {legacyCommands.push(code);}}};
vm.createContext(sandbox);
vm.runInContext(legacy, sandbox);
let includes = [];
const generator = {ORDER_ATOMIC: 0, addInclude(id, code) {includes.push([id, code]);}};
let comparisons = 0;
const cpp = ['#include "listlib.h"', 'void generatedBlockCoverage() {', 'String nameVariable("n");'];
for (const locale of ['en', 'zh-cn', 'zh-tw', 'unsupported']) {
  extension.setLocale(locale);
  const info = extension.getInfo();
  assert.equal(info.blocks.length, 42);
  assert.equal(new Set(info.blocks.map(b => b.opcode)).size, 42);
  assert.ok(info.name && !info.name.startsWith('extension.'));
  assert.ok(info.blockIconURI.startsWith('data:image/'));
  assert.ok(info.menuIconURI.startsWith('data:image/'));
  assert.deepEqual(info.menus.statistics.items.map(i => i.value), ['sum','max','min','avg']);
  for (let n = 0; n < info.blocks.length; ++n) {
    const block = info.blocks[n], contract = snapshot[n];
    assert.equal(block.opcode, contract.opcode);
    assert.equal(block.blockType, contract.kind === 'boolean' ? 'Boolean' : contract.kind);
    assert.equal(typeof funcs[block.opcode], 'function');
    assert.deepEqual(Object.keys(block.arguments), Object.keys(contract.arguments));
    assert.deepEqual([...block.text.matchAll(/\[([A-Z]+)\]/g)].map(m=>m[1]).sort(), Object.keys(block.arguments).sort());
    if (contract.kind !== 'command') assert.ok(block.outputTypes[0]);
    for (const [key,arg] of Object.entries(block.arguments)) {
      const expected = contract.arguments[key];
      assert.equal(arg.type, expected.type === 'number' ? 'number' : 'string');
      assert.equal(arg.defaultValue, expected.default);
    }
  }
}
for (const contract of snapshot) {
  const cases = [
    {},
    {NAME:'nameVariable', SRC:'nameVariable', DST:'String("copy")'},
    {NAME:'"中文\\\"\\\\\\n名"', SRC:'"source"', DST:'"target"'}
  ];
  if (contract.opcode === 'statNum') for (const st of ['sum','max','min','avg','0','1','2','3','LISTLIB_SAFER_STATTYPE.max']) cases.push({ST:st});
  for (const changes of cases) {
    const parameter = {};
    for (const [key,arg] of Object.entries(contract.arguments)) {
      const value = arg.type === 'number' || arg.type === 'dropdown' ? String(arg.default) : JSON.stringify(arg.default);
      parameter[key] = {code: Object.prototype.hasOwnProperty.call(changes,key) ? changes[key] : value};
    }
    legacyCommands = []; includes = [];
    const expectedResult = sandbox[contract.opcode](parameter, null);
    const expected = expectedResult === undefined ? legacyCommands.join('\n') : expectedResult;
    const result = funcs[contract.opcode](generator, null, parameter);
    assert.deepEqual(includes, [['listlib', '#include <listlib.h>']]);
    if (contract.kind === 'command') {
      assert.equal(typeof result, 'string'); assert.ok(result.endsWith(';\n'));
      assert.equal(result.trim(), expected.trim(), contract.opcode);
      cpp.push(result);
    } else {
      assert.equal(result.length, 2); assert.equal(result[1], generator.ORDER_ATOMIC);
      assert.equal(result[0], expected, contract.opcode);
      cpp.push(`(void)(${result[0]});`);
    }
    ++comparisons;
  }
}
assert.deepEqual(funcs.lastError(generator, null, {}), ['ListLib::lastError()', 0]);
cpp.push('}');
fs.writeFileSync(process.argv[2] || path.join(root, 'build', 'generated-coverage.cpp'), cpp.join('\n'));
const packagedConfig = JSON.parse(fs.readFileSync(path.join(builtDir,'config.json')));
assert.deepEqual(packagedConfig, config);
assert.equal(config.compatibilityId, 'cathyzjh-listlib_safter-thirdex');
assert.ok(/^[A-Za-z0-9]+$/.test(config.id));
assert.deepEqual(config.supportArch, []);
assert.ok(config.supportDevices['dev-DFRobot-unihikerK10']);
assert.ok(config.supportDevices['dev-DFRobot-Esp32']);
assert.ok(fs.existsSync(path.join(builtDir,'libraries/listlib/listlib.h')));
console.log(`PASS: actual V2 bundle, 42 blocks, ${comparisons} V1/V2 generator comparisons, translations and migration metadata`);
