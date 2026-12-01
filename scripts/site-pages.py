"""The site's real pages on the showcase: a copy of each kind of page of alexispaoleschi.com (the home, an event, the list
of events, the newsletter, a legal document), drawn by this repository's dist/ instead of the site's copy, its photos
replaced by stock photos chosen by the kind of place (scripts/copies.py), its own scripts left out (only the design
system's run), its links going nowhere, a way back to the showcase and the day of the copy at the bottom left.
The showcase thus shows every piece of the site kit as the site uses it. The pages its scripts build (the home's screens
from the site's data, an event's testimonials, its state: open, sold out or over) are taken as a browser draws them
(scripts/site-render.js); the newsletter, a PHP page, gets the words its PHP writes for a visitor who came without a
link, and the footer the site's script draws on every page; the request form of an open workshop checks its fields
(ds.validate) and sends nothing. Run both again when the site changes:
    node scripts/site-render.js /path/to/the/site/checkout /tmp/site-drawn
    python3 scripts/site-pages.py /path/to/the/site/checkout /tmp/site-drawn
"""
import re
import sys
from pathlib import Path

from bs4 import BeautifulSoup, Comment

sys.dont_write_bytecode = True  # no __pycache__ left in the repository
from copies import Photos, path, way_back  # noqa: E402

SITE = Path(sys.argv[1])
DRAWN = Path(sys.argv[2]) if len(sys.argv) > 2 else None
ROOT = Path(__file__).resolve().parent.parent
PAGES = {
    "site-home.html": ("index.html", "L’accueil"),
    "site-event.html": ("events/lyon-2026/index.html", "Une page d’événement"),
    "site-senegal.html": ("events/senegal-2027/index.html", "Une autre page d’événement"),
    "site-events.html": ("events/index.html", "La liste des événements"),
    "site-newsletter.html": ("events/newsletter/index.php", "La newsletter"),
    "site-doc.html": ("events/lyon-2026/model-release.html", "Un document légal"),
}
# each page's own photos: its cover (dark enough for its gold line), the band of its pool, and the venue's rooms and grounds, a mansion and its park in
# Lyon, a lagoon and its beach in Senegal
COVER = {"site-home.html": "wide-381", "site-event.html": "wide-142", "site-senegal.html": "wide-184", "site-events.html": "wide-323",
         "site-newsletter.html": "wide-193"}
POOL = {"site-event.html": "wide-193", "site-senegal.html": "wide-215"}
VENUE = {"site-event.html": ["venue-193", "venue-17", "venue-255", "venue-28", "venue-106"],
         "site-senegal.html": ["venue-108", "venue-244", "venue-13", "venue-77", "venue-124"]}
# a workshop's card in the list, by its slug
CARD = {"senegal-2027": "card-162", "lyon-2026": "card-142", "corsica-2027": "card-323"}
PHOTO_ATTRS = ("src", "data-full", "data-src", "poster", "content")


def asset(href):
    """The site's copy of the design system, pointed at this repository's dist/."""
    m = re.search(r"ds/(ds|ds-site|ds-photo|ds-tools)-\d+\.\d+\.\d+\.(css|js)$", href)
    if m:
        return f"dist/{m.group(1)}.{m.group(2)}"
    m = re.search(r"ds/icons-\d+\.\d+\.\d+\.svg(#.*)?$", href)
    if m:
        return "dist/icons.svg" + (m.group(1) or "")
    m = re.search(r"ds/fonts/(.+)$", href)
    if m:
        return "dist/fonts/" + m.group(1)
    return None


def php(text):
    """A PHP page as a visitor without a link sees it: each « <?= e($name) ?> » takes the value the page gives $name
    before anything else (« $message = '…'; » at the start of a line, not inside a branch), or nothing; the rest of
    the PHP goes."""
    first = {}
    for name, value in re.findall(r"^\$(\w+)\s*=\s*(?:'((?:[^'\\]|\\.)*)'|null)\s*;", text, flags=re.M):
        first.setdefault(name, value.replace("\\'", "'"))
    text = re.sub(r"<\?=\s*e\(\$(\w+)(?:\s*\?\?\s*'')?\)\s*\?>", lambda m: first.get(m.group(1), ""), text)
    return re.sub(r"<\?(php|=).*?\?>", "", text, flags=re.S)


