# 🧩 Composants

Chaque feuille de style de `src/` et ce qu’elle dessine, rangée comme dans `dist/`. La vitrine les montre tous.
[← Retour au README](../README.md)

## Les fondations

| Fichier | Ce qu’il dessine |
|:--|:--|
| `tokens.css` | les couleurs, les polices, les arrondis (`--r-s`, `--r-m`, `--r-l`), la palette, les quinze rôles du texte, les deux thèmes ; l’interrupteur de chaque thème (`--switch-off`, `--switch-on`, `--switch-knob`, `--switch-knob-r`, 8.5.0) ; la flèche d’une case qui s’ouvre (`--arrow`, 8.6.0) ; la largeur la plus petite d’un champ de recherche (`--search-min`, 8.6.0) |
| `fonts.css` | les polices des deux thèmes, faites par `scripts/fonts.py`, et celle des drapeaux, nommée dans chaque famille (12.3.0) : Windows n’en a pas et écrit « FR » à la place ; un appareil qui a les siens les garde et ne la télécharge pas |
| `base.css` | les champs, les cases à cocher et le focus, les mêmes partout ; une ligne coupée de « … » qui garde ses lettres (`.one-line`, 9.0.0 : la place de l’accent d’un É et du pied d’un g donnée dedans par `--glyph-room` et reprise dehors ; le choix d’une pilule, d’une liste à chercher, le chiffre d’une petite case et le nom d’une vue de la barre à cinq vues la prennent aussi ; les lignes d’une ligne de liste, le sous-titre d’une fiche et les lignes d’un grand chiffre la prennent sans changer de hauteur, 9.0.1) ; la ligne sous un champ (`.field-note`, `is-good`, `is-bad`, `is-reserved`) ; l’étoile dorée d’un champ obligatoire (`.field-label.is-required`, ou `<span class="is-required">` dans une `.check`) ; un champ de recherche (`.search-field`) au moins aussi large que son texte d’aide, jamais plus que sa place (`--search-min`, 14em, 8.6.0) ; l’icône discrète d’un lien (`a.icon-link`), aussi sur un bouton (`button.icon-link`, 13.3.0 : copier un pseudo, un numéro ou une adresse avec `data-copy`) |
| `heads.css` | les titres des parties d’une page (`.title-1`, `.title-2`, `.title-3`) ; l’en-tête d’une page (`.page-head`, `.eyebrow`, `.lede`) ; les outils d’une page en icônes seules (`.page-tools`, 8.28.0), à droite de son titre et sur sa ligne, même sur un téléphone |
| `forms.css` | un champ et son étiquette (`.field-group`, `.field-label`), un formulaire en carte (`.card.is-form`), sur toute sa largeur avec ses champs deux par deux (`.is-wide`), `.field-row`, des champs côte à côte, l’un sous l’autre sur téléphone (`.field-duo`, `.field-trio` ; `.field-duo.is-amount`, un montant et sa devise, et `.field-duo.is-short`, deux champs courts, restent côte à côte sur téléphone, 8.20.0), un chiffre et son unité après la case, sans script (`.field-with-unit`, `.field-unit`, 8.5.0), des choix qui montrent chacun leur partie de la page, sans formulaire (`.choice-panels`, ses `.choices` puis ses `.choice-panel` dans le même ordre, 13.0.0), un compte qu'on choisit avec − et + (`.stepper`, `.stepper-value`, `.stepper-n`, `.stepper-of`, que `ds.stepper` fait, 8.18.0), les cases (`.check`, ses mots dans un `<span>` quand ils portent un lien, sans quoi le lien s’écarte d’eux ; `.check-hint`, `.checks` ; `.check-pick`, une case et sa ligne avec un choix à leur droite, comme le réseau d’un cadeau dans Studio, 13.2.0), un choix parmi quelques-uns dans une barre coupée en cases (`.choices`, un `div` `role=radiogroup` nommé par sa `.field-label`, et ses `label.choice` : un bouton radio caché, `.choice-title`, `.choice-text` dessous ; la choisie toute dorée, l’une sous l’autre sur téléphone sauf quelques mots courts (`.is-short`, 8.20.0), une liste qui peut s’allonger l’une sous l’autre sur tout écran, ses mots à gauche (`.is-list`, 11.7.0), sur toute la largeur d’un formulaire `.is-wide`), `.pager` |
| `page.css` | la page de Bank et Studio : son en-tête et son chargement, sa largeur, la place de la barre d’onglets, ses boutons carrés `.btn.is-icon` ; une pièce pour un téléphone seulement (`.phone-only`) ou pour tout écran plus large (`.phone-hidden`, 8.28.0) ; les liens qu’un iPhone pose sur une adresse, un nom ou un mot, lus comme les mots autour (`a[x-apple-data-detectors]`, 9.0.9) |

La palette nomme les banques, les catégories, les réseaux et les agendas : `--c-rouge`, `--c-corail`, `--c-orange`, `--c-ambre`,
`--c-jaune`, `--c-vert`, `--c-emeraude`, `--c-turquoise`, `--c-ciel`, `--c-bleu`, `--c-violet`, `--c-mauve`, `--c-rose`, `--c-ardoise`.

Les boutons carrés de l’en-tête sont plus discrets que ceux de la page au repos. Ils passent à l’or au survol et à l’appui,
et restent gris sans s’allumer quand ils n’ont rien à faire (`disabled`).

## Les marques et les contrôles

