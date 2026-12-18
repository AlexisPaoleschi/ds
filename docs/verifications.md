# 🧪 Vérifications

Les scripts de `checks/` et ce que vérifie chacun. On les lance tous avant de publier une version.
[← Retour au README](../README.md)

## Tout lancer

```bash
node checks/all.js
```

```bash
# un seul
node checks/roles.js
# quelques-unes, ensemble
node checks/all.js photo kit
```

`checks/all.js` ouvre un seul Chromium pour toutes, en lance quatre à la fois (`DS_JOBS` en change le nombre), écrit les
lignes de chacune quand elle finit, puis celles qui échouent. Il sort en erreur si l’une échoue.

> [!NOTE]
> Toutes demandent Playwright, sauf `checks/mail.js` ; `checks/bundles.js` aussi acorn, qui lit les scripts. Chacune sert le dépôt elle-même, sur un port libre de la machine
> (`checks/serve.js`, qu’elles partagent). Elles voient la vitrine dépliée (Bank, Studio, Selecta et les règles), sauf une page
> demandée avec `?folded`, telle qu’un visiteur la trouve la première fois.

Une ligne `ok` par point vérifié, `ÉCHEC` sinon. Les pages `checks/*.html` sont celles qu’elles ouvrent.

Elles attendent une page au repos (`still` de `checks/serve.js` : l’écran du premier chargement de la vitrine parti, ses
polices chargées, aucune transition en cours, rien qui défile) ou ce qu’elles vérifient, jamais un temps fixé ; une pause ne reste que quand le temps est ce qu’on
vérifie (la roue de l’en-tête, une bulle qui attend, le verrou du menu du site).

## Sur GitHub

`.github/workflows/checks.yml` refait `dist/` avec `build.sh` et refuse un `dist/` qui en diffère, vérifie que
`VERSION`, la première entrée du CHANGELOG et la tête de `dist/` disent le même numéro, puis lance `checks/all.js`.
`tag.yml` l’attend : une version dont une vérification échoue n’a pas de tag.

## Ce que vérifie chacune

