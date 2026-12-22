#!/bin/sh
set -e
cd "$(dirname "$0")/.."
version=$(cat VERSION)
# the chosen gold closes the list, so that it wins over the controls' hover
foundation="src/fonts.css src/tokens.css src/base.css src/heads.css src/forms.css src/page.css"
marks="src/marks.css"
controls="src/buttons.css src/tabs.css src/pick.css"
surfaces="src/card.css src/avatar.css src/msg.css src/toast.css src/dialog.css src/viewer.css src/pop.css src/sheet.css"
data="src/tiles.css src/meter.css src/table.css src/rows.css"
public="src/public.css src/steps.css src/hero.css src/topbar.css src/backlink.css src/photogrid.css src/photokit.css src/gallery.css"
pages="src/doc.css src/settings.css"
states="src/chosen.css"
# the chosen gold closes it too, over its controls' hover
tools_controls="src/period.css src/periodpick.css src/datepick.css src/reorder.css src/live.css"
tools_surfaces="src/panel.css"
tools_data="src/status.css src/figures.css src/chart.css src/calendar.css"
# no core of their own: they need ds.js, which has it
js_tools="src/tools.js src/query.js src/table.js src/calendar.js src/chart.js src/figures.js src/reorder.js src/datepick.js src/live.js"
js_photo="src/viewer.js src/photogrid.js src/photokit.js"
css_site="src/sitebase.css src/sitebar.css src/banners.css src/event.css src/home.css src/eventslist.css src/newsletter.css src/testimonials.css src/sitetext.css"
js_site="src/site.js"
head="/* ds $version · github.com/AlexisPaoleschi/ds · do not edit this copy, change the ds repo */"
strip="node scripts/strip.js"
{ echo "$head"; cat $foundation $marks $controls $surfaces $data $public $pages $states | $strip css; } > dist/ds.css
{ echo "$head"; cat $tools_controls $tools_surfaces $tools_data $states | $strip css; } > dist/ds-tools.css
# the sheet, the search picker and a settings page's pieces too, so that Selecta and the site have them (4.25.0)
# its own number last, which ds.aboutLine writes under a settings page (10.3.0)
{ echo "$head"; cat src/core.js src/ds.js src/kit.js src/build.js src/forms.js src/panels.js src/validate.js src/gestures.js src/selection.js src/images.js src/sheet.js src/pick.js src/settings.js | $strip js; echo "window.ds.release = \"$version\";"; } > dist/ds.js
{ echo "$head"; cat $js_tools | $strip js; } > dist/ds-tools.js
# its values written plainly: a mail client reads no CSS variable
cp src/mail.json dist/ds-mail.json
cp src/mail.html dist/ds-mail.html
# a script of its own, which the browser keeps from one visit to the next
{ echo "$head"; $strip js < src/icons.js; } > dist/ds-icons.js
{ echo "$head"; cat src/core.js $js_photo | $strip js; } > dist/ds-photo.js
{ echo "$head"; cat $css_site | $strip css; } > dist/ds-site.css
{ echo "$head"; cat src/core.js $js_site src/panels.js src/validate.js | $strip js; } > dist/ds-site.js
{ echo '<svg xmlns="http://www.w3.org/2000/svg">'; echo "<!-- ds $version · github.com/AlexisPaoleschi/ds · the icons of src/icons.js -->";
  sed -n '/var sprite = `/,/^`;$/p' src/icons.js | sed '1d;$d'; echo '</svg>'; } > dist/icons.svg
node scripts/rules.js "$version"
echo "dist/ds.css dist/ds-tools.css dist/ds.js dist/ds-tools.js dist/ds-icons.js dist/ds-photo.js dist/ds-site.css dist/ds-site.js dist/icons.svg dist/ds-rules.json $version"
