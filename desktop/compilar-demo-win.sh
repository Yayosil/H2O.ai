#!/usr/bin/env bash
# From a Linux checkout with npm ci, Zig 0.13, curl, unzip, ImageMagick.
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npm run build -- --mode demo
curl -fsSL https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg -o "$tmp/sdk.zip"
echo "ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74  $tmp/sdk.zip" | sha256sum -c -
unzip -p "$tmp/sdk.zip" build/native/include/WebView2.h | sed 's/"EventToken.h"/"eventtoken.h"/' > "$tmp/WebView2.h"
unzip -p "$tmp/sdk.zip" runtimes/win-x64/native/WebView2Loader.dll > "$tmp/WebView2Loader.dll"
convert public/art/reboot/hud-water.png -background none -gravity center -resize 64x64 -extent 64x64 -define icon:auto-resize=64,48,32,16 "$tmp/villa.ico"
echo "1 ICON \"$tmp/villa.ico\"" > "$tmp/villa.rc"
zig rc /fo "$tmp/villa.res" -- "$tmp/villa.rc"
zig cc -target x86_64-windows-gnu -O2 -municode -Wl,--subsystem,windows -I"$tmp" desktop/villa-win.c "$tmp/villa.res" -o "$tmp/H2O.exe" -lgdi32 -lole32 -luser32 -lshell32 -lshlwapi -luuid -s
cp -r dist "$tmp/Datos"
rm -f "$tmp/Datos/datacenter_h2o.html" "$tmp/Datos/art/reboot/"extraction-{manual,manual-motion,turbine}.png
mkdir -p Demo-Windows/Licencias
for n in LICENSE NOTICE; do unzip -p "$tmp/sdk.zip" "$n.txt" > "Demo-Windows/Licencias/WebView2-$n.txt"; done
rm -rf Demo-Windows/Datos
cp -r "$tmp/Datos" "$tmp/H2O.exe" "$tmp/WebView2Loader.dll" Demo-Windows/
