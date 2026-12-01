"""Selecta's pages as a browser draws them, its scripts run, for scripts/gallery-pages.py: the admin's pages (the bell
opened once and closed again, so that its lines are drawn in it; the notifications last, as opening them reads them),
then a client's gallery. Selecta runs on its demo base; the photos' host answers nothing (the copies take stock photos).
usage: python3 scripts/gallery-render.py http://localhost:8096 /path/to/out admin-email admin-password client-email client-password
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE, OUT = sys.argv[1].rstrip("/"), Path(sys.argv[2])
ADMIN, CLIENT = sys.argv[3:5], sys.argv[5:7]
OUT.mkdir(parents=True, exist_ok=True)


def login(page, user, password):
    page.goto(BASE + "/login")
    page.fill("#username", user)
    page.fill("#password", password)
    page.locator("form button[type=submit]").first.click()
    page.wait_for_load_state("networkidle")


def save(page, name):
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)
    (OUT / (name + ".html")).write_text("<!doctype html>\n" + page.evaluate("document.documentElement.outerHTML"), encoding="utf-8")
    print("drawn", name)


def bell(page):
    toggle = page.locator("#bell-toggle")
    if toggle.count():
        toggle.click()
        page.wait_for_timeout(900)
        page.keyboard.press("Escape")
        page.wait_for_timeout(300)


with sync_playwright() as p:
    browser = p.chromium.launch()

    def context():
        c = browser.new_context(viewport={"width": 1280, "height": 900}, locale="fr-FR")
        c.route("https://img.selecta.test/**", lambda r: r.fulfill(status=404, body=""))
        return c

    c = context()
    page = c.new_page()
    page.goto(BASE + "/login")
    page.wait_for_load_state("networkidle")
    save(page, "login")
    login(page, *ADMIN)
    for url in ["/admin", "/admin/galleries", "/admin/galleries/1", "/admin/settings", "/admin/notifications"]:
        page.goto(BASE + url)
        page.wait_for_load_state("networkidle")
        bell(page)
        save(page, url.strip("/").replace("/", "-"))
    c.close()
    c = context()
    page = c.new_page()
    login(page, *CLIENT)
    page.goto(BASE + "/client/galleries/1")
    page.wait_for_load_state("networkidle")
    page.wait_for_timeout(800)
    save(page, "client-galleries-1")
    browser.close()
