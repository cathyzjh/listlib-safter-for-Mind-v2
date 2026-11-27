// Record exactly which source and output bytes belong to this build.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.resolve(__dirname, '..');
const config = require('../extension/public/config.json');
const build = path.join(root, 'build', `ext-${config.author}-${config.id}@${config.version}`);
function walk(dir, prefix = '') {
  return fs.readdirSync(dir, {withFileTypes:true}).flatMap(entry => {
    const name = prefix + entry.name;
    return entry.isDirectory() ? walk(path.join(dir,entry.name), name+'/') : [name];
  }).sort();
}
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const sources = ['package.json','package-lock.json','webpack.config.js','.babelrc',
  'scripts/build-l10n.js','scripts/supported-locales.js','scripts/record-build.cjs',
  ...walk(path.join(root,'extension')).map(p=>'extension/'+p),
  ...walk(path.join(root,'utils')).map(p=>'utils/'+p)].sort();
const manifest = {
  sourceSha256: Object.fromEntries(sources.map(p=>[p,hash(path.join(root,p))])),
  outputSha256: Object.fromEntries(walk(build).filter(p=>p!=='_build-manifest.json').map(p=>[p,hash(path.join(build,p))]))
};
fs.writeFileSync(path.join(build,'_build-manifest.json'), JSON.stringify(manifest,null,2)+'\n');
console.log('Recorded source/output hashes for version '+config.version);