def photo_of(tag, name, photos):
    """The photo a place takes, by what it is: a cover, a band, the organizer, a model, a room of the venue…"""
    cls = set(tag.get("class", [])) | set((tag.parent.get("class", []) if tag.parent else []))
    if cls & {"hero-parallax", "events-hero", "newsletter-hero", "section-main"}:
        return path(COVER.get(name, "wide-142"))
    if "parallax-models" in cls:
        return path("wide-65")
    if "parallax-pool" in cls:
        return path(POOL.get(name, "wide-193"))
    if "parallax-golden" in cls:
        return path("wide-129")
    if "gallery-bg" in cls:
        return photos.next("cover")
    if "profile-picture" in cls:
        return photos.next("me")
    if "organizer-image" in cls:
        return photos.next("photographer")
    if cls & {"portfolio-image", "model-gallery-image"}:
        return photos.next("portrait")
    card = tag.find_parent(attrs={"data-event-slug": True})
    if tag.find_parent(class_="card-cover") and card:
        return path(CARD.get(card["data-event-slug"], "card-162"))
    if cls & {"event-card-model-avatar", "avatar"}:
        return photos.next("avatar")
    return photos.next("venue")


footer = None
if DRAWN:
    for drawn in DRAWN.glob("*.html"):
        found = BeautifulSoup(drawn.read_text(encoding="utf-8"), "html.parser").select_one("footer.site-footer")
        if found:
            footer = found
            break

for name, (source, title) in PAGES.items():
    drawn = DRAWN / name if DRAWN else None
    text = (drawn if drawn and drawn.exists() else SITE / source).read_text(encoding="utf-8")
    soup = BeautifulSoup(php(text), "html.parser")
    photos = Photos({"venue": VENUE[name]} if name in VENUE else None)
    for tag in soup.find_all("script"):
        src = tag.get("src") or ""
        kept = asset(src)
        if kept:
            tag["src"] = kept
        else:
            tag.decompose()
    for tag in soup.find_all("link"):
        kept = asset(tag.get("href") or "")
        if kept:
            tag["href"] = kept
        else:
            tag.decompose()
    for tag in soup.find_all("meta", attrs={"property": True}):
        tag.decompose()
    for tag in soup.find_all("source"):
        tag.decompose()
    # a photo's place, named in src (and the viewer's full size, data-full), a video's poster, or a style's url()
    for tag in soup.find_all(True):
        for attr in ("srcset", "data-srcset", "sizes"):
            if tag.has_attr(attr):
                del tag[attr]
        named = [a for a in PHOTO_ATTRS if isinstance(tag.get(a), str) and re.search(r"\.(jpe?g|webp|png|avif)(\?.*)?$", tag[a], re.I)]
        styled = tag.has_attr("style") and "url(" in tag["style"]
        if tag.name == "img" or tag.name == "video" or named or styled:
            if tag.name == "meta":
                continue
            chosen = photo_of(tag, name, photos)
            if tag.name == "img":
                tag["src"] = chosen
            if tag.name == "video":
                tag["poster"] = chosen
            for a in named:
                tag[a] = chosen
            # from the site's root: a url() in a custom property (--hero-photo) is read where the stylesheet uses it, in dist/
            if styled:
                tag["style"] = re.sub(r"url\([^)]*\)", f'url("/{chosen}")', tag["style"])
    for tag in soup.find_all("use"):
        for attr in ("href", "xlink:href"):
            if tag.has_attr(attr):
                kept = asset(tag[attr])
                tag[attr] = kept or tag[attr]
    for tag in soup.find_all(["a", "form"]):
        attr = "href" if tag.name == "a" else "action"
        if tag.has_attr(attr) and not tag[attr].startswith("#"):
            tag[attr] = "#"
    # the footer a script draws on every page, where the page only holds its place
    hole = soup.find(id="footer")
    if hole and footer:
        hole.replace_with(BeautifulSoup(str(footer), "html.parser"))
    head = soup.head
    for tag in head.find_all("meta", attrs={"name": re.compile("description|robots")}):
        tag.decompose()
    head.append(soup.new_tag("meta", attrs={"name": "robots", "content": "noindex"}))
    if head.title:
        head.title.string = f"{title} · Kit du site · Design system"
    soup.body.insert(0, Comment(f" the showcase's copy of the site's {source}: made by scripts/site-pages.py, do not edit it "))
    way_back(soup, "dist/icons.svg")
    # the request form of an open workshop checks its fields as the site's script has it check them (ds.validate), and
    # sends nothing
    form = soup.find("form", id="request-form")
    if form and not form.has_attr("hidden"):
        checks = soup.new_tag("script")
        checks.string = ('var form = document.getElementById("request-form"); ds.validate(form);'
                         ' form.addEventListener("submit", function (e) { e.preventDefault(); });')
        soup.body.append(checks)
    # the loader goes as soon as the page is drawn (the site's own script would say so)
    done = soup.new_tag("script")
    done.string = "window.hideLoader && window.hideLoader();"
    soup.body.append(done)
    (ROOT / name).write_text(str(soup), encoding="utf-8")
    print(name, "from", source)
