"""Selecta's real pages on the showcase: a copy of each kind of page of a client gallery app (the sign-in, the
dashboard, the list of galleries, a gallery with its cover, notes and export, the notices, the settings, a client's
gallery with its tiles, hearts and the photos chosen), as a browser draws them, drawn by this repository's dist/ and
Selecta's own placement (its stylesheets, inline), its own scripts left out, its links going nowhere. Its photos are
stock photos (scripts/copies.py): a gallery's cover across the page, each photo a portrait or a landscape as Selecta's
own is, the same photo wherever Selecta shows the same one (a tile and its thumbnail in « Ma sélection »). The bell
opens and closes (ds.pop) on the lines Selecta drew in it; a way back to the showcase and the day of the copy sit at
the bottom left. The showcase thus shows every piece of the gallery kit (src/gallery.css) as Selecta uses it.
Take the drawn pages with a running Selecta (its demo base, the bell opened once so that its lines are drawn), then run:
    python3 scripts/gallery-pages.py /path/to/selecta/checkout /path/to/drawn
"""
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup, Comment

sys.dont_write_bytecode = True  # no __pycache__ left in the repository
from copies import Photos, path, way_back  # noqa: E402

APP = Path(sys.argv[1])
DRAWN = Path(sys.argv[2])
ROOT = Path(__file__).resolve().parent.parent
CSS = APP / "src/main/resources/static/css"
PAGES = {
    "gallery-login.html": ("login", "La connexion"),
    "gallery-dashboard.html": ("admin", "Le tableau de bord"),
    "gallery-list.html": ("admin-galleries", "La liste des galeries"),
    "gallery-detail.html": ("admin-galleries-1", "Une galerie : sa couverture, ses notes, son export"),
    "gallery-notices.html": ("admin-notifications", "Les notifications et la cloche"),
    "gallery-settings.html": ("admin-settings", "Les réglages"),
    "gallery-client.html": ("client-galleries-1", "La galerie d’une cliente : ses photos, ses cœurs, son choix"),
}
# a wedding's gallery: the couple, people and the day's places
ORDER = {"portrait": ["portrait-64", "portrait-65", "portrait-399", "portrait-325", "portrait-447", "portrait-473", "portrait-22", "portrait-177"],
         "venue": ["venue-17", "venue-106", "venue-255", "venue-193", "venue-28", "venue-13", "venue-77", "venue-108"]}
COVER = path("wide-129")
PHOTO = re.compile(r"\.(jpe?g|webp|png|avif)(\?.*)?$|img\.selecta\.test", re.I)
# the bell, opened and closed by the design system as Selecta's own script does
BELL = 'document.addEventListener("DOMContentLoaded", function () { if (window.ds && ds.pop) ds.pop("#bell-toggle", "#bell-panel"); });'


def asset(href):
    m = re.search(r"/ds/(ds|ds-photo)-\d+\.\d+\.\d+\.(css|js)$", href)
    if m:
        return f"dist/{m.group(1)}.{m.group(2)}"
    m = re.search(r"/ds/icons-\d+\.\d+\.\d+\.svg(#.*)?$", href)
    if m:
        return "dist/icons.svg" + (m.group(1) or "")
    m = re.search(r"/ds/fonts/(.+)$", href)
    return "dist/fonts/" + m.group(1) if m else None


def photo_of(url, tag, photos):
    """A cover across the page, or the photo Selecta shows there: a portrait for a tall one (« t30-400x600.jpg »), a
    landscape otherwise, the same for the same photo (its number, « t30 »)."""
    if "cover" in url or tag.find_parent(id="cover-preview") or "hero-img" in tag.get("class", []):
        return COVER
    m = re.search(r"/t(\d+)-(\d+)x(\d+)\.", url)
    if not m:
        return photos.next("venue", url)
    return photos.next("portrait" if int(m.group(3)) > int(m.group(2)) else "venue", m.group(1))


for name, (source, title) in PAGES.items():
    soup = BeautifulSoup((DRAWN / (source + ".html")).read_text(encoding="utf-8"), "html.parser")
    photos = Photos(ORDER)
    own = []
    for tag in soup.find_all("link"):
        href = tag.get("href") or ""
        kept = asset(href)
        if kept:
            tag["href"] = kept
            continue
        m = re.search(r"/css/([\w-]+\.css)", href)
        if m:
            own.append((CSS / m.group(1)).read_text(encoding="utf-8"))
        tag.decompose()
    for tag in soup.find_all("script"):
        kept = asset(tag.get("src") or "")
        if kept:
            tag["src"] = kept
        else:
            tag.decompose()
    # a photo's place, in src or a style's url(); never a name that ends in .jpg (alt, data-photo-name)
    for tag in soup.find_all(True):
        for attr in ("srcset", "data-srcset", "sizes"):
            if tag.has_attr(attr):
                del tag[attr]
        for attr in ("src", "data-src", "data-full", "poster"):
            if isinstance(tag.get(attr), str) and PHOTO.search(tag[attr]):
                tag[attr] = photo_of(tag[attr], tag, photos)
        if tag.has_attr("style") and "url(" in tag["style"]:
            tag["style"] = re.sub(r"url\([^)]*\)", f'url("/{COVER}")', tag["style"])
    for tag in soup.find_all("use"):
        for attr in ("href", "xlink:href"):
            if tag.has_attr(attr):
                tag[attr] = asset(tag[attr]) or tag[attr]
    for tag in soup.find_all(["a", "form"]):
        attr = "href" if tag.name == "a" else "action"
        if tag.has_attr(attr) and not tag[attr].startswith("#"):
            tag[attr] = "#"
    # a button that sends its form elsewhere (the tests at the foot of Selecta's notifications) goes nowhere either
    for tag in soup.find_all(attrs={"formaction": True}):
        tag["formaction"] = "#"
    for tag in soup.find_all("input", attrs={"name": "_csrf"}):
        tag.decompose()
    for tag in soup.find_all("meta", attrs={"name": re.compile("csrf|robots")}):
        tag.decompose()
    # the bell's panel as it was drawn, closed, where the design system opens it
    panel = soup.find(id="bell-panel")
    if panel:
        panel["hidden"] = ""
        if panel.has_attr("style"):
            del panel["style"]
        toggle = soup.find(id="bell-toggle")
        if toggle:
            toggle["aria-expanded"] = "false"
        script = soup.new_tag("script")
        script.string = BELL
        soup.body.append(script)
    head = soup.head
    head.append(soup.new_tag("meta", attrs={"name": "robots", "content": "noindex"}))
    if own:
        style = soup.new_tag("style")
        style.string = "/* Selecta's own placement (its stylesheets), around the design system's pieces */\n" + "\n".join(own)
        head.append(style)
    if head.title:
        head.title.string = f"{title} · Kit galerie · Design system"
    soup.body.insert(0, Comment(f" the showcase's copy of Selecta's {source}: made by scripts/gallery-pages.py, do not edit it "))
    way_back(soup, "dist/icons.svg")
    (ROOT / name).write_text(str(soup), encoding="utf-8")
    print(name, "from", source)
