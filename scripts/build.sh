#!/bin/sh
# Puts the tokens and the components together in dist/: ds.css and ds.js for every app, ds-tools.css, ds-tools.js and
# ds-icons.js for Bank and Studio, ds-photo.js for a page of photos, the site kit and the icons' file for the site.
set -e
cd "$(dirname "$0")/.."
version=$(cat VERSION)
# the stylesheets by role, in this order: the foundation (fonts, tokens, fields, the page), the small marks (swatch, pip,
# spinner), the controls, the surfaces, the data, the public pieces, the pages; the chosen gold closes the list, so
# that it wins over the controls' hover; the tables are in ds.css, for Selecta's lists too (their behaviours, sorting and
# picking rows, stay in ds-tools.js)
foundation="src/fonts.css src/tokens.css src/base.css src/heads.css src/forms.css src/page.css"
marks="src/marks.css"
controls="src/buttons.css src/tabs.css src/pick.css"
surfaces="src/card.css src/avatar.css src/msg.css src/toast.css src/dialog.css src/viewer.css src/pop.css src/sheet.css"
data="src/tiles.css src/meter.css src/table.css src/rows.css"
public="src/public.css src/steps.css src/hero.css src/topbar.css src/backlink.css src/photogrid.css src/photokit.css src/gallery.css"
pages="src/doc.css src/settings.css"
states="src/chosen.css"
# the tools: what only Bank and Studio draw (periods, the date picker, moving by the grip, the new version, the filters'
# panel, the sources' state, figures, charts, the calendar), in
# ds-tools.css after ds.css, in the same order by role; the chosen gold closes it too, over its controls' hover
tools_controls="src/period.css src/periodpick.css src/datepick.css src/reorder.css src/live.css"
tools_surfaces="src/panel.css"
tools_data="src/status.css src/figures.css src/chart.css src/calendar.css"
# the scripts: the core every bundle starts with, then the shared behaviours; the tools' behaviours and components in
# ds-tools.js, after ds.js (no core of their own: they need ds.js, which has it); the photos in ds-photo.js
js_tools="src/tools.js src/query.js src/table.js src/calendar.js src/chart.js src/figures.js src/reorder.js src/datepick.js src/live.js"
js_photo="src/viewer.js src/photogrid.js src/photokit.js"
# the site kit: what alexispaoleschi.com shares between its pages and no app needs, in files of their own
css_site="src/sitebase.css src/sitebar.css src/banners.css src/event.css src/home.css src/eventslist.css src/newsletter.css src/testimonials.css src/sitetext.css"
js_site="src/site.js"
head="/* ds $version · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */"
# dist/ without the comments of src/, but the head line and the icons' licences (9.0.0)
strip="node scripts/strip.js"
{ echo "$head"; cat $foundation $marks $controls $surfaces $data $public $pages $states | $strip css; } > dist/ds.css
{ echo "$head"; cat $tools_controls $tools_surfaces $tools_data $states | $strip css; } > dist/ds-tools.css
# the script every app links: the core, the shared behaviours (the bubble, the window, dates and figures, the server)
# and the small tools every app wrote for itself (kit.js); the sheet, the search picker and its pills, and a settings
# page's switch, connections and fields too (4.25.0), so that Selecta and the site have them
{ echo "$head"; cat src/core.js src/ds.js src/kit.js src/build.js src/forms.js src/validate.js src/gestures.js src/selection.js src/images.js src/sheet.js src/pick.js src/settings.js | $strip js; } > dist/ds.js
{ echo "$head"; cat $js_tools | $strip js; } > dist/ds-tools.js
# the mail kit (ds-mail): its values written plainly (a mail client reads no CSS variable) and its parts, for the mails
# of Selecta and the site
cp src/mail.json dist/ds-mail.json
cp src/mail.html dist/ds-mail.html
# the icons' sprite, put at the top of the page by a script of its own that the browser keeps: Bank and Studio link it
# after ds.js, and their pages keep writing <use href="#i-name"/>
{ echo "$head"; $strip js < src/icons.js; } > dist/ds-icons.js
# the photo viewer and the grid of photos, for a page that shows photos (the site's events)
{ echo "$head"; cat src/core.js $js_photo | $strip js; } > dist/ds-photo.js
# the site kit, which the site links after ds.css (and ds-photo.js on its event pages), with a form's checks (ds.validate),
# which the apps have in ds.js
{ echo "$head"; cat $css_site | $strip css; } > dist/ds-site.css
{ echo "$head"; cat src/core.js $js_site src/validate.js | $strip js; } > dist/ds-site.js
# the icons alone, in a file a page links to with no script: <svg class="ico"><use href="icons-X.Y.Z.svg#i-mail"/></svg>
{ echo '<svg xmlns="http://www.w3.org/2000/svg">'; echo "<!-- ds $version · github.com/AlexisPaoleschi/ds · the icons of src/icons.js -->";
  sed -n '/var sprite = `/,/^`;$/p' src/icons.js | sed '1d;$d'; echo '</svg>'; } > dist/icons.svg
# what the apps' design system tests read: widths, tokens a page may set, roles, classes and animations (9.0.0)
node scripts/rules.js "$version"
echo "dist/ds.css dist/ds-tools.css dist/ds.js dist/ds-tools.js dist/ds-icons.js dist/ds-photo.js dist/ds-site.css dist/ds-site.js dist/icons.svg dist/ds-rules.json $version"