| Fichier | Ce qu’il dessine |
|:--|:--|
| `marks.css` | le carré de couleur (`.swatch`, `--swatch-size`, `.is-open` pour le vide), le point d’or (`.pip`) et le rouge, quand quelque chose ne va pas (`.pip.is-bad`), chacun avec ses mots en `title` et `aria-label`, la roue (`.spinner`, `--spin-size`, `--spin-time`), l’étiquette (`.tag`) ; un choix parmi des étiquettes de couleur, des boutons radio dans leurs étiquettes, chacune de sa couleur (`--a`) et celle choisie remplie de la sienne (`.tag-choices`, `.tag-choice`, 13.4.0) ; les étiquettes d’une ligne gardées ensemble après son nom (`.row-tags`), sur leur propre ligne sous le nom sur un téléphone (8.34.0) |
| `buttons.css` | `.btn` et `is-act`, `is-save`, `is-danger`, `is-icon` (carré, `--btn-icon-h`), `is-icon-phone` (son mot dans `.btn-words` sur un ordinateur, son icône seule et carrée sur un téléphone, 8.23.0), `is-select`, `is-large`, `is-busy` ; sur un écran tactile, une cible invisible de `--touch-target` (44px) autour d’un bouton d’icône, d’un bouton pilule, des croix (`.toast-close`, `.sheet-close`), des onglets et des pilules (`.pill`), des boutons posés sur une photo (`.tile-acts .btn`, 9.0.3), sans rien bouger, jamais plus loin que la moitié de l’écart de sa rangée (`--touch-x`, `--touch-y`, 9.0.0) |
| `tabs.css` | les onglets ; les vues d’une appli (`.tabs.is-bar`) ; un second niveau sous les onglets d’une vue, plus léger (`.tabs.is-sub`, 8.35.0 ; souligné depuis 9.0.8 : l’onglet choisi en or sur un trait d’or, un trait sous toute la rangée, un onglet à part au bout (`.is-end`), une icône dans la couleur de `--tab-ico` ; sur un téléphone, les icônes seules, sauf l’onglet choisi) ; `.tabs.is-icons`, des icônes seules ; les onglets d’une vue et ce qui agit sur elle, sur une ligne (`.tabs-line`, 8.23.0) |
| `pick.css` | la pilule (`.pill`, `.pill-value`, `.pills`) ; sur la ligne du titre d'une carte (`.ct > .pill`, `.ct-tools > .pill`), un mot doré et son chevron, sans boîte, comme le choix de période, sauf le mois entre deux flèches (`.periodnav`) qui garde sa boîte (11.6.0) ; le sélecteur avec recherche, le bouton pointillé qui ajoute (`.add-btn`), allumé tant que ce qu'il met en marche l'est (`[aria-pressed="true"]`) |
| `chosen.css` | l’or d’un choix fait, le même partout (`--chosen-ink`, `--chosen-bg`, `--chosen-line`) ; l’onglet choisi a le sien, `--tab-on-bg` |

* Chaque carré de couleur de ds est `.swatch` : ceux des filtres, du calendrier, des graphiques, des tuiles et du sélecteur.
* Chaque roue de ds est `.spinner`, à la même vitesse dans les deux thèmes.
* `.tag` est un mot court dans un petit cadre, dans sa couleur (`--a`, l’or par défaut) ou un ton (`.tag.is-good`, `.is-bad`, `.is-mid`), ou en gris pour ce qui compte moins (`.tag.is-faint`, 8.5.0 : une notification discrète).
* `is-select` est un `<label>` qui ouvre une liste : le menu natif, posé dessus et invisible, s’ouvre là où on touche.
* `is-large` est le gros bouton d’un site public, 63px en Vitrine.
* En Atelier, au survol et à l’appui, un bouton a son icône ou son texte et son bord en or. Sans bord (une croix de bulle), il prend un bord doré tracé à l’intérieur.
* Une vue de `.tabs.is-bar` : `<svg class="ico">`, `<span class="tab-label">` et le point d’or `<i class="tabn">`. Dans l’en-tête sur ordinateur ; sur téléphone, une barre en bas de l’écran, à 8px des bords quel que soit le nombre de vues (`--tabbar-w`, 8.30.3), aux coins d’un bouton, posée sur la place de la barre d’accueil d’un iPhone (`--tabbar-h`, `--tabbar-bottom`, 8.30.0 et 8.30.2).
* Un onglet peut être un lien (la langue de la page en `aria-current`) ou un bouton radio dans un `<label>`.

## Les surfaces

