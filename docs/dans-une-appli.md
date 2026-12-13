# 📦 Dans une appli

Ce que chaque appli copie et lie, comment elle choisit son thème, et comment comparer ses pages avant d’en changer.
[← Retour au README](../README.md)

## Les cinq applis

| Appli | Thème | Sa copie | Ce qu’elle copie |
|:--|:--|:--|:--|
| Bank | Atelier | `static/ds/` | `ds.css`, `ds.js`, `ds-tools.css`, `ds-tools.js`, `ds-icons.js`, `ds-photo.js`, `fonts/` |
| Studio | Atelier | `static/ds/` | les mêmes que Bank |
| l’outil des workshops | Atelier | `static/ds/` | les mêmes que Bank |
| Selecta | Vitrine | `src/main/resources/static/ds/` | `ds.css`, `ds.js`, `ds-photo.js`, `icons.svg`, `fonts/`, et le kit mail |
| alexispaoleschi.com | Vitrine | `ds/` | `ds.css`, `ds-photo.js`, `ds-site.css`, `ds-site.js`, `icons.svg`, `fonts/`, et le kit mail |

Le site de Katline garde sa propre identité.

Chaque fichier porte son numéro : `ds-5.19.2.css`, `ds-tools-5.19.2.js`, `icons-5.19.2.svg`, `ds-mail-5.19.2.json`.

Chacune copie aussi `ds-rules-X.Y.Z.json` (9.0.0), que lisent ses tests du design system : les largeurs d’écran permises, les jetons qu’une page peut régler, les rôles du texte, et les jetons, classes et animations de ds. Ses tests n’en gardent plus de copie à eux.

> [!IMPORTANT]
> On ne modifie jamais la copie d’une appli : on change ce dépôt, on publie une version, puis on la copie.

## Lier une version

La copie se lie avant les styles et les scripts de l’appli.

| Fichier | Où il se lie | Qui |
|:--|:--|:--|
| `ds-X.Y.Z.css` | en premier | toutes |
| `ds-tools-X.Y.Z.css` | après `ds.css` | Bank, Studio et l’outil des workshops, dans les pages qui dessinent les outils |
| `ds-site-X.Y.Z.css` | après `ds.css` | le site |
| `ds-X.Y.Z.js` | en premier des scripts | Bank, Studio, l’outil des workshops, Selecta |
| `ds-icons-X.Y.Z.js` | juste après `ds.js` | Bank, Studio et l’outil des workshops |
| `ds-tools-X.Y.Z.js` | après `ds.js` | Bank, Studio et l’outil des workshops |
| `ds-site-X.Y.Z.js` | en premier des scripts | le site |
| `ds-photo-X.Y.Z.js` | après `ds.js`, ou après `ds-site.js` sur le site | les pages qui montrent des photos |

Le site ne charge pas `ds.js` : `ds-site.js` et `ds-photo.js` ont leur propre noyau.

## Le thème

Il se choisit sur la balise `<html>` : `data-theme="atelier"` (par défaut) ou `data-theme="vitrine"`.

## Les icônes

| Qui | Comment une page écrit une icône |
|:--|:--|
| Bank, Studio et l’outil des workshops | `<svg class="ico" aria-hidden="true"><use href="#i-wallet"/></svg>`, la planche posée par `ds-icons.js` |
| Selecta et le site | `<svg class="ico"><use href="ds/icons-X.Y.Z.svg#i-mail"/></svg>`, sans aucun script |

Dans les deux cas, le navigateur garde les icônes d’une visite à l’autre. Une page n’a plus de copie à elle.

Les icônes que dessine `ds.js` (la croix d’une bulle ou d’une fiche, les flèches, le − et le + d’un compteur) prennent la planche quand la page l’a, sinon le fichier `icons-X.Y.Z.svg` posé à côté de `ds-X.Y.Z.js` (9.0.0).

## Prendre une nouvelle version

`scripts/sync.sh` télécharge une version par son tag, l’écrit dans le dossier de l’appli à la place de la précédente,
et la lie dans ses pages.

```bash
scripts/sync.sh X.Y.Z ../bank tools
scripts/sync.sh X.Y.Z ../studio tools
scripts/sync.sh X.Y.Z ../workshop tools
scripts/sync.sh X.Y.Z ../selecta/src/main/resources
scripts/sync.sh X.Y.Z ../bio site
```

* Avant d’effacer quoi que ce soit, il relève les fichiers que les pages et les gabarits de l’appli lient (`ds-X.Y.Z.css`, `ds-photo-X.Y.Z.js`, `icons-X.Y.Z.svg`…) : il copie ceux-là (9.0.0 : `tools` effaçait `ds-photo.js`, que lient Bank, Studio et l’outil des workshops).
* Il y ajoute ce que chaque sorte d’appli prend toujours. Sans mot de plus, pour Selecta : `ds.css`, `ds.js`, `icons.svg` et le kit mail. `tools`, pour Bank, Studio et l’outil des workshops : `ds.css`, `ds.js`, `ds-tools.css`, `ds-tools.js` et `ds-icons.js`. `site`, dans `ds/` à la racine du site : `ds.css`, `ds-site.css`, `ds-site.js`, `icons.svg` et le kit mail.
* Chaque fois, il remplace aussi les polices, dans `fonts/` à côté.
* Puis il change l’ancien numéro en nouveau dans les pages et les gabarits (`.html`, `.php`, `.js`), seulement dans les noms de ces fichiers.
* `DS_CDN=file:///chemin/vers/ds/dist` prend les fichiers d’un `dist/` local, pour essayer une version avant son tag.

Toutes les applis prennent la dernière version, même quand elle ne change rien pour elles : avec le changement qui s’en sert, sinon une seule fois en fin de session, quel que soit le nombre de versions publiées entre-temps.

## Comparer avant et après

Avant qu’une appli prenne une nouvelle version, ou qu’un changement parte en ligne, on compare chaque page, sur ordinateur et sur téléphone.

```bash
node scripts/compare.js config.json
```

| Clé de la configuration | Ce qu’elle dit |
|:--|:--|
| `before`, `after` | le serveur d’avant et celui d’après ; le même quand `ds` est donné |
| `ds` | un dossier qui tient un `ds.css` et un `ds.js` candidats ; avec `"ds": "dist"`, les pages d’après prennent ceux de ce dépôt, sans toucher à l’appli |
| `pages` | les pages, avec `click` pour ouvrir quelque chose d’abord et `full: false` pour l’écran seul |

`scripts/compare.example.json` en donne un exemple. L’outil écrit une page qui montre, pour chaque page et chaque taille
d’écran, l’avant, l’après et en rouge ce qui a changé. Il demande Node et Playwright.
