// Heuristic inventory for migration: inspect each hit before assigning a stable ID.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const candidates = /[áéíóúüñÁÉÍÓÚÜÑ¿¡]|>\s*[A-Za-z][\w ]+\s*</u;
function scan(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes: true}).sort((a,b)=>a.name.localeCompare(b.name))) {
    const file=path.join(dir,entry.name);
    if (entry.isDirectory()) { if(entry.name!=='locales') scan(file); continue; }
    if (!/\.(ts|tsx|html|css)$/.test(entry.name)) continue;
    fs.readFileSync(file,'utf8').split(/\r?\n/).forEach((line,i)=>{
      const text=line.trim();
      if (text && !text.startsWith('//') && !text.startsWith('*') && candidates.test(text)) {
        console.log([path.relative(root,file).replaceAll('\\','/'),i+1,text.replaceAll('\t',' ')].join('\t'));
      }
    });
  }
}
scan(path.join(root,'src'));