| Fichier | Ce qu’il dessine |
|:--|:--|
| `card.css` | `.card`, qui espace ses pièces d’un seul pas comme le panneau d’une fiche (`--card-flow`, 12px : cases, listes, tableaux, message, boutons, graphiques… sans marge à elles, un message et ses boutons, un titre de section et sa liste, une note gardant leur écart, 9.0.0 ; la ligne `.card-meta` après des chiffres aussi, et un titre de section a sa place au-dessus de lui sauf en tête de la carte ou sous son titre, et le choix de période en onglets, 9.0.1 ; un titre souligné, `h4.sect.is-ruled`, après une pièce, 9.0.2), son filet doré `.is-ruled`, sa couleur `.is-tinted`, la carte qu’on clique `.is-link`, son titre `.ct`, `.card-title` (un lien dedans garde l’allure du titre), `.card-meta`, la carte pliée `.is-folded`, des outils de son titre pour un téléphone seulement (`.ct-tools.phone-only`, 8.29.0), un lien doré dans son titre plutôt qu'un bouton (`.go-link.ct-tools`, « + Nouveau voyage », aussi haut qu'un bouton, 8.31.0), la photo de couverture (`.has-cover`, `.card-cover`, `.card-body`), le pied d'une carte (`.card-foot` : ses petits outils à gauche, son `.go-link` « Ouvrir → » à droite, en bas d'une carte à couverture, 8.18.0), le pied d'une liste ou d'une grille (`.acts > .note`, 9.0.2 : la note d'abord, à gauche, dans son rôle de note, les boutons poussés à droite, sur une ligne tant qu'ils tiennent, sinon la note au-dessus et les boutons à droite ; sans note, `.acts` ne change pas), `.grid-cards` (n’importe quels enfants, cartes ou non, chacun au moins `--grid-min` : `--col-s` 240px, `--col-m` 320px par défaut, `--col-l` 480px ; leur écart `--grid-gap`, 12px par défaut, 9.0.0 ; jamais plus de `--grid-cols` par ligne quand il est posé, 8.23.0), une colonne et le panneau collé à côté d’elle, qui passe au-dessus sur une tablette (`.with-aside`, le panneau en dernier, `--aside-w` 300px ou `.is-wide` 380px, 9.0.0) ; `.acts > .is-end` ferme une rangée de boutons à droite, comme « Tout retirer » après les copies, et passe sur sa propre ligne dessous sur un téléphone (13.1.0) |
| `avatar.css` | le logo à initiale (`.avatar`, rond avec `.is-round`) et ce que l’adresse désigne (`ds.seek`) |
| `msg.css` | le message durable, avec son icône, son ton et son action ; un tableau ou une liste juste dessous en reste séparé (8.21.0) ; ses boutons dessous, en `.acts` (8.29.0) |
| `toast.css` | la bulle, en bas à droite ; au-dessus de la barre d’onglets sur téléphone, de sa largeur (`--tabbar-w`), 12px au-dessus d’elle |
| `dialog.css` | la fenêtre qui demande avant une action sans retour, ou un court texte (`ds.confirm`) |
| `sheet.css` | la fiche (`.sheet`, `.sheet-panel`, `.sheet-close`, `.sheet-sub`, `.sheet-t`, `.sheet-fig`, `.sheet-acts`) : au milieu sur ordinateur, du bas sur téléphone ; le nom suivi de ses boutons carrés sur une ligne (`.sheet-title-row`), les boutons aussi loin de la petite ligne que de ce qui suit (10.4.0) ; la fiche d’une liste entière (`.sheet.is-list`, `.sheet-head`, `.sheet-list`), que `ds.listSheet` fait et remplit (8.6.0), son haut et sa liste espacés d’un pas comme une carte, rien sous un titre de section (9.0.1) ; les étiquettes (`.pills`) à 8px sous le nom de la fiche (9.0.1) ; une fiche à boutons, une colonne où les marges s’additionnent, espacée comme une fiche sans eux (9.0.2) ; le petit formulaire, aussi haut que ce qu’il montre (`.sheet.is-fit`, 8.19.0) ; ses boutons en bas à droite, une suppression à gauche, seule ou après « Dupliquer » (8.21.0, 8.25.0), collés en bas de la fenêtre, le vide au-dessus d’eux, et en vue pendant qu’un long formulaire défile (8.22.0) |
| `pop.css` | le panneau sous un bouton de la barre du haut (`.pop`, `.pop-panel`, `.pop-head`, `.pop-foot`, `.pop-count`) ; son pied, « Tout voir, 37 notifications → » et la flèche de la planche, seulement quand le panneau n’en montre qu’une partie (8.7.0) ; il descend jusqu’au bas de l’écran (moins `--pop-gap`), ses lignes entières quand l’écran les tient, sinon sa liste défile, coupée au milieu d’une ligne sous un fondu (`.has-more-below`, `.has-more-above`, posés par `ds.pop`), et des lignes `ul.rows` y gardent sa marge (8.7.1) |
| `viewer.css` | la visionneuse de photos (`.viewer`, `.viewer-count` : en haut à gauche, face à la croix et aussi haut qu’elle, 9.0.2 ; dans la barre d’une appli qui l’y pose, il y reste ; les flèches au milieu de la photo et non de l’écran, quelle que soit la hauteur de la barre, 9.0.4), et ce que `ds.viewer` y ajoute |

Une carte se plie avec `details.fold`, ou par son titre avec `ds.foldCard`.

## Les données

| Fichier | Ce qu’il dessine |
|:--|:--|
| `tiles.css` | les grosses tuiles de raccourci, comme un widget de téléphone (`.shortcuts`, `.shortcut` : une grande icône dorée en haut, ses mots en bas, deux par ligne sur un téléphone et quatre sur un ordinateur, 11.6.0) ; les chiffres en tuiles (`.tiles`, `.tile`, `.tile-unit`, `.tile-delta`, `.tile-note`), la forme compacte (`.tiles.is-compact`), `.is-cols`, `.tile.is-link`, `.tile.is-link.is-see`, `.tile.is-wide` ; la case qui filtre (9.0.0 : son titre un `button.row-link` que le clic sur la case enfonce, `aria-pressed="true"` bordée et éclairée d’or, sans flèche) ; le ton d’une case (`.tile.is-good`, `.is-bad`, `.is-mid`) colore aussi sa ligne du bas (9.0.0) ; trois petites cases (`.is-compact`) sur une ligne de téléphone, dans l’Atelier (9.0.0) ; les chiffres en ligne (`.stats`, `.stat`, `.stat-value`, `.stat-unit`, `.stat-label`) |
| `meter.css` | une barre par catégorie (`.meter`) ; la barre sous ses mots, un pas plus bas (`.meter-block`, `.meter-text`, 9.0.9) |
| `table.css` | le tableau qui se trie et se choisit (`table.tbl`, `.is-num`, `.tbl-ck`, `.tbl-main`, `.tbl-end`, `.tbl-wide`, `.tbl-phone`), ses groupes de colonnes (`thead tr.is-group`, la première cellule de chaque groupe `.tbl-colgroup-start` : le groupe à part, son trait à lui, le tableau à sa largeur), en cartes sur téléphone (`.is-cards`, `.tbl-sortmenu`), le lien d’une ligne qui s’ouvre (`tr.is-link a.row-link`, sans trait dessous ; `.row-link.is-go` met après le nom la flèche dorée de « Ouvrir », 11.2.0), le total sous ses colonnes (`tfoot`, son nom dans un `th`), la barre du choix (`.selbar`, `.selbar-n`, `.selbar-x`, `.selbar-acts`) ; la colonne des noms gardée en vue quand un tableau large défile de côté (`.tbl.is-held`, 9.0.0 : sa première colonne collée à gauche, sur le fond de la carte) |
| `rows.css` | les lignes séparées d’un trait (`ul.rows`, `--row-py`), en cartes (`.is-cards`), `.rows-head`, `.tint` (et son icône, `.tint > .ico`), les paires de mots (`dl.facts`) ; les photos d’un post en tête de sa ligne (`.row-thumb`, `.row-thumb-n`, `.is-video`, `.is-empty`, `.rank.has-thumb`) ; les stories d’un jour en vignettes (`.thumb-strip`, `.thumb-strip-photo`, `.thumb-strip-fig` : un chiffre plus large que sa vignette passe à la ligne à ses espaces, une date `.is-date` dans les lettres de la légende, son année sous elle, 9.0.2 ; sans marge à elle, le pas d’une carte après une pièce et les 6px de son titre dans une fiche à boutons, 10.0.2 ; `.is-best`) ; la ligne jugée (`ul.rows.is-scored`, ses chiffres `.row-figs`), sur une ligne sur un ordinateur, sur deux sur un téléphone, les chiffres sous le nom ; une ligne sans heure (`.row-date.is-none`), sa colonne gardée sur un ordinateur, laissée au titre sur un téléphone ; les lettres d’une longue liste (`ds.alphabet`, 9.0.0) : un titre par lettre tenu en haut (`.alphabet-head`), la colonne des lettres au bord de l’écran (sur téléphone, dans la carte, aussi loin de son bord que des icônes des lignes, 9.0.4), au-dessus de la barre du bas et hors de l’encoche (`.alphabet`, `.alphabet-letter`), la lettre montrée en grand pendant le geste (`.alphabet-shown`), la liste qui leur fait place quand elles couvriraient ses lignes, ses lignes à 12px au moins des lettres, 8px sur téléphone (`.has-alphabet`, 9.0.2 ; 9.0.4) ; une barre fixe en haut règle `--alphabet-top` ; la colonne posée une fois en bas de l’écran, 20px par lettre quand toutes y tiennent (`--alphabet-pitch-tall`), sinon 18px (`--alphabet-pitch`) et des points entre elles sur un écran trop court (`.alphabet-letter.is-dot`), une prise de `--touch-target` de large qui dépasse de `--alphabet-reach` la première et la dernière, la lettre sous le doigt allumée (`.alphabet-letter.is-on`, 10.0.3) ; la colonne sur un ordinateur seulement : sur un téléphone, un bouton rond A–Z au-dessus de la barre (`.alphabet-open`, 48px, à `--alphabet-gap` de ce qui suit la liste) ouvre une fiche `.sheet.is-fit.alphabet-sheet` sans titre, une grille de six colonnes (`.alphabet-grid`) de lettres de 56px de haut (`.alphabet-cell`, la lettre où l’on est `.is-on`, en or, celles sans personne éteintes, `:disabled`), et le titre d’une lettre se touche (10.1.0) ; une icône-lien qui termine une ligne reste à sa droite même quand la ligne passe à la ligne, sa cible élargie sur un écran tactile à l’écart qui la précède et à la hauteur de sa ligne (13.3.0) |

