#!/usr/bin/env bash
# Downloads the pinned third-party assets used by editorial.mjs topics into studio/assets (never committed).
#   earth imagery: NASA Blue Marble / topography as packaged in npm three-globe@2.45.7
#   sound effects: CC0 recordings (Kenney and Freesound) from github.com/Robj1925/free-sfx-library
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p assets/earth assets/sfx

npm pack three-globe@2.45.7 --silent --pack-destination "$tmp" >/dev/null
tar -xzf "$tmp/three-globe-2.45.7.tgz" -C "$tmp"
cp "$tmp"/package/example/img/{earth-blue-marble.jpg,earth-topology.png} assets/earth/

sha=813cc8a0956de622a273504a2d173e1462894e3b
git init -q "$tmp/lib"
git -C "$tmp/lib" remote add origin https://github.com/Robj1925/free-sfx-library.git
git -C "$tmp/lib" sparse-checkout set sounds/barty-motion-graphics sounds/jinglescript-sfx
git -C "$tmp/lib" fetch -q --depth 1 --filter=blob:none origin "$sha"
git -C "$tmp/lib" checkout -q FETCH_HEAD
a="$tmp/lib/sounds/barty-motion-graphics"; b="$tmp/lib/sounds/jinglescript-sfx"
put() { cp "$2" "assets/sfx/$1.${2##*.}"; }
put swish1 "$a/transition/fs-816262-broomstick-whoosh-3-quiet-okm1.ogg"
put swish2 "$a/whoosh/fs830856.ogg"
put swish3 "$a/transition/fs-786514-swoosh-v2.ogg"
put swish4 "$a/whoosh/fs-683101-quick-woosh.ogg"
put pop "$a/pop/fs323738.ogg"
put popin "$a/pop/fs-824189-pop-in-sfx.ogg"
put click "$a/click/kenney-interface-select-002.ogg"
put tick "$a/tick/fs528561.ogg"
put bell "$a/ding/fs-571513-soft-notifications-bell-ding-d.ogg"
put glass "$a/ding/kenney-interface-glass-001.ogg"
put thump "$a/impact/kenney-impact-impactsoft-heavy-000.ogg"
put card1 "$b/card-place-1.wav"
put card2 "$b/card-place-2.wav"
put paper "$b/page-turn.wav"
put shutter "$b/camera-shutter.wav"
put drop "$b/water-drop.wav"
put coin "$b/coin-drop.wav"
put cloth "$b/cloth-2.wav"
put flip "$b/book-flip.wav"
ls assets/earth assets/sfx
