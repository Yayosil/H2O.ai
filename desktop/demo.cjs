// npm run build -- --mode demo, then node desktop/demo.cjs <node.exe> <output directory>
const fs=require('node:fs'),path=require('node:path');
const [runtime,out]=process.argv.slice(2);
if(!runtime||!out||fs.existsSync(out))throw Error('Supply a Windows x64 Node runtime and a new output folder.');
const src=path.resolve(__dirname,'../dist'),data=path.join(out,'Datos');
const js=fs.readdirSync(path.join(src,'assets')).filter(x=>x.endsWith('.js')).map(x=>fs.readFileSync(path.join(src,'assets',x),'utf8')).join('');
if(!js.includes('VILLA CUENCA · DEMO')||/datacenter_h2o|DEV · H2O|Edición clásica/.test(js))throw Error('Expected player-only build.');
fs.mkdirSync(data,{recursive:true});
fs.cpSync(src,path.join(data,'dist'),{recursive:true,filter:f=>!/(datacenter_h2o\.html|extraction-turbine\.png|extraction-manual-motion\.png|extraction-manual\.png|\.map)$/.test(f)});
fs.copyFileSync(runtime,path.join(data,'node.exe'));
fs.writeFileSync(path.join(data,'villa.cjs'),fs.readFileSync(path.join(__dirname,'entrada/servidor.cjs'),'utf8').replace('port=43176','port=43219'));
fs.writeFileSync(path.join(out,'JUGAR.cmd'),'@echo off\r\ntitle H2O.AI - Villa Cuenca\r\ncd /d "%~dp0Datos"\r\n".\\node.exe" villa.cjs\r\nif errorlevel 1 pause\r\n');
fs.writeFileSync(path.join(out,'LEEME.txt'),`H2O.AI  |  Villa Cuenca  |  Demo para Windows x64

Extrae el ZIP completo y abre JUGAR.cmd. No necesitas instalar Node, Git ni paquetes.
El juego abre el navegador predeterminado. Recomendamos Edge o Chrome.
Si no se abre, visita http://127.0.0.1:43219/ mientras la ventana esté abierta.
No cierres la ventana de la consola durante la partida.
La partida se guarda en ese navegador y perfil. Evita las ventanas privadas.
Para salir, vuelve al menú y cierra la pestaña y la consola.

Usa WASD, flechas o clic para desplazarte. Sigue la libreta.
Espacio revela el texto y avanza. Esc cierra diálogos o abre opciones.
En opciones puedes ajustar efectos, música y el límite de 30/60 FPS.

Licencias del entorno de ejecución: Datos\\node.exe --license
`.replaceAll('\n','\r\n'));
const notices=['react','react-dom','lucide-react','motion','@fontsource/ibm-plex-mono','@fontsource/chakra-petch','@fontsource/press-start-2p','@fontsource/vt323'];
fs.writeFileSync(path.join(data,'Licencias.txt'),notices.map(n=>{const folder=path.join(__dirname,'../node_modules',n),file=fs.readdirSync(folder).find(x=>/^license/i.test(x));return n+'\n'+fs.readFileSync(path.join(folder,file),'utf8')}).join('\n\n'));
