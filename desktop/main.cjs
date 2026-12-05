const { app, BrowserWindow, Menu, dialog, protocol, net, session } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { SAVE_KEY, MAX_SAVE_BYTES, validateSave } = require('./save.cjs');

const origin = 'h2o://game';
const dist = path.join(__dirname, 'dist');
const profile = path.join(app.getPath('appData'), 'H2O.AI');
require('node:fs').mkdirSync(profile, { recursive: true });
app.setPath('userData', profile);
app.setAppUserModelId('com.h2oai.game');
protocol.registerSchemesAsPrivileged([{
  scheme: 'h2o',
  privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true }
}]);

let win;
let saveBusy = false;
const atMenu = 'document.querySelector("[data-h2o-screen]")?.dataset.h2oScreen === "MAIN_MENU"';
const key = JSON.stringify(SAVE_KEY);

async function readMainMenuSave() {
  const result = await win.webContents.executeJavaScript(
    `({ atMenu: ${atMenu}, raw: localStorage.getItem(${key}) })`
  );
  if (!result.atMenu) throw new Error('Vuelve al menú principal del juego antes de gestionar partidas.');
  return result.raw;
}

async function withSaveAction(action) {
  if (saveBusy || !win || win.isDestroyed()) return;
  saveBusy = true;
  try { await action(); }
  catch (error) { dialog.showErrorBox('H2O.AI · Partida', error.message); }
  finally { saveBusy = false; }
}

async function exportSave() {
  const raw = await readMainMenuSave();
  if (!raw) throw new Error('No hay una partida guardada.');
  validateSave(raw);
  const selected = await dialog.showSaveDialog(win, {
    title: 'Exportar partida H2O.AI',
    defaultPath: 'H2O-partida.json',
    filters: [{ name: 'Partida JSON', extensions: ['json'] }]
  });
  if (!selected.canceled && selected.filePath) {
    await fs.writeFile(selected.filePath, raw, 'utf8');
  }
}

async function importSave() {
  const previous = await readMainMenuSave();
  const selected = await dialog.showOpenDialog(win, {
    title: 'Importar partida H2O.AI',
    properties: ['openFile'],
    filters: [{ name: 'Partida JSON', extensions: ['json'] }]
  });
  if (selected.canceled) return;
  const filename = selected.filePaths[0];
  if ((await fs.stat(filename)).size > MAX_SAVE_BYTES) throw new Error('El archivo supera 1 MiB.');
  const raw = validateSave((await fs.readFile(filename, 'utf8')).replace(/^\uFEFF/, ''));
  if (previous !== null) {
    const answer = await dialog.showMessageBox(win, {
      type: 'warning', buttons: ['Cancelar', 'Importar'], defaultId: 0, cancelId: 0,
      message: 'Se sustituirá la partida de escritorio.',
      detail: 'Se conservará automáticamente una copia de la partida anterior.'
    });
    if (answer.response !== 1) return;
    const backups = path.join(profile, 'backups');
    await fs.mkdir(backups, { recursive: true });
    await fs.writeFile(path.join(backups, `partida-${Date.now()}.json`), previous, { encoding: 'utf8', flag: 'wx' });
  }
  // Recomprueba el menú y el guardado justo antes de escribir; no se modifica
  // una partida que haya avanzado mientras el selector de archivos estaba abierto.
  const changed = await win.webContents.executeJavaScript(`(() => {
    if (!(${atMenu}) || localStorage.getItem(${key}) !== ${JSON.stringify(previous)}) return false;
    localStorage.setItem(${key}, ${JSON.stringify(raw)});
    return true;
  })()`);
  if (!changed) throw new Error('La partida cambió durante la importación. Inténtalo desde el menú principal.');
  await session.defaultSession.flushStorageData();
  win.reload();
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 600,
    show: false, title: 'H2O.AI', autoHideMenuBar: true,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.webContents.on('will-redirect', event => event.preventDefault());
  win.once('ready-to-show', () => { win.maximize(); win.show(); });
  win.on('closed', () => { win = null; });
  win.loadURL(origin + '/').catch(error => {
    dialog.showErrorBox('H2O.AI', 'No se pudo abrir el juego: ' + error.message);
    app.quit();
  });
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => {
    // Protocolo fijo: las partidas no dependen del puerto ni de la carpeta del EXE.
    protocol.handle('h2o', request => {
      const url = new URL(request.url);
      if (url.host !== 'game' || !['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 403 });
      let name;
      try { name = decodeURIComponent(url.pathname).replace(/^\/+/, '') || 'index.html'; }
      catch { return new Response(null, { status: 400 }); }
      if (name.includes('\\') || name.includes(':') || name.includes('\0')) return new Response(null, { status: 403 });
      const file = path.resolve(dist, name);
      const relative = path.relative(dist, file);
      if (!relative || relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) {
        return new Response(null, { status: 403 });
      }
      return net.fetch(pathToFileURL(file).href);
    });
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    session.defaultSession.setPermissionCheckHandler(() => false);
    // No se necesitan servicios remotos para el juego de escritorio.
    session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (_details, callback) => callback({ cancel: true }));
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Partida', submenu: [
        { label: 'Exportar partida…', click: () => withSaveAction(exportSave) },
        { label: 'Importar partida…', click: () => withSaveAction(importSave) },
        { type: 'separator' }, { role: 'quit', label: 'Salir' }
      ] },
      { label: 'Pantalla', submenu: [{ role: 'togglefullscreen', label: 'Pantalla completa', accelerator: 'F11' }] }
    ]));
    createWindow();
  }).catch(error => { dialog.showErrorBox('H2O.AI', error.message); app.quit(); });
  app.on('window-all-closed', () => app.quit());
}
