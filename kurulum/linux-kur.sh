#!/usr/bin/env bash
# Arch Linux: builds Çalışma arkadaşı from this folder, installs it for this user and starts it.
# The app adds itself to the desktop's autostart when it runs (start_with_windows, main.rs).
#   ./kurulum/linux-kur.sh                       build, install, start
#   ./kurulum/linux-kur.sh ~/Downloads/ilerleme.json   the same, and bring in the progress saved on Windows (Ayarlar → İlerlemeyi kaydet)
# Works on any X11 desktop. On Wayland it runs under XWayland: only X11 windows can be seen and walked on there.
set -euo pipefail
cd "$(dirname "$0")/.."

# 1. what it needs: the build tools and WebKitGTK (Tauri), the tray (appindicator), and for the music playerctl + pactl/parec
rust=rust; command -v cargo >/dev/null && rust= # rustup already gives cargo; the rust package would clash with it
sudo pacman -S --needed --noconfirm base-devel $rust nodejs npm webkit2gtk-4.1 libayatana-appindicator librsvg openssl \
  playerctl libpulse

# 2. build (no package: the binary is enough)
npm install
npx tauri build --no-bundle

# 3. close the running copy, put the new one in ~/.local/bin, and a menu entry
pkill -f "^$HOME/.local/bin/calisma-arkadasi" 2>/dev/null || true # not -x: Linux cuts process names to 15 letters
sleep 1
install -Dm755 "${CARGO_TARGET_DIR:-src-tauri/target}/release/calisma-arkadasi" "$HOME/.local/bin/calisma-arkadasi"
install -Dm644 src-tauri/icons/128x128.png "$HOME/.local/share/icons/hicolor/128x128/apps/calisma-arkadasi.png"
mkdir -p "$HOME/.local/share/applications"
cat > "$HOME/.local/share/applications/calisma-arkadasi.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=Çalışma arkadaşı
Exec=$HOME/.local/bin/calisma-arkadasi
Icon=calisma-arkadasi
Categories=Utility;
DESK

# 4. the progress to bring in, only once (the app renames it to ilerleme.json.alindi when it has read it)
data="${XDG_DATA_HOME:-$HOME/.local/share}/local.calisma-arkadasi"
if [ $# -ge 1 ] && [ ! -e "$data/ilerleme.json.alindi" ]; then
  mkdir -p "$data" && cp "$1" "$data/ilerleme.json" && echo "İlerleme bırakıldı, uygulama açılınca alacak."
fi

# 5. start it, apart from this terminal
setsid -f "$HOME/.local/bin/calisma-arkadasi" >/dev/null 2>&1
echo "Kuruldu: $HOME/.local/bin/calisma-arkadasi"