Une case se lit toujours dans le même ordre (l’étude des cases, 8.6.0) : son titre, son chiffre et son unité (à l’encre
dans Atelier, en or dans Vitrine, comme les petites cartes du site), la ligne qui compare, seule en vert ou en rouge,
puis une petite ligne pour la période ou le détail. Le chiffre tient sur une ligne : trop long, il rapetisse (8.7.2).

```html
<div class="tile"><dt>Fin du mois estimée</dt>
  <dd>412,34€<span class="tile-delta is-good">+112,34€ par rapport à la marge</span></dd>
  <span class="tile-note">marge 300€</span></div>
```

* Le ton d’une case (`.tile.is-good`, `.is-bad`, `.is-mid`, le `tone` de `ds.minitiles`) colore sa ligne qui compare, jamais son chiffre (8.6.0). Une ligne qui compare peut porter son propre ton (`.tile-delta.is-bad`).
* `.tiles.is-compact` est pour le haut d’un écran. Vitrine la dessine en petites cartes ombrées, le chiffre en or au-dessus de son titre, la petite ligne du bas en dessous (8.6.0). Sa ligne qui compare passe à la ligne (8.6.0).
* `.tiles.is-cols` fixe les colonnes : `--tile-cols` (4), `--tile-cols-phone` (2) sur téléphone. Les chiffres d’une rangée restent alignés quand un titre passe sur deux lignes, et les petites lignes du bas aussi (8.6.0) : chaque case partage les trois lignes de sa rangée, tant que ses cases ne tiennent qu’un titre, un chiffre et une petite ligne.
* Le titre d’une case peut commencer par une icône (`<dt><svg class="ico">…</svg>Titre</dt>`, 11.5.0) : en or, comme celle d’un titre de carte, le titre gardant son gris.
* `.tile.is-wide` (8.6.0) : sur un téléphone, dans `.tiles.is-cols`, une case seule sur sa rangée la prend en entier.
* `.tile.is-link` s’ouvre d’un clic n’importe où, par son lien `a.row-link` (Tab l’atteint). Elle dessine sa flèche après son titre, celle de la planche (8.6.0) : une appli n’écrit plus « → » dans ses mots. La flèche est au milieu des capitales du titre, et ne passe jamais seule à la ligne : quand un mot remplit la case, elle déborde dans sa marge (8.14.1).
* `.tile.is-link.is-see` ne mène pas ailleurs : elle ne montre qu’une partie de la liste en dessous (les entrées de Bank, un second clic les remet toutes). À la place de la flèche, un œil apparaît quand la souris est dessus ou que Tab est sur son lien (8.14.0).
* `.stat-unit` (8.6.0) : l’unité d’un chiffre en ligne, petite et discrète, comme celle d’une case : `<span class="stat-value">6<span class="stat-unit">photos</span></span>`.
* Le chiffre d’une case tient sur une ligne, jamais coupé au milieu (« 57 / 900 »). Trop long, ds le rapetisse jusqu’à 11px, jamais en dessous, puis le passe à la ligne, dans toutes les cases depuis 8.7.2 (`ds.fitFigures` ; `.tiles.is-shrink`, qui ne changeait plus rien, est parti en 9.0.0).
* Sur un téléphone, deux cases par rangée : la dernière seule prend toute la rangée (8.7.2).
* Les règles du tableau sont dans `ds.css`, pour les listes de Selecta ; son tri et son choix restent dans `ds-tools.js`.
* Une ligne qui s'ouvre (`ul.rows > li.is-link`) et dont le nom est un lien (`.row-title > a`) s'ouvre en entier par ce lien : un clic n'importe où sur elle est un clic sur le nom, une autre icône, un bouton ou un pli restent au-dessus. Le nom garde l'encre de la ligne, sans trait dessous. En cartes (`.is-cards`) depuis toujours, dans une liste simple depuis 8.33.0 ; une étiquette se pose juste après le nom (`.row-title > .tag`).

