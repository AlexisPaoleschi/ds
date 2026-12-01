"""What the showcase's copies of real pages share (scripts/site-pages.py, scripts/gallery-pages.py): stock photos in
the photos' places, chosen by the kind of place (a cover, a band, a portrait, a venue, an avatar), and on each copy a
way back to the showcase with the day it was copied.
The photos are free ones from Unsplash, through picsum.photos, kept in demos/photos (its README names each one)."""
import datetime
import itertools

DIR = "demos/photos/"
# by kind, as many as a page needs, each a file of demos/photos at the size the place shows it (twice, for a sharp
# screen): a cover across the screen 1920 wide, a card's cover 16:9, a venue 4:3, a portrait 3:4, an avatar square
KINDS = {
    "cover": ["wide-142", "wide-193", "wide-215", "wide-323", "wide-65", "wide-129", "wide-381", "wide-184"],
    "card": ["card-162", "card-142", "card-323"],
    "venue": ["venue-193", "venue-17", "venue-255", "venue-28", "venue-106", "venue-108", "venue-244", "venue-13", "venue-77", "venue-124"],
    "portrait": ["portrait-64", "portrait-65", "portrait-399", "portrait-177", "portrait-22", "portrait-447", "portrait-473", "portrait-325"],
    "photographer": ["portrait-91"],
    "avatar": ["avatar-64", "avatar-65", "avatar-399"],
    "me": ["avatar-91"],
}
MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"]


def path(name):
    return DIR + name + ".jpg"


class Photos:
    """Hands out the photos of each kind in turn, the same one again for the same key (a photo shown twice on a page)."""

    def __init__(self, order=None):
        self.turns = {k: itertools.cycle(order.get(k, v) if order else v) for k, v in KINDS.items()}
        self.kept = {}

    def next(self, kind, key=None):
        if key is not None and key in self.kept:
            return self.kept[key]
        p = path(next(self.turns[kind]))
        if key is not None:
            self.kept[key] = p
        return p


def today():
    d = datetime.date.today()
    return ("1er" if d.day == 1 else str(d.day)) + " " + MONTHS[d.month - 1] + " " + str(d.year)


def way_back(soup, sprite):
    """« ← Design system » at the bottom left of the copy, fixed, and the day it was copied under it."""
    style = soup.new_tag("style")
    style.string = (
        "/* the showcase's way back from its copy, and the day it was copied (scripts/copies.py) */\n"
        ".showcase-back { position: fixed; left: calc(var(--s-16) + var(--safe-left)); bottom: calc(var(--s-16) + var(--safe-bottom)); z-index: var(--z-over); }\n"
        ".showcase-back small { display: block; margin-top: var(--s-2); font: var(--type-caption-weight) var(--type-caption-size)/var(--lh-tight) var(--type-caption-font);"
        " letter-spacing: var(--type-caption-ls); text-transform: var(--type-caption-case); }\n")
    soup.head.append(style)
    a = soup.new_tag("a", attrs={"class": "back-link on-photo showcase-back", "href": "index.html"})
    svg = soup.new_tag("svg", attrs={"class": "ico", "aria-hidden": "true"})
    svg.append(soup.new_tag("use", attrs={"href": sprite + "#i-arrow-left"}))
    words = soup.new_tag("span")
    words.append("Design system")
    when = soup.new_tag("small")
    when.string = "copie du " + today()
    words.append(when)
    a.append(svg)
    a.append(words)
    soup.body.append(a)
