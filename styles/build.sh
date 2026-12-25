#!/bin/sh
# Puts the finished Tailwind CSS into docs/index.html. Needs Node.js.
set -e
cd "$(dirname "$0")"
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
[ -n "$TW_MODULES" ] || { npm i --silent --no-save --prefix "$T" @tailwindcss/cli@4.3.5 tailwindcss@4.3.5 lightningcss@1; TW_MODULES="$T/node_modules"; }
ln -s "$TW_MODULES" node_modules; trap 'rm -rf "$T" node_modules' EXIT
node_modules/.bin/tailwindcss -i tailwind.css -o "$T/tw.css"
node -e '
const fs = require("fs"), { transform } = require("lightningcss"), f = "../docs/index.html";
const css = transform({ filename: "tw.css", code: fs.readFileSync(process.argv[1]), minify: true, targets: { safari: 15 << 16 | 4 << 8 } }).code.toString().trim();
const s = fs.readFileSync(f, "utf8"), n = s.replace(/<style id="tw">[^]*?<\/style>/, () => `<style id="tw">${css}</style>`);
if (!n.includes(css)) throw Error("style tag not found");
fs.writeFileSync(f, n); console.log("css", css.length, "bytes");
' "$T/tw.css"
