#!/bin/bash
# ============================================================
#  生成桌面「我的网站.app」
#  只需运行一次；换电脑或重装后再运行一次即可。
#  作用：双击桌面图标 → 启动本地控制台服务 → 自动打开浏览器表单。
# ============================================================
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
NODE="$(command -v node || true)"
if [ -z "$NODE" ]; then echo "找不到 node，请先安装 Node.js"; exit 1; fi
APP="$HOME/Desktop/我的网站.app"

AS="$(mktemp /tmp/myweb-app.XXXXXX.applescript)"
cat > "$AS" <<EOF
on run
  with timeout of 86400 seconds
    set cmd to "cd " & quoted form of "$ROOT" & " && (nohup " & quoted form of "$NODE" & " tools/console.mjs > /tmp/myweb-console.log 2>&1 < /dev/null &) ; sleep 1.5 ; open 'http://127.0.0.1:4322/' ; wait"
    do shell script cmd
  end timeout
end run
EOF

rm -rf "$APP"
osacompile -o "$APP" "$AS"
rm -f "$AS"

# 用项目内 SVG 生成 macOS 应用图标
TMP="$(mktemp -d /tmp/myweb-icon.XXXXXX)"
sips -s format png "$ROOT/tools/app-icon.svg" --out "$TMP/base.png" >/dev/null 2>&1
mkdir -p "$TMP/AppIcon.iconset"
while read -r size name; do
  [ -z "$name" ] && continue
  sips -z "$size" "$size" "$TMP/base.png" --out "$TMP/AppIcon.iconset/$name" >/dev/null 2>&1
done <<'LIST'
16 icon_16x16.png
32 icon_16x16@2x.png
32 icon_32x32.png
64 icon_32x32@2x.png
128 icon_128x128.png
256 icon_128x128@2x.png
256 icon_256x256.png
512 icon_256x256@2x.png
512 icon_512x512.png
1024 icon_512x512@2x.png
LIST
iconutil -c icns "$TMP/AppIcon.iconset" -o "$TMP/applet.icns"
cp "$TMP/applet.icns" "$APP/Contents/Resources/applet.icns"
touch "$APP"
xattr -cr "$APP" 2>/dev/null || true
codesign --force --deep -s - "$APP" >/dev/null 2>&1 || true
rm -rf "$TMP"

echo "已生成桌面图标：$APP"
echo "node：$NODE"
