#!/bin/sh
# Keep the published tree separate from the prototype, server and local data.
set -eu
cd "$(dirname "$0")/.."
out=${1:-_site}
if [ -e "$out" ]; then
  echo "Choose an empty destination path." >&2
  exit 1
fi
mkdir -p "$out/assets/fonts" "$out/assets/img" "$out/assets/vm"
cp index.html 404.html pilot.html privacy.html CNAME robots.txt sitemap.xml favicon.ico favicon.svg "$out/"
cp assets/apple-touch-icon.png assets/icon-120.png assets/icon-192.png assets/icon-512.png assets/fonts.css assets/voice.css assets/pages.css assets/voice.js assets/stage.js "$out/assets/"
cp assets/fonts/*.woff2 assets/fonts/Onest-OFL.txt "$out/assets/fonts/"
cp assets/img/fsi.svg assets/img/univertechpred.svg "$out/assets/img/"
cp assets/vm/recorder.js assets/vm/three-license.txt assets/vm/share.jpg assets/vm/front.webp assets/vm/angle.webp assets/vm/rear.webp assets/vm/echo.webp assets/vm/echo-guide.webp assets/vm/grooves.webp "$out/assets/vm/"
if grep -Ei 'releases/download/|/download/|\.apk|скачать|/v1/requests' "$out"/*.html "$out"/assets/*.js; then
  echo "Unexpected trial link or inactive form in the sales site." >&2
  exit 1
fi
