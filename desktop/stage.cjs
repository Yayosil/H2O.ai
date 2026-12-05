const fs = require('node:fs');
const path = require('node:path');

const source = path.resolve(__dirname, '../dist');
const target = path.join(__dirname, 'dist');
if (!fs.existsSync(path.join(source, 'index.html'))) {
  throw new Error('Falta el build de producción de H2O.');
}
fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(source, target, { recursive: true });
console.log('Build de producción preparado para Windows.');