## Les pièces publiques et les pages

| Fichier | Ce qu’il dessine |
|:--|:--|
| `public.css` | la pastille (`.badge`, rouge pour complet `.is-bad`, pâle pour bientôt `.is-soft`, à l’encre pour terminé `.is-done`), l’en-tête de section (`.section-head`, `.section-sub`), le pied de page (`.site-footer`), qui reste en bas d’une page courte ; un film cadré comme une photo (`.video-frame`) |
| `steps.css` | les étapes (`.steps`, `.steps-dot`, `.steps-title`, `.steps-text`) : numérotées par la liste, un picto dans un anneau, un trait d’anneau en anneau, l’une sous l’autre sur téléphone ; ce qu’il faut savoir avant de demander (`.key-facts`, `.key-facts-item`, `.key-facts-title`, `.key-facts-text`), deux côte à côte sur un bandeau doré clair, et le plus important sur toute sa largeur au-dessus (`.key-facts-item.is-wide`) ; un bandeau à part, sans l’or, dans un trait fin (`.key-facts.is-outline`) |
| `hero.css` | le bandeau photo (`.hero`) : `.is-full`, `.is-band`, `.is-short`, `.is-bottom`, `.is-parallax` ; ses tailles en jetons `--hero-*` ; un film à la place de la photo (`video.hero-img`), sur ordinateur seulement ; les outils d’une page dans son coin en haut à droite (`.hero > .page-tools`, 8.28.0) |
| `topbar.css` | la barre du haut (`.topbar`, `.topbar-in`, `.topbar-brand`, `.topbar-nav`, `.topbar-link`, `.topbar-icon`), `.is-site`, `.has-back` |
| `backlink.css` | le lien retour (`.back-link`), `.on-photo` sur une photo ; le lien qui mène plus loin (`.go-link`, « Tout voir, 48 arrivées → » de `ds.seeAll`, sa flèche qui avance sous le pointeur) ou qui agit, son icône devant ses mots (« + Nouveau voyage », son « + » immobile, 8.31.0) et les liens au pied d’un bloc, l’un sous l’autre (`.go-links`, 8.6.0), centrés sous une ligne centrée (`.go-links.is-center`, 9.0.0), aussi loin de ce qu’une pièce dessine au-dessus d’eux que des derniers mots d’une liste, qui gardent l’air de leur ligne : sous des cases, une grille de photos, une rangée de posts, des lignes en cartes, un tableau en boîte ou des paires de mots (`--row-air`, 10.0.2), et sous la ligne d’un grand chiffre (`a.big-fig-link`), aussi loin de ce qui suit que de cette ligne, 16 px, et plus près sur un téléphone, 6 px dessus et 10 dessous (10.2.1) ; le lien discret (`.go-link.is-quiet`, 9.0.4), gris comme un texte secondaire, doré seulement sous le pointeur, au focus ou quand on appuie, 44 px de cible sous le doigt : ce qui défait d’un coup sous l’action principale (« Tout retirer », « Tout effacer », « Réinitialiser »), seul sur sa ligne |
| `photogrid.css` | la grille de photos (`.photogrid`, `.is-flush`), son zoom (`.photogrid-zoom`, `input.zoom-slider`) |
| `photokit.css` | le kit photo : `.dropzone` (ses boutons dans `.dropzone-acts`, côte à côte sur téléphone tant que leurs mots tiennent, 8.20.0 ; au travail sur les photos reçues, `.dropzone.is-busy`, sa phrase devient la roue et le compte, centrés ensemble, sans ligne de plus dessous, 13.1.0), `.upload-total`, `.upload-row`, `.tile-acts`, `button.box.on-photo`, `.is-picked`, `.tile-caption`, `.thumb-x`, la croix qui retire une photo d’une grille (`button.tile-remove`, 9.0.5 : dans le coin en haut à droite de sa case, un petit carré sombre aux coins arrondis et sa croix dorée (13.3.1, le disque rond avant), une cible de 44 px ; toujours visible sur un écran tactile, et là où un pointeur survole, seulement sur la case survolée ou sous le focus du clavier, en fondu, sans jamais quitter l’ordre de tabulation ; son `aria-label` vient de l’appli, et un clic sur elle n’ouvre pas la visionneuse), les logos des réseaux où une photo a paru (`.tile-marks`, 9.0.5 : en bas à gauche de sa case, à la place d’une légende et sans son voile, de petites icônes blanches sur un fond sombre discret ; aucun clic, le doigt ouvre la photo ; l’appli lui donne `role="img"` et son `aria-label`, « Postée sur Patreon, X et Instagram » ; 9.1.0 : après les icônes, le jour du post peut suivre, `<span class="tile-marks-date">14 déc.</span>`, au rôle légende, blanc, en chiffres tabulaires, sur un cartouche un peu plus sombre (`--veil`, 4,5:1 même sur une photo blanche), à côté des icônes et sur leur milieu tant qu’il tient, entier dessous sinon, jamais coupé, et dit aussi dans l’`aria-label`, « Postée sur Patreon, X et Instagram, le 14 décembre » ; sans lui, rien ne change), `.viewer-bar.is-tools`, sa ligne de légende (`.viewer-name`, au rôle texte depuis 9.0.5 ; 9.0.8 : jamais coupée, sur autant de lignes qu’il faut, au bas de la place de la plus longue ; un nom en lien, `.viewer-name a`, en or), ses liens (`.viewer-links`, 9.0.0 : une barre d’appli les reçoit là où elle pose un `.viewer-links` vide ; 9.0.2 : sur leur propre ligne sous le nom de la photo, qui passe à la ligne, des `.go-link` dorés hauts d’un doigt, chacun sa flèche ; ceux d’un autre site en tête, en pastilles bordées d’or côte à côte ; les actions, des `button.go-link` ; 9.0.4 : les posts dans `.viewer-sites`, les pages et les actions dans `.viewer-acts`, une seule ligne qui passe à la ligne sur ordinateur ; un lien `end: true` (`.is-end`) au bout de la dernière ligne, à droite (9.0.5) ; sur téléphone, quand `.viewer-acts` n’a que lui, au bord droit de la ligne des posts, qui défilent dans la place qui reste, et la barre perd une ligne (9.0.6) ; sur téléphone, deux lignes au plus, les posts puis les pages et les actions, chacune défilant de côté quand elle ne les tient pas, sans couper une pastille, fondue du côté où il en reste (`.has-more-left`, `.has-more-right`) ; sur téléphone, le logo d’un post (`.viewer-site-logo`) seul, avec ↗, à la place du nom de son site et de sa date, lus mais cachés (`.viewer-site-text`, 9.0.7 ; `.viewer-site-name` n’existe plus)) |
| `gallery.css` | le kit galerie, venu de Selecta : sa page, sa connexion, les cœurs, le choix, l’export, les notes, la cloche |
| `doc.css` | les petites pages d’une appli (`body.doc`) ; une page légale d’un site (`body.doc.is-legal`) ; imprimée, une page à signer (celle qui a un `.doc-sign`) tient sur une feuille A4 : petit texte, titres plus petits, marges de 1 cm |
| `settings.css` | la page de réglages, rangée sous `.settings` ; la ligne de version du bas (`.about-line`, hors de `.settings`) ; le journal d’une synchro : ses passages (`details.fold.log-run`, `.log-run-head`), ses lignes en colonnes (`.log-line`, `.log-time`, `.log-level`, `.log-where`, `.log-text`, `.log-took`) et le choix des lignes (`.tabs.log-show`) ; les réglages d’une synchro (`form.job-settings`, `.job-settings-fields`, `details.fold.job-settings-more`, `.job-settings-bar`, 8.5.0) ; les actions d’une connexion (`.conn-acts`) ; la liste des notifications (`.notify`, `.is-cols`, `.notify-head`, `.notify-title`, `.notify-col`, `.notify-kinds`, `.notify-kind`, `.notify-name`, `.notify-kind-name`, `.notify-level`, `.notify-cell`, `.notify-none`, `.notify-text`, `.notify-fields`, `.notify-sent`, `.notify-when`, `.notify-what`, `.notify-empty`, `.notify-acts`, 8.5.0) |

