import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SourceTextModule } from 'node:vm';
import { appVersion } from './dist/version-history.js';

const manifest=JSON.parse(readFileSync(new URL('./package.json',import.meta.url),'utf8'));
if(manifest.version!==appVersion)throw new Error('Update package.json and the latest version history entry together.');

const root = new URL('./', import.meta.url);
const dist = new URL('./dist/', import.meta.url);
const browserModules = new Map();
let checked = 0;
for(const file of readdirSync(dist,{withFileTypes:true})){
  if(!file.isFile()||!/\.m?js$/.test(file.name))continue;
  const url=new URL(file.name,dist);
  browserModules.set(url.href,new SourceTextModule(readFileSync(url,'utf8'),{identifier:url.href}));
}
for(const module of browserModules.values()){
  const imports=module.moduleRequests?.map(item=>item.specifier)??module.dependencySpecifiers;
  for(const specifier of imports){
    if(!specifier.startsWith('.')||!browserModules.has(new URL(specifier,module.identifier).href)){
      const name=new URL(module.identifier).pathname.split('/').at(-1);
      throw new Error(`dist/${name} imports missing browser module ${specifier}.`);
    }
  }
}
for(const [,path] of readFileSync(new URL('index.html',dist),'utf8').matchAll(/\b(?:src|href)="(\.\/[^"]+)"/g)){
  if(!existsSync(new URL(path,dist)))throw new Error(`dist/index.html refers to missing asset ${path}.`);
}
if(!process.argv.includes('--browser-only')){
  for(const file of readdirSync(root,{withFileTypes:true})){
    if(!file.isFile()||!/\.[cm]?js$/.test(file.name))continue;
    execFileSync(process.execPath,['--check',fileURLToPath(new URL(file.name,root))],{stdio:'inherit'});
    checked++;
  }
}
console.log(`Checked ${browserModules.size} browser modules and their imports, local app assets, and ${checked} Node scripts.`);
