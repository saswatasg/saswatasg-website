#!/usr/bin/env bash
# Builds the small web font files in src/assets/fonts from the full originals
# in assets-src/fonts (not deployed). Run after changing a font or when the
# site starts using characters outside the set below.
# Needs fonttools with brotli: pip install "fonttools[woff]"
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=assets-src/fonts
OUT=src/assets/fonts
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# Basic Latin plus the punctuation, symbols and arrows the site uses. Anything
# else still renders, from the metric-matched fallback font.
TEXT="U+0020-007E,U+00A0,U+00A9,U+00AE,U+00B0,U+00B7,U+00D7,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,U+20AC,U+2122,U+2190-2199,U+21B3,U+2212,U+2264-2265,U+2500,U+2514,U+251C"
FEATURES="kern,liga,calt,rlig,ccmp,locl,mark,mkmk"

for name in satoshi-700 satoshi-900; do
  pyftsubset "$SRC/$name.woff2" --unicodes="$TEXT" --flavor=woff2 \
    --output-file="$OUT/$name.woff2"
done

# Inter is variable; the site uses weights 400 to 900 only.
fonttools varLib.instancer "$SRC/inter-latin-wght.woff2" "wght=400:900" -q -o "$TMP/inter-latin.ttf"
pyftsubset "$TMP/inter-latin.ttf" --unicodes="$TEXT" --layout-features="$FEATURES" \
  --flavor=woff2 --output-file="$OUT/inter-latin-wght.woff2"

# The Indian rupee sign lives in Inter's Latin Extended file.
fonttools varLib.instancer "$SRC/inter-latin-ext-wght.woff2" "wght=400:900" -q -o "$TMP/inter-ext.ttf"
pyftsubset "$TMP/inter-ext.ttf" --unicodes="U+20B9" --layout-features="$FEATURES" \
  --flavor=woff2 --output-file="$OUT/inter-latin-ext-wght.woff2"

ls -l "$OUT"/*.woff2
