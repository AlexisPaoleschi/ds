# 🗂️ Contenu

Ce que le dépôt contient : les deux thèmes, les fichiers que chargent les applis, leurs sources, les kits et la vitrine.
[← Retour au README](../README.md)

## Les deux thèmes

Le thème se choisit sur la balise `<html>`. Les deux portent l’or du site, `#c9a961`.

| Thème | Attribut | Pour | Hauteur d’un contrôle | Arrondis |
|:--|:--|:--|:--|:--|
| **Atelier** | `data-theme="atelier"`, par défaut | sombre, les outils : Bank, Studio | 34px | 4, 6 et 8px |
| **Vitrine** | `data-theme="vitrine"` | clair, les sites publics : Selecta, alexispaoleschi.com | 45px | 0, des angles carrés comme le site |

Les deux thèmes partagent les composants et leur comportement. Chacun remplit les rôles à sa façon, dans `src/tokens.css`.

## Les fichiers de `dist/`

`scripts/build.sh` les refait à partir de `src/` : on ne les écrit jamais à la main. Ils n’ont pas les commentaires de
`src/` (9.0.0), sauf les licences des icônes.

| Fichier | Ce qu’il contient | Qui le charge |
|:--|:--|:--|
| `ds.css` | les fondations, les composants communs, les pièces publiques, les tableaux | toutes les applis et le site |
| `ds.js` | le noyau, la bulle, la fenêtre, les formulaires, les dates et les chiffres, le serveur | Bank, Studio, l’outil des workshops, Selecta |
| `ds-tools.css`, `ds-tools.js` | les outils : périodes, choix de dates, poignée, nouvelle version, filtres, état des sources, classements, graphiques, calendrier | Bank, Studio, l’outil des workshops |
| `ds-icons.js` | les 214 icônes, posées en haut de la page par leur propre script | Bank, Studio, l’outil des workshops |
| `icons.svg` | les mêmes icônes, visées sans script | Selecta, le site |
| `ds-photo.js` | la visionneuse, la grille de photos et le kit photo, avec le noyau | les pages qui montrent des photos |
| `ds-site.css`, `ds-site.js` | le kit du site, avec le noyau | alexispaoleschi.com seulement |
| `ds-mail.json`, `ds-mail.html` | le kit mail | les mails de Selecta et du site |
| `ds-rules.json` | les règles que lisent les tests du design system d’une appli : largeurs d’écran, jetons qu’une page peut régler, rôles du texte, jetons, classes et animations de ds (9.0.0) | les tests de chaque appli |
| `fonts/` | les polices des deux thèmes, listées dans `fonts/index.txt` | chaque appli, à côté de sa copie |

## Les sources, dans l’ordre où `build.sh` les assemble

Les feuilles de style sont rangées par rôle. `chosen.css` ferme chaque liste, pour l’emporter sur le survol des contrôles.

| Rôle | Dans `ds.css` | Dans `ds-tools.css` |
|:--|:--|:--|
| Fondations | `fonts.css`, `tokens.css`, `base.css`, `heads.css`, `forms.css`, `page.css` | |
| Marques | `marks.css` | |
| Contrôles | `buttons.css`, `tabs.css`, `pick.css` | `period.css`, `periodpick.css`, `datepick.css`, `reorder.css`, `live.css` |
| Surfaces | `card.css`, `avatar.css`, `msg.css`, `toast.css`, `dialog.css`, `viewer.css`, `pop.css`, `sheet.css` | `panel.css` |
| Données | `tiles.css`, `meter.css`, `table.css`, `rows.css` | `status.css`, `figures.css`, `chart.css`, `calendar.css` |
| Pièces publiques | `public.css`, `hero.css`, `topbar.css`, `backlink.css`, `photogrid.css`, `photokit.css`, `gallery.css` | |
| Pages | `doc.css`, `settings.css` | |
| Le choix fait | `chosen.css` | `chosen.css` |

Les scripts :

| Fichier de `dist/` | Ses sources, dans l’ordre |
|:--|:--|
| `ds.js` | `core.js`, `ds.js`, `kit.js`, `build.js`, `forms.js`, `panels.js`, `validate.js`, `gestures.js`, `selection.js`, `images.js`, `sheet.js`, `pick.js`, `settings.js` |
| `ds-tools.js` | `tools.js`, `query.js`, `table.js`, `calendar.js`, `chart.js`, `figures.js`, `reorder.js`, `datepick.js`, `live.js` (sans noyau : il a besoin de `ds.js`) |
| `ds-photo.js` | `core.js`, `viewer.js`, `photogrid.js`, `photokit.js` |
| `ds-site.js` | `core.js`, `site.js`, `panels.js`, `validate.js` |
| `ds-icons.js` et `icons.svg` | `icons.js` |
| `ds-mail.json` et `ds-mail.html` | `mail.json` et `mail.html`, copiés tels quels |
| `ds-rules.json` | `rules.json` (les largeurs, les jetons qu’une page peut régler) et ce que `scripts/rules.js` lit dans les feuilles de style de `dist/` |