* `.hero` seul est le bandeau des pages du site ; `.is-full` celui d’une page d’événement ; `.is-short.is-bottom` la couverture de Selecta.
* La page donne sa photo au bandeau : `style="--hero-photo: url('/chemin/depuis/la/racine.jpg')"`. Le chemin part de la racine, puisque c’est le fichier du design system qui le lit.
* La barre s’aligne sur la page : 1500px pour un outil, 1200px pour un site (`.is-site`).
* Un lien retour dans la barre (`.back-link.topbar-back`) se tient au bord gauche de l’écran s’il y a la place, sinon juste avant le nom.
* Les outils d’une page sur une couverture (`.hero > .page-tools`) font face au lien retour : en haut à droite, à la même hauteur et au même écart du bord, aussi hauts que lui, blancs sur la photo comme lui.
* Les mêmes outils dessinés deux fois, chacun où il tient : `.phone-only` sur la copie du téléphone, `.phone-hidden` sur l’autre (l’outil des workshops : ses boutons avec leurs mots sur la ligne des onglets sur un ordinateur, en icônes dans le coin de la couverture sur un téléphone).
* Une page légale a son en-tête (`.doc-head`, `.doc-sub`), ses parties (`.doc-section`), `.doc-notice`, le bloc à signer (`.doc-sign`…) et `.doc-foot`.

### La page de réglages

