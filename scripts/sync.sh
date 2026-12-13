#!/bin/sh
# Copies one version of the design system into an app, in place of the one its pages link:
#   scripts/sync.sh 9.0.0 ../bank tools                    (Bank, Studio, the workshop tool: into static/ds)
#   scripts/sync.sh 9.0.0 ../selecta/src/main/resources    (Selecta: into static/ds, its pages in templates/)
#   scripts/sync.sh 9.0.0 ../bio site                      (the site: into ds/)
# The files are those the app's pages and templates link (ds-X.Y.Z.css, ds-photo-X.Y.Z.js, icons-X.Y.Z.svg…), read
# before anything is deleted (9.0.0: the tools' list left out ds-photo.js, which Bank, Studio and the workshop tool link),
# with what each kind always needs, the mail kit for Selecta and the site, and the rules the app's design system tests
# read (ds-rules.json). Then the old
# number becomes the new one in those files' names, and nowhere else.
# DS_CDN=file:///path/to/ds/dist takes the files from a local dist/, to try a version before its tag exists.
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
# the pages and templates, never the copy itself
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