Le noyau, `core.js`, ouvre `ds.js`, `ds-photo.js` et `ds-site.js`. Une page qui en lie plusieurs garde le premier.

## Les kits

| Kit | Fichiers | Ce qu’il dessine |
|:--|:--|:--|
| Le kit du site | `ds-site.css`, `ds-site.js` | tout ce que les pages d’alexispaoleschi.com dessinent et qu’aucune appli n’utilise ; Vitrine seulement |
| Le kit galerie | `src/gallery.css`, dans `ds.css` | ce qu’une appli qui montre ses galeries à des clients dessine, venu de Selecta |
| Le kit photo | `src/photokit.css` et `src/photokit.js` | recevoir et montrer des photos : dépôt, envois, boutons sur une photo |
| Le kit mail | `ds-mail.json`, `ds-mail.html` | les valeurs de ds écrites en clair, et les morceaux d’un mail à recopier |

Le site n’a plus aucune feuille de style à lui : tout ce qu’il dessine vit dans son kit, que les applis ne chargent pas.

Un client mail ne lit pas les variables CSS : le kit mail écrit donc ses couleurs, ses polices et sa largeur (600px). Depuis 8.8.0, il a l’allure de la confirmation d’une demande d’atelier du site, avec les polices du site qu’Apple Mail charge (Georgia et Helvetica ailleurs).

## Les icônes

* 214 icônes, une seule planche de traits sur une grille de 24, dans `src/icons.js`.
* Elles viennent de Lucide, et de Simple Icons pour les logos des marques.
* `.ico` leur donne le trait et sa couleur. Une croix est l’icône `#i-close`, jamais la lettre « × ».

Comment une page les écrit : voir [Dans une appli](dans-une-appli.md#les-icônes).

## Les polices

Archivo, IBM Plex Sans et Mono, Gilda Display et Urbanist, dans `dist/fonts`. Chaque appli les sert à côté de sa copie :
aucune page ne les demande à Google.

```bash
# reprendre les polices chez Google Fonts quand l’une d’elles change
python3 scripts/fonts.py
```

Les drapeaux (`flags.woff2`) n’en viennent pas : c’est la police de [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill) 0.1.10, dessinée par [Twemoji](https://github.com/twitter/twemoji) (licence CC BY 4.0), que le script laisse en place.

## La vitrine

En ligne sur [alexispaoleschi-ds.onrender.com](https://alexispaoleschi-ds.onrender.com). Ses pages lisent `dist/`.

| Page | Ce qu’elle montre |
|:--|:--|
| `index.html` | chaque composant, dans les deux thèmes, rangé par catégorie, avec un menu et une recherche ; les mises en situation de Bank, Studio et Selecta, repliées à la première visite |
| `site.html` | le kit du site, comme une page d’événement le dessine |
| `site-*.html` | une copie des vraies pages du site : l’accueil, deux événements, leur liste, la newsletter, un document légal |
| `gallery.html` et `gallery-*.html` | une copie des vraies pages de Selecta, de la connexion aux réglages |
| `settings.html` | la page de réglages, dans l’ordre commun : Synchros, Réglages de l’appli, Notifications, Connexions, Compte ; dans les deux thèmes (`settings.html?theme=vitrine`), avec des réglages écrits par un serveur à côté de ceux que dessine ds (8.6.0) |
| `demos/` | les scripts des démonstrations d’`index.html`, et dans `demos/photos/` les photos de la vitrine |

Les copies se refont ensemble quand le site ou Selecta change. Chacune garde en bas à gauche un retour à la vitrine et
le jour de la copie.

Les photos de la vitrine et des copies sont des photos libres d’Unsplash, prises par picsum.photos (`demos/photos/`,
leur liste dans son README). Chaque place prend une photo de son genre (`scripts/copies.py`) :

| Place | Photo |
|:--|:--|
| une couverture, un bandeau | un paysage ou un lieu, 1920px de large, assez sombre pour la ligne dorée |
| la carte d’un atelier | son lieu, 16:9 |
| une pièce, le parc, la plage d’un lieu | 4:3 |
| un modèle, un portfolio, l’organisateur | un portrait 3:4 |
| un avatar | un portrait carré |
| une photo de Selecta | un portrait ou un paysage, comme la sienne, la même partout où Selecta montre la même |

```bash
# les pages du site, à partir d’une copie du site
node scripts/site-render.js /chemin/du/site /tmp/site-drawn
python3 scripts/site-pages.py /chemin/du/site /tmp/site-drawn
```

```bash
# les pages de Selecta, dessinées par un navigateur (Selecta lancé sur sa base de démo), puis copiées
python3 scripts/gallery-render.py http://localhost:8096 /tmp/selecta-drawn admin@… mot-de-passe client@… mot-de-passe
python3 scripts/gallery-pages.py /chemin/de/selecta /tmp/selecta-drawn
```