Ses cartes vont dans l’ordre commun (voir [Règles](regles.md#une-page-de-réglages)) : Synchros, les réglages de l’appli,
Notifications, Connexions, Compte. `settings.html` la montre en entier.

* La barre de liens vers les cartes (`nav.jump`, ses liens `.btn.is-pill`) ne se montre que sur un téléphone, sur une seule ligne qui défile, dans toutes les applis : une page ne la fait jamais passer à la ligne (Bank le faisait jusqu'au 11 décembre 2026).
* Une ligne `.outrow` finit par son bouton (« Se déconnecter », `.btn.is-danger`), qui reste à droite quand la ligne passe à la ligne ; jusqu'à 480px, ses boutons prennent toute la ligne, comme ceux du test (8.14.2).
* Les réglages d’une synchro s’ouvrent sous elle, dans la même boîte que son journal ; les réglages techniques sous « Avancé ». `ds.jobs` les dessine (voir [Fonctions](fonctions.md#une-page-de-réglages)).
* Une synchro à plusieurs lignes n’a pas de ligne de rythme : chaque ligne dit le sien, et ses réglages se rangent sous le nom de leur ligne, son rythme en premier (8.32.0).
* La liste des notifications : le téléphone d’abord, puis une ligne par sorte, son interrupteur avant son nom, son niveau en mot (`.tag.notify-level` : urgent en rouge, normal en or, discret en gris), un seuil sous elle au besoin ; puis les dernières envoyées et le test. Avec une colonne d’interrupteurs par moyen (`.notify.is-cols` : « Téléphone », « Mail »), les interrupteurs en tête de la ligne, avant le nom, sous le nom de leur colonne (8.6.0 : ils étaient au bout) ; sur un téléphone, la ligne d’une sorte (`.notify-text`) et ses chiffres passent sous ses interrupteurs, sur toute la largeur (8.5.1).
* Hors d’une page `.settings` (le formulaire de Selecta), on pose ces pièces dans un `<div class="settings">`.
* Un chiffre et son unité dans un formulaire qui n’est pas une page de réglages (une carte `.card.is-form`), sans script : `<span class="field-with-unit"><input type="text" inputmode="numeric" aria-describedby="u-calme"><span class="field-unit" id="u-calme">min</span></span>`, dans un `.field-group`. L’unité a l’allure de celle de `ds.fields`, et ne va jamais entre parenthèses dans l’étiquette. Sur une page de réglages, un chiffre est une ligne `.field` (plus bas).
* L’interrupteur (`label.switch`) a ses jetons dans chaque thème : en Vitrine, gris éteint, or allumé, son bouton blanc et carré.
* La ligne de version (`p.about-line`, 10.3.0) finit la page, sous sa dernière carte : centrée, en légende grise, « design system 10.3.0 » en or et sans soulignement. Elle n’est pas rangée sous `.settings`, pour les réglages de l’admin de Selecta. `ds.aboutLine` l’écrit (voir [Fonctions](fonctions.md#dsaboutlineapp-version-1030)).

#### Une seule présentation (8.6.0)

La même dans Bank, Studio et Selecta ; seul le thème change, ses couleurs et ses polices. `settings.html` la montre dans
les deux (`settings.html?theme=vitrine`), et `checks/settings.js` compare ce que dessine ds à ce qu’écrit un serveur.

* Chaque carte ou section prend toute sa largeur, la liste des notifications aussi, à une colonne comme à deux.
* Un interrupteur est toujours avant son nom, à gauche : celui d’une sorte de notification, d’une ligne de synchro, de `ds.switch`.
* Un réglage est une ligne : son étiquette et son aide à gauche, sa case à droite. Un chiffre a son unité après sa case et sa ligne « Par défaut … » sous son aide ; un texte, un choix ou un curseur prend une colonne de 18em au bout de la ligne. Sur un téléphone, un chiffre reste à côté de son étiquette ; un texte, un choix ou un curseur passe dessous, sur toute la ligne, son aide sous lui, comme un long texte à toutes les largeurs.

#### Écrit par le serveur, sans script

Une page faite sur le serveur (Selecta) écrit les mêmes lignes que `ds.fields`, dans une `.settings`. Les milliers
s’écrivent avec une espace insécable (`1&nbsp;440`), comme `ds.number`.

Un chiffre, son unité et sa ligne « Par défaut … » (l’aide et l’unité peuvent manquer) :

```html
<div class="group"><h3>Mails aux clients</h3>
  <div class="field"><label class="lab" for="remind">Relancer au bout de</label>
    <div class="help">Une relance par galerie. <span class="def">Par défaut 7 jours, entre 1 et 90 jours.</span></div>
    <div class="inp"><input id="remind" name="remind" type="text" inputmode="numeric" min="1" max="90" value="7"><span class="unit">jours</span></div></div>
</div>
```

Un texte (une adresse), dans le même groupe :

```html
<div class="field"><label class="lab" for="to">Adresse des mails</label>
  <div class="help">Laisser vide pour l’adresse du compte.</div>
  <div class="inp"><input id="to" name="to" type="email" autocomplete="email" value="studio@exemple.fr"></div></div>
```

Un choix :

```html
<div class="field"><label class="lab" for="layout">Affichage par défaut</label>
  <div class="help">Ce que voit un client à sa première visite.</div>
  <div class="inp"><select id="layout" name="layout"><option value="grid" selected>Grille</option><option value="masonry">Mosaïque</option></select></div></div>
```

Un curseur (`<input type="range">`) prend la même colonne qu’un texte. Un long texte (`<textarea>`, un mot d’accueil)
passe sous son étiquette, sur toute la ligne, son aide dessous, à toutes les largeurs :

```html
<div class="field"><label class="lab" for="welcome">Mot d’accueil</label>
  <div class="help">En tête de chaque galerie.</div>
  <div class="inp"><textarea id="welcome" name="welcome" rows="2"></textarea></div></div>
```

Un refus, sous l’aide, la case en rouge :

```html
<div class="field"><label class="lab" for="raw">Extension des RAW</label>
  <div class="help">Celle de l’export de Lightroom.</div>
  <div class="inp"><input id="raw" name="raw" type="text" value=".CR3 !" aria-invalid="true" aria-describedby="raw-error"></div>
  <small class="field-note is-bad" id="raw-error">Une extension de 1 à 8 lettres ou chiffres.</small></div>
```

Les notifications à deux colonnes : le titre, le nom des colonnes, puis chaque sorte, ses interrupteurs avant son nom
(une case du formulaire chacun, qui marche sans script), sa ligne après (« — » pour un moyen qu’elle ne prend jamais) :

```html
<div class="notify is-cols">
  <div class="notify-head"><h3 class="notify-title">Ce qui me prévient</h3><span class="notify-col">Téléphone</span><span class="notify-col">Mail</span></div>
  <ul class="notify-kinds">
    <li class="notify-kind">
      <span class="notify-cell"><label class="switch"><input name="phone" value="DONE" type="checkbox" role="switch" aria-label="Sélection terminée · Téléphone" checked></label></span>
      <span class="notify-cell"><label class="switch"><input name="mail" value="DONE" type="checkbox" role="switch" aria-label="Sélection terminée · Mail"></label></span>
      <span class="notify-name"><span class="notify-kind-name">Sélection terminée</span> <span class="tag notify-level">normal</span></span>
      <span class="notify-text">Dès qu’un client termine : ses photos choisies et ses notes.</span></li>
  </ul></div>
```

Une sorte coupée partout prend `is-off` (son nom en gris). Un oui ou non hors de cette liste est un interrupteur, ses mots
après lui : `<label class="switch"><input type="checkbox" role="switch" name="welcome" checked> Mail de bienvenue</label>`.

Le réglage « Lignes par liste » (8.7.0, voir [Règles](regles.md#une-liste-coupée)) est un chiffre comme les autres, dans
un groupe « Affichage » parmi les réglages de l’appli :

```html
<div class="group"><h3>Affichage</h3>
  <div class="field"><label class="lab" for="listRows">Lignes par liste</label>
    <div class="help">Avant « Tout voir ». Une liste seule sur sa carte en montre le double. <span class="def">Par défaut 5 lignes, entre 3 et 20 lignes.</span></div>
    <div class="inp"><input id="listRows" name="listRows" type="text" inputmode="numeric" min="3" max="20" value="5"><span class="unit">lignes</span></div></div>
</div>
```

Le pied d’une liste coupée (8.7.0) : une page sans fiche (`ds.listSheet`) lie la page de la liste entière, avec les mêmes
mots et la même flèche que `ds.seeAll`, seulement quand la liste est coupée. Le serveur coupe comme `ds.cut` : il lit
`n + 1` lignes et le total, les montre toutes quand le total est au plus `n + 1`, sinon les `n` premières (`n` : le
réglage de l’appli, 5 par défaut). Plusieurs liens vont dans un `.go-links`, « Voir le détail » sous « Tout voir ». Le pied d’un panneau (`.pop-foot`, la
cloche) prend les mêmes mots et la même flèche :

```html
<ul class="rows">…cinq lignes…</ul>
<a class="go-link" href="/admin/notifications">Tout voir, 14&nbsp;notifications<svg class="ico" aria-hidden="true"><use href="/ds/icons-8.7.0.svg#i-arrow-right"/></svg></a>
```

## Les outils, dans `ds-tools.css`

| Fichier | Ce qu’il dessine |
|:--|:--|
| `period.css` | l’en-tête de période de Bank et Studio : le grand titre qui ouvre le sélecteur, les flèches à droite ; un mois entre ses flèches au bout du titre d’une carte (`.periodnav.is-step`), sous le titre sur un téléphone ; un pas sous l’en-tête (`--card-flow`), dans une carte ou hors d’elle (9.0.1) |
| `periodpick.css` | le choix de période : des onglets sur ordinateur ; sur téléphone, un mot doré et son chevron, sans boîte (« 1 AN ▾ »), sur la ligne du titre d'une carte ; en onglets partout (`.is-tabs`), sur sa propre ligne, espacé comme les onglets (9.0.1) |
| `datepick.css` | le choix de date et de période, venu de Bank |
| `reorder.css` | déplacer à la poignée (`.grip`) |
| `live.css` | le témoin « nouvelle version » (`.btn.is-icon.newver`, `.newver-pip`) |
| `panel.css` | le panneau de filtres, venu de Studio : l’onglet sur le bord, le panneau, le tiroir sur téléphone |
| `status.css` | l’état des sources, en bas de page |
| `figures.css` | les classements (`.ranks`), « Tout voir » sous un classement coupé (le `more` de `ds.rank`, 8.6.0), les mini-tuiles (`.minitiles`, `.is-fit`), les verdicts (`.verdict` : leur rapport, « ×1,4 », en vert, en jaune ou en rouge, 8.9.0 ; dans la grande forme, le chiffre d’où il vient dessous, `.verdict small`, 8.10.0) |
| `chart.css` | les graphiques ; la couleur d’une série est un jeton de la palette, posé en `--n` |
| `calendar.css` | le calendrier, venu de l’agenda de Studio : le mois, la semaine, la liste |

## Le kit du site, dans `ds-site.css`

| Fichier | Ce qu’il dessine |
|:--|:--|
| `sitebase.css` | la base d’une page, l’écran de chargement (`.page-loader`), `.landscape-warning`, `.subtitle`, `.golden-divider-after`, `.pill-link` (sans `href`, une étiquette qui ne bouge pas au survol) |
| `sitebar.css` | `.back-button`, la barre qui apparaît après l’en-tête (`.topbar.is-site.sticky-nav`), le menu du téléphone (`.mobile-menu`…) |
| `banners.css` | les bandeaux du pied des pages : réseaux (`.social-banner`), newsletter (`.signup-banner`) |
| `event.css` | les blocs d’une page d’événement : sections, modèles (`.model-card-full` à quatre photos, ou à cinq : la grande à côté de quatre petites sur deux rangées ; `.models-more` après eux, pour ceux qui ne sont pas encore annoncés : leur nombre `.models-more-count`, le filet doré `.models-more-label` et une ligne `.models-more-text` ; `.photo-credit` dans une photo, le nom de son photographe en bas à droite, repris sous la photo dans la visionneuse), lieu, accès, programme (ses sessions en choix, chacune montrant son programme : `.choice-panels` de `forms.css` ; une journée de shooting heure par heure, `ol.day-timeline`, chaque ligne `.day-timeline-time`, une icône et `.day-timeline-what`, les repas et le repos plus discrets en `li.is-pause` ; une sortie dans les jours de shooting : `.schedule-outing`, sa photo `.schedule-outing-photo`, quand `.schedule-outing-when`, le lieu `.schedule-outing-name` et comment on y va `.schedule-outing-note`), réservation (son formulaire, l’accompagnant, les façons d’écrire en pastilles au pied du formulaire, `.contact-links`), FAQ, galeries |
| `home.css` | l’accueil (`<body class="home">`), qui défile écran par écran |
| `eventslist.css` | la liste des événements, en cartes à couverture ; ses modèles sous un filet doré (`.event-card-models-label`), leurs prénoms centrés (`.event-card-model-names`, un `.event-card-model-name` chacun) et ceux à venir (`.event-card-models-more`) ; le pied d’une carte, son bouton à droite, se cale en bas de la carte |
| `newsletter.css` | la page de la newsletter |
| `testimonials.css` | le bandeau des témoignages, chacun dans une carte |
| `sitetext.css` | le texte courant justifié sur téléphone, sans couper un mot |

* L’écran de chargement s’ôte par `window.hideLoader()`, au plus tard après 5 s. Un toucher le traverse pendant son fondu, et il est caché (`hidden`) une fois fondu, sa roue arrêtée (9.0.10).
* L’invite à redresser un téléphone couché paraît quand `window.dsLandscapeWarning` est vrai.
* Une page d’événement peut prendre `.info-box.is-left`, `.gallery-grid-duo`. Elle n’a plus de prix (6.0.0).