| Script | Ce qu’il vérifie |
|:--|:--|
| `access.js` | au clavier seul, chaque fenêtre et chaque menu (Tab, Maj+Tab, Entrée, Espace, Échap, les flèches), le focus revenant où il était ; les réglages d’une synchro et la liste des notifications ; ce qu’entend un lecteur d’écran ; un doigt ne laisse rien de dessiné (le focus rendu après un toucher sans anneau, aucun `:hover` hors de `@media (hover: hover)` dans `src/`, 9.0.0) |
| `bank.js` | les pièces de Bank : la fiche, le tableau et ses cartes sur téléphone, le choix de plusieurs lignes, la pilule, le sélecteur, la poignée, les barres ; les petites cases, leur ton sur la ligne qui compare et jamais sur le chiffre, leur petite ligne du bas en dernier en Vitrine (8.6.0) |
| `behaviours.js` | les comportements de `ds.js` : le tiroir, l’état des sources, l’heure en mots (et en entier, `"long"` ; une heure passée arrondie à la minute avant d’être coupée, « il y a 1 h 30 min »), la roue de l’en-tête, une source en échec, la barre des vues, les synchros, leur journal et leurs réglages |
| `bundles.js` | ce que charge chaque appli (une page de Selecta n’a rien des outils, une page de Bank a les outils et les icônes) et les largeurs d’écran de toutes les feuilles ; `dist/` sans les commentaires de `src/` (9.0.0) : chaque script le même au signe près, chaque feuille la même hors de ses commentaires, les licences des icônes gardées |
| `all.js` | les lance toutes, dans un seul navigateur |
| `coverage.js` | la vitrine montre tout : chaque classe et chaque fonction paraît sur l’une de ses pages ; `EXCEPT` dit ce qui est laissé de côté, et pourquoi |
| `date.js` | le choix de dates, le donut et les barres en paires ; l’année d’une date courte (9.0.0) autour du 1er janvier, à l’heure de Paris sur un appareil resté à New York : celle d’avant se dit, la nouvelle non ; `{year: false}` jamais, `{year: true}` toujours |
| `gestures.js` | les gestes : annuler et refaire, la case cochée tout de suite, copier, le panneau sous un bouton (et sa hauteur, 8.7.1 : cinq lignes entières sur un téléphone de 375px et sur un ordinateur, vingt qui défilent, coupées au milieu d’une ligne sous un fondu ; sa tête, son titre entier sur une ligne à côté d’une longue action, et une ligne de cloche hors d’une barre, 8.7.2), la langue de recherche, les filtres ; les lettres d’une longue liste (9.0.0, l’annuaire de la vitrine à 375 et 1280px) : un titre par lettre, É sous E, « # » à la fin, aucune ligne couverte, un toucher, un pouce qui glisse et le clavier qui mènent au titre, en haut, la lettre en grand le temps du geste, rien après une recherche qui laisse peu de lignes, redessinées quand la liste change, au-dessus de la barre du bas ; un Annuaire comme celui de Studio à 440 × 956, 375 × 667 et 1280 × 800 (10.0.3) : les lettres immobiles du haut de la page à son bas, au rebond de la fin et sous un doigt qui glisse, jamais cachées tant que la liste est à l’écran, jamais sur sa recherche ni ses onglets, 20px chacune à 440 × 956, 18px et des points entre elles à 375 × 667, une prise de 44px de large, la lettre sous le doigt allumée, chaque lettre atteinte, une lettre cliquée par Playwright trouvée en son centre ; sur la vitrine, jamais sur la carte qui suit l’Annuaire ; la colonne sur un ordinateur, à 1280 × 1000, 800 et 600, jamais cachée par le volet fermé d’un pied de page `ds.status` (10.1.0) ; sur un téléphone (la vitrine à 375, 390 et 430px, l’Annuaire comme celui de Studio à 440 × 956 et 375 × 667, 10.1.0) : pas de colonne, un bouton de 44px au moins à 12px au-dessus de la barre, immobile du haut au bas de la page, au rebond de la fin et après un saut à Z, jamais caché tant qu’une part de la liste est au-dessus de lui ; il ouvre une grille de 27 lettres sur six colonnes, sans titre, un dialogue nommé « Aller à une lettre », la lettre tenue en or, les lettres sans personne éteintes ; toucher une lettre y mène et ferme, toucher le titre tenu l’ouvre, Échap, un toucher autour et un pouce qui tire vers le bas la ferment, la main rendue au bouton, au clavier aussi ; `ds.sheet` à 390px : un pouce qui tire vers le bas la ferme, mais une liste ou un panneau qui ont défilé défilent d’abord, et un geste de côté, vers le haut ou sur un champ la garde ; une liste dessinée de nouveau, à la façon de Studio (`destroy()` puis `ds.alphabet()` sur la nouvelle) ou l’ancienne seulement retirée (10.1.1) : à 440 × 956, la grille ouverte reste la même, sans animation ni clignotement, la lettre tenue de la nouvelle liste en or, ses lettres éteintes à jour, la main sur D, le bouton jamais caché, puis toucher P mène au titre P de la nouvelle liste et rend la main au nouveau bouton ; détruites sans nouvelles lettres, la grille se ferme et rien ne reste ; à 1280 × 800, un doigt qui glisse sur les lettres pendant le dessin continue jusqu’à M dans la nouvelle liste, la lettre en grand, qui s’en va une fois lâché, et la colonne ne clignote pas |
| `kit.js` | les petits outils (`ds.text`, les mots, `ds.store`, `ds.poll`, `ds.boot`, `ds.delta`…) et les constructeurs ; les cases, dans les deux thèmes (8.6.0) : les chiffres d’une rangée alignés quand un titre passe sur deux lignes, la flèche d’une case qui s’ouvre, le ton sur la ligne qui compare (`ds.minitiles` aussi), l’unité d’un chiffre en ligne, `.tile.is-wide` sur un téléphone ; le chiffre d’une case sur une ligne dans sa case, rapetissé au besoin, et la dernière de trois cases sur toute la rangée d’un téléphone (8.7.2) ; une liste coupée (`ds.seeAll`, le `more` de `ds.rank`, `ds.listSheet` et le focus rendu), les cinq dernières notifications envoyées et « Tout voir », la largeur d’un champ de recherche, `.go-links`, et l’écart entre une pièce et le lien qui la suit, à 1px de celui sous une liste, dans une carte et une fiche, à 390 et 1280px (10.0.2) ; les pièces d’une page de réglages : `ds.switch`, `ds.conn` et ses liens, `ds.fields` et sa ligne d’aide, `ds.notifications` ; les noms d’un tableau large gardés en vue sur un téléphone (`.tbl.is-held`, 9.0.0) ; les aperçus de Studio (9.0.0) : trois petites cases sur une ligne de téléphone, la case qui filtre, le ton sur la ligne du bas, la recherche dont la liste reste cachée tant qu’elle n’a rien |
| `letters.js` | aucune lettre coupée par sa boîte (8.30.0) : chaque ligne raccourcie de « … » de la vitrine, de la galerie et de son tableau de bord, sur un téléphone et sur un ordinateur, et les cinq vues de la barre de Bank, écrites « Égypte » (et la petite ligne sous le nom d’une ligne raccourcie comme le font les applis, 8.30.1) ; leurs dessins, tels quels puis coupés une demi-ligne plus loin, sont les mêmes : l’accent d’un É et le pied d’un g ou d’un p entiers |
| `mail.js` | le kit mail : ses morceaux n’écrivent que ses valeurs et ses polices, son bouton est une cellule cernée d’or qu’Outlook dessine aussi (8.8.0), ils chargent les polices du kit |
| `names.js` | une seule façon d’appeler et de nommer ; aucun ancien nom d’avant 3.0 dans `dist/` ; un nom de classe fait de mots, sans partie d’une ou deux lettres ni mot coupé, ceux d’avant dans une liste qui ne fait que raccourcir (9.0.0) |
| `photo.js` | la visionneuse, la grille de photos et son zoom, le bandeau photo et le lien retour ; les liens d’une photo (9.0.0) : le post et une page de l’appli, changés avec la photo, les flèches et le doigt qui tournent encore, la visionneuse fermée avant d’aller à la page, deux au plus, le post en https seulement, sous la légende sur un téléphone ; `ds.images.renew` (9.0.0) : le `srcset` signé de nouveau, celui qui n’a pas de nouvelles adresses retiré, trois images en une demande, deux essais pour un fichier disparu, une image redemandée chaque fois qu’elle expire, et la couverture de la vitrine |
| `roles.js` | les quinze rôles du texte, dans les sources et à l’écran, dans les deux thèmes ; l’italique |
| `showcase.js` | la vitrine : lisibilité, 11px au moins, une seule hauteur de contrôle, rien qui déborde ni rien de coupé sur un téléphone de 375px (la page de réglages aussi, à 360 et 375px et dans les deux thèmes, dans l’ordre commun et ses réglages ouverts : la ligne sous un champ dans son champ, les cases d’un groupe en colonne, une longue unité sur deux lignes au plus, la ligne d’une notification sur toute la largeur), le titre d’une carte à la même place avec ses outils ou sans, la légende d’une photo au-dessus de ses boutons, et sur un écran tactile une cible de 44px autour des boutons d’icône, des croix, des onglets et des pilules là où leur rangée a la place, aucune sur une autre ni sur ce qu’un doigt touche, sans rien bouger ; sur un téléphone, le menu de la vitrine qui reste en haut et allume la catégorie à l’écran, Bank, Studio, Selecta et les règles repliés à la première visite, ouverts d’un toucher ou par leur adresse, et la recherche qui mène à une pièce sous le menu |
| `settings.js` | une seule présentation des réglages (8.6.0) : les mêmes réglages dessinés par `ds.fields` et `ds.notifications`, et écrits par un serveur sans script (`checks/settings.html`), ont la même géométrie, à 375 et 1280px, dans les deux thèmes ; un texte, un choix, un long texte et un refus écrits par le serveur gardent les colonnes ; chaque interrupteur avant son nom, le nom de sa colonne au-dessus (sur un téléphone, à deux colonnes, le nom sous ses interrupteurs, sur toute la ligne, 8.7.2) ; la liste des notifications sur toute la largeur de sa carte |
| `site.js` | le kit du site : la barre et son menu, le lien retour, l’écran de chargement, les galeries, les icônes, la newsletter |
| `studio.js` | les pièces de Studio : le calendrier, les graphiques, les classements, les verdicts en rapport (8.9.0, « ×1,4 »), le choix de période, la nouvelle version, le direct |

Les vérifications des pièces (`bank.js`, `photo.js`, `site.js`) contrôlent aussi que leurs feuilles nomment un jeton pour chaque valeur.

## Ce qu’elles ne vérifient pas

Les applis ont leurs propres tests du design system : voir [Règles](regles.md#les-tests-des-applis).
Pour voir une appli avec une nouvelle version avant de la prendre : [Comparer avant et après](dans-une-appli.md#comparer-avant-et-après).
