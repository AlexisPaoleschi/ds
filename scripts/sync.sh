#!/bin/sh
# docs/dans-une-appli.md. The files the app's pages link are read before anything is deleted: the tools' fixed list
# deleted ds-photo.js, which Bank, Studio and the workshop tool link (9.0.0).
set -e
version="$1"; app="$2"; kind="$3"
[ -n "$version" ] && [ -d "$app" ] || { echo "usage: sync.sh <version> <app dir> [tools|site]"; exit 1; }
cdn="${DS_CDN:-https://cdn.jsdelivr.net/gh/AlexisPaoleschi/ds@v$version/dist}"
case "$kind" in
  site) dest="$app/ds"; always="ds.css ds-site.css ds-site.js icons.svg ds-mail.json ds-rules.json" ;;
  tools) dest="$app/static/ds"; always="ds.css ds.js ds-tools.css ds-tools.js ds-icons.js ds-rules.json" ;;
  *) dest="$app/static/ds"; always="ds.css ds.js icons.svg ds-mail.json ds-rules.json" ;;
esac
pattern='(ds(-[a-z]+)?|icons)-[0-9]+\.[0-9]+\.[0-9]+\.(css|js|svg|json)'
pages=$(find "$app" \( -path "$dest" -o -name .git -o -name node_modules -o -name target \) -prune -o -type f \
  \( -name '*.html' -o -name '*.php' -o -name '*.js' \) -print | xargs grep -lE "$pattern" 2>/dev/null || true)
linked=$( [ -z "$pages" ] || grep -ohE "$pattern" $pages | sort -u)
old=$(echo "$linked" | sed -nE 's/.*-([0-9]+\.[0-9]+\.[0-9]+)\.[a-z]+$/\1/p' | sort -u)
files=$( (for f in $always; do echo "$f"; done; echo "$linked" | sed -nE 's/-[0-9]+\.[0-9]+\.[0-9]+\././p') | sort -u)
# everything is fetched first, so that a failed download leaves the app as it was
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
for file in $files; do curl -fsSL "$cdn/$file" -o "$tmp/${file%%.*}-$version.${file#*.}"; done
mkdir -p "$tmp/fonts"
curl -fsSL "$cdn/fonts/index.txt" | while read -r font; do
  [ -n "$font" ] && curl -fsSL "$cdn/fonts/$font" -o "$tmp/fonts/$font"
done
mkdir -p "$dest"
rm -f "$dest"/ds-*.css "$dest"/ds-*.js "$dest"/ds-*.json "$dest"/icons-*.svg
rm -rf "$dest/fonts"
mv "$tmp"/* "$dest"/
ls "$dest" | grep -v '^fonts$' | sed "s#^#$dest/#"
echo "$dest/fonts/ ($(ls "$dest/fonts" | wc -l | tr -d ' ') files)"
# the pages now link the new version: only the copy's names change (ds-8.35.0.css → ds-9.0.0.css)
for o in $old; do
  [ "$o" = "$version" ] && continue
  rx=$(echo "$o" | sed 's/\./\\./g')
  for page in $pages; do
    grep -qE "(ds(-[a-z]+)?|icons)-$rx\.(css|js|svg|json)" "$page" || continue
    sed -E "s/((ds(-[a-z]+)?|icons)-)$rx(\.(css|js|svg|json))/\1$version\4/g" "$page" > "$tmp.page" && cat "$tmp.page" > "$page" && rm -f "$tmp.page"
    echo "$page: $o → $version"
  done
done
