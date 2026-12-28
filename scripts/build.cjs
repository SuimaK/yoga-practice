const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
cp.execFileSync(process.execPath,['scripts/build-data.cjs'],{stdio:'inherit'});
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)])}
const migration=require('./sw-migration.cjs'),runtime=require('./sw-runtime.cjs');
const files=walk('dist').filter(f=>!f.endsWith('/sw.js')).sort(),hash=crypto.createHash('sha256');
hash.update(fs.readFileSync(__filename)).update(migration).update(runtime);
for(const file of files)hash.update(file).update(fs.readFileSync(file));
const revision=hash.digest('hex').slice(0,16),resources=['./',...files.map(f=>'./'+path.relative('dist',f).replaceAll(path.sep,'/'))];
fs.writeFileSync('dist/sw.js',`// Generated from resource content and worker source hashes.\nconst CACHE='yoga-${revision}';const RESOURCES=${JSON.stringify(resources)};\n${migration}\n${runtime}`);
console.log('Build revision:',revision);
