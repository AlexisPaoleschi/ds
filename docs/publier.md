# 🚀 Publier

Comment une version naît : d’un changement dans `src/` jusqu’à sa copie dans les cinq applis.
[← Retour au README](../README.md)

## Les étapes

| | Étape | Comment |
|:--|:--|:--|
| 1 | Changer les sources | dans `src/`, jamais dans `dist/` |
| 2 | Le montrer sur la vitrine | `index.html`, `site.html` ou la page qui convient |
| 3 | Choisir le numéro | voir plus bas |
| 4 | Écrire `VERSION` et le CHANGELOG | le numéro dans `VERSION`, une entrée en tête de `CHANGELOG.md` |
| 5 | Refaire `dist/` | `sh scripts/build.sh` (il demande Node, pour `dist/ds-rules.json`) |
| 6 | Lancer les vérifications | voir [Vérifications](verifications.md) |
| 7 | Faire le commit | un seul, son numéro à la fin du message |
| 8 | Pousser sur `main` | GitHub refait les vérifications, puis pose le tag `vX.Y.Z` |
| 9 | Copier dans les applis | `scripts/sync.sh`, dans les cinq |

> [!WARNING]
> `checks/coverage.js` échoue si une classe ou une fonction n’est montrée sur aucune page de la vitrine.

## Choisir le numéro

| Chiffre | Quand |
|:--|:--|
| le dernier, `5.19.2` → `5.19.3` | une correction |
| celui du milieu, `5.19.2` → `5.20.0` | un composant de plus |
| le premier, `5.19.2` → `6.0.0` | un nom de classe change ou disparaît |

## Le CHANGELOG

Une entrée par version, la plus récente en haut, son titre fait du numéro et du jour :

```markdown
## 5.19.2 · 25 novembre 2026

Ce qui change, en une phrase de tous les jours.

- Le détail : les classes, les jetons, pour qui, et ce qui se voit.
```

Sa première phrase dit l’essentiel, en mots de tous les jours, sans nom de classe ni de jeton : la vitrine montre les
trois dernières versions dans « Nouveautés », sous son titre, chacune par cette phrase jusqu’à ses deux-points. L’encadré
se remplit seul depuis le CHANGELOG, et `checks/showcase.js` échoue si sa première ligne n’est pas la version que la
page a chargée. C’est aussi cette phrase que mon téléphone reçoit quand la version est publiée
(`.github/workflows/tag.yml`).

## Refaire `dist/` et vérifier

```bash
sh scripts/build.sh
node checks/all.js
```

`build.sh` écrit le numéro de `VERSION` en tête des feuilles de style, des scripts et de `icons.svg`. Il en retire les
commentaires de `src/` (`scripts/strip.js`, 9.0.0) : seuls restent cette ligne de tête et les licences des icônes, dans
un commentaire ouvert par `/*!`.

## Le commit et le tag

* Une version est un commit : `src/`, `dist/`, `VERSION` et le CHANGELOG ensemble.
* Son message finit par le numéro entre parenthèses, « (5.19.2) ». Le reste suit les [Consignes pour Claude](../CLAUDE.md#commits).
* Une retouche de la vitrine qui ne publie rien fait son propre commit, sans numéro.
* À chaque poussée sur `main`, `.github/workflows/tag.yml` pose le tag `vX.Y.Z` sur le commit qui a publié la version, une fois les vérifications passées sur GitHub (`checks.yml` : `dist/` refait à l’identique, le même numéro dans `VERSION`, le CHANGELOG et `dist/`, puis `checks/all.js`).
* Quand il pose le tag de la version du moment, il l'annonce sur mon iPhone, en silence, avec la première ligne de son CHANGELOG et le lien « Ouvrir la vitrine du design system » (les secrets `PUSHOVER_USER` et `PUSHOVER_TOKEN` du dépôt, l'appli « Deploy »).

## La copie dans les applis

`sync.sh` télécharge la version par son tag : on l’attend avant de copier.

```bash
scripts/sync.sh X.Y.Z ../bank tools
scripts/sync.sh X.Y.Z ../studio tools
scripts/sync.sh X.Y.Z ../workshop tools
scripts/sync.sh X.Y.Z ../selecta/src/main/resources
scripts/sync.sh X.Y.Z ../bio site
```

`sync.sh` copie ce que les pages lient, le kit mail pour Selecta et le site, et lie la nouvelle version dans les pages
(voir [Dans une appli](dans-une-appli.md#prendre-une-nouvelle-version)). Puis, dans chaque appli :

* comparer ses pages avant et après (voir [Dans une appli](dans-une-appli.md#comparer-avant-et-après)) ;
* faire le commit : la copie va dans le commit du changement qui s’en sert, sinon seule dans « Moved to ds X.Y.Z », une fois en fin de session.

> [!IMPORTANT]
> Une version par demande, pas une par retouche. Toutes les applis (Bank, Studio, Selecta, l’outil des workshops et le site) reçoivent la dernière, au plus tard en fin de session, même quand elle ne change rien pour elles.
