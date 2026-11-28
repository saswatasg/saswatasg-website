#!/bin/sh
# Creates the content engine's own clone of the live repo, so the daily task
# never touches the working copy you edit by hand.
set -eu
DIR="${1:-/Users/saswata/Desktop/Opencode/saswatasg-content-engine}"
if [ ! -d "$DIR/.git" ]; then
  git clone https://github.com/saswatasg/saswatasg-website.git "$DIR"
fi
cd "$DIR"
git remote get-url dev >/dev/null 2>&1 || git remote add dev https://github.com/saswatasg/saswatasg-website-dev.git
git checkout main
git pull --ff-only origin main
npm ci
node tools/content/status.mjs
echo "Content engine ready in $DIR"
