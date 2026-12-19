# Demo de Windows x64 · Villa Cuenca

La entrega jugable del repositorio es **Demo-Windows/H2O.exe**. Cierra el juego antes del pull y conserva la carpeta completa. El ejecutable Win32 usa WebView2 Evergreen con archivos locales de Datos, sin servidor ni navegador externo. Consulta Demo-Windows/LEEME.txt para jugar y compartir.

## Actualizar una entrega autorizada desde Linux

En la raíz, después de `npm ci`, pruebas, lint y build:

- Si no cambió la ventana nativa, ejecuta `bash desktop/compilar-demo-win.sh --solo-datos`. Comprueba que existen el ejecutable, la DLL y sus licencias, genera en modo demo y reemplaza Datos completo, sin mezclar hashes antiguos.
- Si cambió desktop/villa-win.c, el icono o la versión del SDK, ejecuta `bash desktop/compilar-demo-win.sh` con Zig 0.13, curl, unzip e ImageMagick. Se verifica el SDK fijado antes de compilar.

Revisa altas y bajas de archivos en Demo-Windows, especialmente los recursos nuevos de public. Prueba partida nueva y continuación. No distribuyas dist ni el ejecutable aislado.

---

## Archivo histórico: candidata Electron 0.3.1 (no es la demo actual)

La aplicación usa el mismo build de producción y assets del navegador, en un runtime
de Electron/Chromium incluido en el instalador. No ejecuta Vite ni requiere que
el jugador instale Node. No cambia las reglas, la cámara ni la calidad gráfica.

## Generar el instalador x64 en Windows (desarrollo)
Desde la raíz del repositorio, con Node 24 y PowerShell:

```powershell
npm.cmd ci
npm.cmd --prefix desktop ci
npm.cmd --prefix desktop run dist:win
```

En Windows, el instalador NSIS se genera en `desktop/release/H2O.AI-0.3.1-Windows-x64.exe`.
Para abrir una compilación local sin instalar: `npm.cmd --prefix desktop run start`.
Los instaladores de desarrollo no están firmados; Windows puede mostrar un aviso
de editor desconocido. No distribuir como lanzamiento público hasta firmar y
verificar el instalador. No desactivar las protecciones de Windows.

## Guardados
- El perfil de escritorio es independiente del navegador: `%APPDATA%\H2O.AI`.
- Origen interno fijo `h2o://game`; conserva la clave de guardado anterior y el
  esquema de parcelas, obstáculos y misiones. No depende de la carpeta del EXE.
- Para migrar el archivo JSON de la partida original, abrir la aplicación en su
  menú principal, pulsar Alt para mostrar el menú nativo y elegir **Partida →
  Importar partida…**. Seleccionar el JSON de respaldo y luego elegir Continuar.
- **Partida → Exportar partida…** permite guardar una copia en cualquier carpeta.
  Volver al menú del juego antes de importar o exportar. Si ya hay partida,
  la importación requiere confirmación y guarda la anterior en
  `%APPDATA%\H2O.AI\backups`.
- La desinstalación conserva los datos de usuario por defecto. Mantener igualmente
  copias JSON externas antes de actualizar o desinstalar.
- Alt muestra la barra nativa; F11 alterna la pantalla completa.

## Estado
Candidata de empaquetado, no una publicación certificada. La medición física de
59,75 FPS pertenece al navegador, no a este runtime. No se han alterado los
recursos gráficos ni se presenta una nueva medición de rendimiento. Queda pendiente
la apertura/instalación en Windows, la actualización encima de una instalación
anterior y la comprobación en esa aplicación de nueva partida y partida importada.

### Empaquetado desde Linux (candidato portable)
Se pudo generar la carpeta Windows x64 `release/win-unpacked` y comprobar que
`resources/app.asar` contiene el lanzador, el build y los recursos. El paso final
de NSIS necesitó Wine, que no estaba instalado en el entorno Linux; no se debe
utilizar el EXE incompleto de NSIS. La carpeta completa puede comprimirse como ZIP
portable: extraer todo, abrir `H2O.AI.exe`, no ejecutar desde dentro del ZIP.
Esta edición también usa el perfil estable y no necesita navegador ni Node.
La ejecución en un Windows físico queda por comprobar.
