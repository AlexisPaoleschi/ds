# Changelog

## 13.4.1 · 29 décembre 2026

L'interrupteur et le point d'une ligne de synchro restent sur sa première ligne.

- `.job-parts` : quand l'erreur d'une ligne, ou son nom, tient sur plusieurs lignes, l'interrupteur et le point restent en face de la première au lieu de se centrer sur toute la hauteur. Le nom et ce qui est dit de la ligne prennent l'interligne du texte, qu'ils avaient déjà par héritage.
- Aucune page n'a rien à changer.

## 13.4.0 · 29 décembre 2026

Un choix parmi des étiquettes de couleur, pour dire où en est une personne.

- `.tag-choices` et `.tag-choice` : des boutons radio dans leurs étiquettes, côte à côte et sur plusieurs lignes s'il le faut. Chacune a sa couleur (`--a`, comme `.tag`) et son point, celle choisie est remplie de sa couleur. L'outil des workshops s'en sert pour le statut d'un participant, avec les couleurs de Notion.
- Aucune page n'a rien à changer.

## 13.3.1 · 28 décembre 2026

La croix qui retire une photo d'une grille devient un petit carré aux coins arrondis.

- `.tile-remove` : un carré sombre de 32px aux coins arrondis et sa croix dorée, comme les autres boutons, à la place du disque rond. Sa cible reste de 44px, dans le coin en haut à droite de la case, et le survol le dore toujours.
- Aucune page n'a rien à changer.

## 13.3.0 · 26 décembre 2026

L'icône-lien devient aussi un bouton, pour copier ce qui est écrit au bout d'une ligne.

- `button.icon-link` : la même icône discrète que `a.icon-link`, sur un bouton. Avec `data-copy`, elle copie un pseudo, un numéro ou une adresse, et la bulle dit ce qui a été copié. Studio s'en sert dans la fiche d'une personne de l'Annuaire.
- Une icône-lien qui termine une ligne de liste (`ul.rows`) reste à sa droite, même quand la ligne passe à la ligne. Sur un écran tactile, sa cible s'élargit à l'écart qui la précède et à la hauteur de sa ligne, sans couvrir un lien ni la ligne voisine.
- Aucune page n'a rien à changer.

## 13.2.0 · 26 décembre 2026

Le logo de Reddit rejoint les logos des réseaux, et une case peut porter un choix à sa droite.

- `#i-reddit` : le logo de Reddit, pris chez Simple Icons comme les autres logos de marque, dans le groupe « Réseaux et services ». La planche compte 215 icônes.
- `.check-pick` : une case (`.check`), sa ligne (`.check-hint`) et, à leur droite, un choix qui tient à côté des deux, comme un `.btn.is-select`. Studio s'en sert pour le réseau de chaque cadeau de Patreon.
- Aucune page n'a rien à changer.

## 13.1.0 · 25 décembre 2026

Un dépôt de photos dit où en est sa lecture sans ajouter de ligne, et une rangée de boutons se ferme à droite.

- `.dropzone.is-busy` : pendant que la page lit les photos reçues, la phrase du dépôt devient la roue (`.spinner`) et le compte, centrés ensemble («&nbsp;Empreintes : 3 sur 8 photos…&nbsp;»). Rien ne s'ajoute sous le dépôt, la page ne bouge pas. La page ne change que les mots : la roue continue de tourner sans repartir à zéro.
- `.acts > .is-end` : ce qui ferme une rangée de boutons à sa droite, comme «&nbsp;Tout retirer&nbsp;» après les copies. Sur un téléphone, il passe sur sa propre ligne, dessous.
- Aucune page n'a rien à changer.

## 13.0.2 · 22 décembre 2026

Une page à signer imprimée garde sa place pour le texte.

- Sur papier, l'encadré d'une page à signer (`.doc-notice`) tient sur une ligne : moins de marge intérieure et un interligne serré. Le texte reprend l'interligne « texte » (`--lh-text`), et l'en-tête (`h1`, `.doc-sub`) se resserre un peu : la page tient toujours sur une feuille A4.

## 13.0.1 · 22 décembre 2026

Une page à signer, comme une model release, tient sur une seule feuille A4 quand on l'imprime.

- Sur papier seulement, une page de document qui a un bloc de signatures (`.doc-sign`) prend le petit texte (environ 10 pt, la taille d'un contrat), des titres de section plus petits (le rôle titre 3), des espacements plus serrés et des marges de 1 cm (`@page sign`). À l'écran rien ne change, et une page sans signatures s'imprime comme avant.

## 13.0.0 · 22 décembre 2026

Le programme d'un événement se lit session par session, et une journée de shooting heure par heure, repas et repos compris.

- `.choice-panels` : des choix comme ceux d'un formulaire (`.choices`), suivis d'un `.choice-panel` par choix, dans le même ordre. Le choix coché montre le sien et cache les autres ; le premier se montre tant que rien n'est coché. `ds.choicePanels(holder)` les branche, ceux de la page dès le chargement (dans `ds.js` et `ds-site.js`).
- `ol.day-timeline` : une journée ligne par ligne, l'heure (`.day-timeline-time`), une icône et ce qu'on fait (`.day-timeline-what`). Les séances sont en clair, l'icône dorée ; les repas et le repos (`li.is-pause`) plus discrets.
- Retirés, parce qu'ils ne servent plus : `.schedule-list`, la liste des séances, que `ol.day-timeline` remplace, et `.section-subtitle.session-title`, le titre de chaque session, que les choix remplacent (`.section-subtitle` ne servait qu'à lui). Une page qui s'en sert passe à ces deux pièces.

## 12.3.1 · 22 décembre 2026

À côté de la photo des organisateurs, les liens (le bouton Instagram) tombent au ras du bas de la photo quand le texte est plus court qu'elle, au lieu de flotter plus haut ou plus bas selon la longueur du texte.

- `.organizer-bio` va jusqu'au bas de la photo, et `.organizer-links` s'y pose (`margin-top: auto`). Un texte plus long que la photo garde ses liens juste en dessous, avec le même écart qu'avant ; sur téléphone, rien ne change.
- Aucune page n'a rien à changer.

## 12.3.0 · 22 décembre 2026

Un drapeau se voit aussi sur Windows, qui n'en a pas dans ses polices et écrivait « FR » ou « IT » à la place.

- Nouveau : `fonts/flags.woff2` (76 Ko), une police qui n'a que les drapeaux, nommée dans les cinq familles de polices (`--font-…`). Un navigateur ne la prend que sur une page qui montre un drapeau, et seulement si l'appareil n'a pas les siens : un iPhone ou un Mac gardent leurs drapeaux.
- Aucune page n'a rien à changer : un drapeau s'affiche partout où il est écrit, avec ou sans `.flag`. L'appli copie la police avec les autres.

## 12.2.1 · 21 décembre 2026

Sur téléphone, un document à signer ou à lire (`body.doc` : conditions, model release) n'est plus justifié : dans ses paragraphes, des espaces devenaient plus larges qu'un mot.

- Ses paragraphes, ses listes et ses encadrés sont alignés à gauche sur téléphone, comme ils l'étaient déjà sur ordinateur.
- Aucune page n'a rien à changer.

## 12.2.0 · 21 décembre 2026

Les modèles pas encore annoncés d'une page d'événement ne sont plus des cartes vides : un bloc dit combien il en reste, après les modèles connus.

- Nouveau : `.models-more`, centré, avec le nombre en grandes lettres dorées (`.models-more-count`, « +2 »), un filet doré qui porte son mot au milieu (`.models-more-label`, « Models to be announced ») et une ligne en petites capitales (`.models-more-text`).
- La vitrine le montre après les modèles du kit du site.
- Aucune page n'a rien à changer.

## 12.1.1 · 21 décembre 2026

Sur téléphone, les cadres d'une page d'événement aux lignes courtes ne sont plus justifiés : leurs espaces devenaient plus larges qu'un mot.

- Alignés à gauche : le cadre de contact (`.info-box.is-left p`, dont l'adresse e-mail ne se coupe pas), les listes « What's included » et « What to bring » (`.info-list li span`), les étapes de réservation (`.steps-text`) et les chiffres clés (`.key-facts-text`).
- Le texte courant reste justifié : présentation, programme, FAQ, témoignages.
- Aucune page n'a rien à changer.

## 12.1.0 · 21 décembre 2026

Une sortie prévue pendant les jours de shooting (une plage, un arbre remarquable) se voit dans le programme d'une page d'événement, et plus seulement dans la galerie du lieu.

- Nouveau : `.schedule-outing`, une bande dans un jour du programme, avec la photo du lieu (`.schedule-outing-photo`), quand on y va en petites capitales dorées (`.schedule-outing-when`), son nom en lettres de titre (`.schedule-outing-name`) et comment on y va (`.schedule-outing-note`).
- La vitrine la montre dans le programme du kit du site.
- Aucune page n'a rien à changer.

## 12.0.0 · 21 décembre 2026

Les modèles d'une carte d'événement ne sont plus de petites têtes en noir et blanc : leurs prénoms s'écrivent sous un filet doré « The models », et ceux qui ne sont pas encore annoncés ont leur ligne. Majeure : deux classes disparaissent.

- Nouveau : `.event-card-models-label` (le filet doré, son mot au milieu), `.event-card-model-names` (les prénoms centrés, en lettres de titre, un point doré entre deux, sur des lignes de même longueur quand ils ne tiennent pas sur une) et `.event-card-models-more` (« + 2 to be announced », en petites capitales discrètes).
- Retiré : `.event-card-model` et `.event-card-model-avatar`. Un prénom reste un `.event-card-model-name`, dans `.event-card-model-names`.
- La vitrine montre le nouveau bloc sur la carte du kit du site et sur la liste des événements.

## 11.9.1 · 21 décembre 2026

Une pastille du site qui n’est pas un lien ne bouge plus au survol.

- `.pill-link` sans `href` (une modèle pas encore annoncée, « Coming soon ») : ni montée, ni ombre, ni or plus vif au survol, pour ne pas sembler cliquable. Un lien garde tout.
- Aucune page n’a rien à changer.

## 11.9.0 · 21 décembre 2026

Le menu de la barre du site reste au centre de la page, qu’elle ait un bouton ou non, et une photo qui n’est pas de nous porte le nom de son photographe.

- `.topbar.is-site .topbar-nav.is-center` : à partir de 1280 px, le menu est centré sur la page et non plus entre le nom et le bouton. Sans bouton, comme sur la page d’un événement passé, il ne glisse plus vers la droite.
- Plus étroit, il reste entre le nom et le bouton, pour ne jamais passer sur le nom.
- `.photo-credit` dans une photo d’une galerie du site (`.model-gallery-item`, `.portfolio-item`, `.gallery-item`) : « © Prénom Nom » en petites capitales blanches en bas à droite, comme dans le guide d’un atelier ; la visionneuse le reprend sous la photo.
- La vitrine les montre dans le kit du site, sur une fiche de modèle à cinq photos.
- Aucune page n’a rien à changer.

## 11.8.0 · 21 décembre 2026

Une fiche de modèle peut avoir cinq photos, pour une modèle sans biographie : la grande photo garde sa hauteur.

- `.model-card-full` avec cinq `.model-gallery-item` : sur un ordinateur, la grande photo à côté de quatre petites sur deux rangées, sous le nom ; sur un téléphone, la grande sur toute la largeur et les quatre autres deux par deux dessous ; sur un téléphone couché, la grande sur deux colonnes et deux rangées.
- Une fiche à quatre photos ne change pas.
- Aucune page n’a rien à changer.

## 11.7.0 · 21 décembre 2026

Une liste de choix qui peut s’allonger reste lisible, et la barre d’une page peut n’avoir aucun bouton.

- `.choices.is-list` : les choix l’un sous l’autre sur tout écran, leurs mots à gauche, pour une liste qui grandit (les événements d’une année). Sans `.is-list`, les choix restent côte à côte sur un ordinateur.
- La barre du site (`<div id="nav">`) : un `data-cta-label` vide n’y met aucun bouton, ni dans la barre ni dans le menu du téléphone, comme sur la page d’un événement passé.
- La vitrine montre `.choices.is-list` dans son formulaire.
- Aucune page n’a rien à changer.

## 11.6.0 · 21 décembre 2026

Un menu sur la ligne du titre d’une carte est toujours un mot doré, sans boîte, comme le choix de période ; et une grosse tuile lance ce qu’on fait le plus, comme un widget de téléphone.

- `.ct > .pill` et `.ct > .ct-tools > .pill` : le mot en or (`--accent-text`), en petites capitales, avec son chevron, sans bord ni fond, comme « 1 AN ▾ ». Le menu qui trie un tableau sur un téléphone (`.tbl-sortmenu`) le prend aussi.
- Le mois entre deux flèches (`.periodnav`) garde sa boîte, comme ses flèches.
- `.shortcuts` et `.shortcut` : une grosse tuile, bouton ou lien, sa grande icône dorée en haut et ses mots en bas, deux par ligne sur un téléphone et quatre sur un ordinateur.
- Aucune page n’a rien à changer.

## 11.5.0 · 20 décembre 2026

Le titre d’une case peut commencer par une icône, en or comme celle d’un titre de carte.

- `.tile dt > .ico` : l’icône en or (`--accent-text`), à la taille de celle d’un titre de carte, alignée sur le titre, qui garde son gris. Dans `.tiles.is-compact` aussi.
- La vitrine la montre sur la case « Fin du mois estimée ».

## 11.4.0 · 20 décembre 2026

Tab écrit la suggestion grisée d’un champ, et un champ ouvert déjà rempli met son curseur après son texte.

- `data-fill` sur un champ : dans le champ vide, Tab y écrit son placeholder, et un second Tab passe au suivant. Un placeholder que le champ ne prend pas (un mot dans un champ de chiffres) laisse passer le Tab. Seulement sur les champs marqués : la plupart des placeholders disent quoi écrire, pas quoi garder.
- Un champ texte rempli que la page focalise, comme le premier champ d’une fiche qui s’ouvre, a son curseur après le texte : le navigateur le laissait avant la première lettre. Un clic dans le champ ou sur son étiquette, ou un Tab qui sélectionne tout, garde le sien.
- Aucune page n’a rien à changer pour le curseur ; `data-fill` se pose champ par champ.

## 11.3.0 · 20 décembre 2026

Sur un téléphone, une fiche s’ouvre sans clavier et ne passe plus jamais dessous.

- `ds.sheet` : sur un écran tactile, un champ que la page donne à la fiche en l’ouvrant rend le focus avant que le clavier ne monte ; un champ ne le prend que touché. `{typing: true}` garde le focus pour une fiche qu’on ne fait que taper.
- Tant que le clavier est là, la fiche tient dans ce qui reste au-dessus de lui (`.sheet.is-typing`), son contenu défile, et le champ touché reste en vue. Un zoom n’est pas pris pour un clavier.
- Aucune page n’a rien à changer : les fiches de toutes les applis le font d’elles-mêmes.

## 11.2.0 · 20 décembre 2026

Une ligne de tableau qui s’ouvre peut porter la flèche dorée de « Ouvrir » après son nom.

- `a.row-link.is-go` : le nom garde l’encre de la ligne, sans trait dessous, suivi de la flèche dorée du lien « Ouvrir », qui avance quand la souris passe sur la ligne et ne passe jamais seule à la ligne. Une ligne sans `.is-go` ne change pas.
- Montré dans le tableau de « Cartes, listes et tableaux ».

## 11.1.1 · 18 décembre 2026

Les icônes sont rangées par sens, et la vitrine se parcourt plus vite.

- Les 214 icônes du sprite vont dans 13 groupes : aller et naviguer, chercher et ranger, modifier et partager, états et sécurité, personnes et messages, fichiers, photo et vidéo, agenda et ateliers, chiffres et graphiques, argent, catégories de dépenses, thème et réglages, réseaux et services (Instagram, X et Bluesky y sont). Aucune ne change de nom ni de dessin.
- La vitrine : le menu sous le titre, collé en haut sur un téléphone et une tablette, la catégorie à l’écran en or ; une recherche (une catégorie, une pièce, une classe, une fonction, une icône) ; les règles, Bank, Studio et Selecta repliés à la première visite ; les couleurs en deux groupes, le sens et la palette ; « Tout le reste » rangé dans ses catégories, avec deux nouvelles, « Fenêtres et fiches » et « Gestes et outils » ; une phrase sous chaque catégorie.
- Vérifié dans `checks/showcase.js`.

## 11.1.0 · 18 décembre 2026

Chaque champ de recherche a sa croix, même quand la page ne l’écrit pas : la recherche des règles de Bank n’en avait pas.

- `ds.js` met un `input type="search"` seul dans un `.search-field` et lui ajoute sa `.search-clear` (« Effacer la recherche »), au chargement et dans ce que la page dessine ensuite ; un `.search-field` sans croix en reçoit une.
- Une croix déjà écrite par la page reste la seule ; le champ déplacé garde son focus ; sans texte d’attente, le champ en reçoit un vide, pour que la croix se cache quand il est vide.
- Vérifié dans `checks/behaviours.js`.

## 11.0.0 · 18 décembre 2026

Le cartouche vert d'une photo, retiré : Studio a enlevé ce qui disait quelle photo devrait marcher, et plus aucune appli ne s'en sert. Majeure : une classe et un jeton disparaissent.

- Retiré : `.tile-marks.is-good`, le jeton `--on-good`, leur démo dans « Photos déposées » de la vitrine et leur vérification.
- Rien d'autre ne change : le cartouche des posts (`.tile-marks`) reste tel quel.

## 10.5.0 · 17 décembre 2026

Le cartouche vert d'une photo qui devrait marcher. Demandé par Alexis pour « Vérifier avant de poster » de Studio, où les photos jamais postées qui marchent quelque part passent en tête : « on peut mélanger à poster et jamais postées ».

- `.tile-marks.is-good` : le cartouche des logos (`.tile-marks`) sur le vert du succès (`--good`), à la même place et de la même taille, avec ou sans date.
- `--on-good`, l'encre posée sur `--good` : sombre dans les deux thèmes, 8,5:1 sur le vert de l'Atelier, 6,1:1 sur l'or foncé de Vitrine (le blanc n'y lisait que 2,8:1).
- La carte « Photos déposées » de la vitrine le montre sur une photo jamais postée, « Marche sur Patreon et X ».
- `checks/photo.js` vérifie, dans les deux thèmes, son fond, ses logos lisibles dessus (4,5:1 au moins), sa place et sa hauteur, celles du cartouche des posts.
- Dans une appli : `<span class="tile-marks is-good" role="img" aria-label="Marche sur Patreon et X">` et ses icônes. Studio s'en sert dans Vérifier.

## 10.4.0 · 17 décembre 2026

Le nom d'une fiche suivi de ses boutons. Demandé par Alexis, sur la fiche d'une opération de Bank : « Il y aurait pas des problèmes d'espacement en haut à côté du nom », puis « Déplacer dans le ds ».

- `.sheet-title-row` : le nom (`.sheet-t`) et ses boutons carrés (`.btn.is-icon`) sur une ligne, centrés l'un sur l'autre, 8 px entre eux. Le nom se coupe sur plusieurs lignes avant les boutons.
- Les boutons, plus hauts qu'un nom d'une ligne, sont à 6 px de la petite ligne du dessus et à 6 px de ce qui suit. Bank les dessinait lui-même : ils étaient à 2 px sous la date et à 8 px au-dessus du montant.
- Dans une fiche à boutons en bas (`.sheet-acts`), la ligne laisse la place du bouton Fermer et s'espace comme un nom seul.
- La fiche d'une opération de la vitrine la montre, avec le crayon et l'œil.
- Dans une appli : `<div class="sheet-title-row"><h2 class="sheet-t">…</h2><button class="btn is-icon">…</button></div>`. Bank s'en sert pour Renommer et l'œil.

## 10.3.0 · 16 décembre 2026

La ligne de version en bas d'une page de réglages. Demandé par Alexis : « Est-ce qu'on a moyen d'afficher la version du ds qq part sur les settings des applications ? », puis « Oui ajoute-la partout ».

- `ds.aboutLine({app, version})` écrit « Bank · version a8edadd · design system 10.3.0 », à poser sous la dernière carte. Un commit entier est coupé à 7 signes ; sans version, la ligne ne dit que l'appli et le design system.
- `ds.release` : le numéro du design system que la page a chargé, écrit par `scripts/build.sh` à la fin de `ds.js`. Une vieille copie gardée par le téléphone s'y voit.
- « design system 10.3.0 » mène à la vitrine, dans un autre onglet.
- `.about-line` : centrée, en légende grise, le lien en or sans soulignement, à 24 px sous la carte. Elle n'est pas rangée sous `.settings`, pour les réglages de l'admin de Selecta.
- `settings.html` la montre, et `checks/settings.js` vérifie ses mots, son lien et sa place à 375 et 1280 px.
- Dans une appli : poser la ligne à la fin de sa page de réglages. Bank, Studio, l'outil des workshops et Selecta le font.

Les lettres de `ds.alphabet` au milieu de l'écran, sur un ordinateur. Vu par Alexis dans l'Annuaire de Studio : « sur ordi, il faut absolument remettre les lettres au centre. J'aime pas quand c'est en bas comme ça ».

- La colonne se pose au milieu de la bande entre le haut de l'écran et son bas (ou la barre), et non plus en bas.
- Elle reste sous le haut de la liste à l'ouverture de la page, donc un peu plus bas sur un écran court, et immobile pendant le défilement, comme depuis 10.0.3.
- `checks/gestures.js` vérifie sa place à 1280 × 1000, 800 et 600 px : au milieu, ou juste sous le haut de la liste quand le milieu serait au-dessus.
- Sur un téléphone, rien ne change : le bouton A–Z et sa grille.

## 10.2.1 · 16 décembre 2026

Le lien sous la ligne d'un grand chiffre. Vu par Alexis sur l'accueil de Bank : « 6 opérations à classer » touchait les cases sous lui, puis, une fois écarté, « pas besoin d'autant d'espace » sur un téléphone.

- `.go-links` juste après `a.big-fig-link` garde sous lui la marge que la ligne a sous elle, 16 px, quand quelque chose le suit. Avant, rien ne l'écartait de ce qui venait dessous quand l'appli y mettait des cases sans marge du haut.
- Sur un téléphone (768 px et moins), il se met à 6 px sous la ligne et à 10 px de ce qui suit : le chiffre, sa ligne et le lien se lisent d'un bloc.
- `checks/kit.js` mesure les deux écarts dans une carte comme l'accueil de Bank : 16 et 16 px à 1280 px, 6 et 10 px à 375 px.
- Dans une appli : rien à changer. Bank retire la règle qui écartait ses cases du lien.

## 10.2.0 · 16 décembre 2026

Une recherche de personne qui ne trouve que celles dont le nom commence par ce qui est tapé. Vu par Alexis dans Previews de Studio : « Lia » y trouvait aussi Amelia, Julia et d'autres, dont les photos s'ajoutaient à celles de Lia.

- `ds.text.matches(text, query, {start: true})` : chaque mot cherché doit commencer un mot du texte. « lia » trouve « Lia », « Lia Rossi », « Liana » et le compte « psichede.lia », mais plus « Amelia » ni « Julia ». Un mot commence après une espace ou un signe (point, tiret, @…). Sans l'option, rien ne change.
- `ds.picker(holder, items, {start: true})` : sa liste suit la même règle. Sans l'option, elle cherche toujours n'importe où dans le nom.
- `checks/kit.js` compare les deux façons sur sept noms, et `checks/bank.js` vérifie qu'un sélecteur avec `start` ne propose plus que Lia, Lia Rossi et Liana quand on tape « lia ».
- Dans une appli : rien à changer. Studio s'en sert dans Previews.

## 10.1.1 · 15 décembre 2026

La grille de lettres de `ds.alphabet` se fermait seule. Filmé par Alexis dans l'Annuaire de Studio, sur son iPhone : il touche A–Z, la grille s'ouvre, et une seconde plus tard elle se ferme sans qu'il y touche.

- La cause : Studio dessine de nouveau toute sa page quand ses données changent, ici quand ses synchros ont fini de se lire. Sa liste est neuve à chaque fois : `drawNow()` fait `destroy()` sur les anciennes lettres, puis `ds.alphabet()` sur la nouvelle liste, dans le même appel. `destroy()` fermait la grille ouverte, et celle des nouvelles lettres naissait fermée. Toute appli qui redessine sa liste quand une donnée arrive faisait de même.
- Désormais, des lettres détruites pendant que leur grille est ouverte la laissent aux lettres faites ensuite, si elles viennent avant la fin de la tâche (`setTimeout` 0). Les deux façons de redessiner sont prises :
  - `destroy()` puis `ds.alphabet()` sur la nouvelle liste, comme Studio ;
  - l'ancienne liste seulement retirée, puis `ds.alphabet()` sur la nouvelle : les lettres d'une liste qui n'est plus dans la page partent à l'appel suivant (9.0.1).
- La grille reste la même, ouverte : ni l'animation d'ouverture rejouée, ni clignotement.
  - Ses cases ne sont plus refaites à chaque dessin, seulement mises à jour : la main reste sur sa case.
  - La lettre tenue est relue dans la nouvelle liste, et les lettres sans personne sont éteintes d'après elle.
  - Une lettre touchée mène dans la nouvelle liste, et la main revient au nouveau bouton.
- Sans nouvelles lettres avant la fin de la tâche (l'appli a changé de vue), la grille se ferme comme avant, et rien ne reste.
- Sur un ordinateur, un doigt ou une souris qui glisse sur la colonne pendant un dessin continue sur la nouvelle colonne, la lettre en grand gardée, au lieu de s'arrêter net. La lettre en grand s'en va une fois le doigt levé.
- Ni le bouton ni la colonne ne clignotent plus à chaque dessin. Leurs observateurs ne répondent que deux images plus tard, et les nouvelles lettres restaient cachées jusque-là. Elles se montrent désormais d'après la mise en page qu'elles viennent de lire.
- `checks/gestures.js`, sur l'Annuaire comme celui de Studio :
  - à 440 × 956, la grille ouverte sur K, la main sur D, la liste dessinée de nouveau à la façon de Studio (6 noms en B de plus) puis l'ancienne seulement retirée (sans les Q) :
    - la grille reste la même sur 10 images, sans animation ;
    - la lettre tenue de la nouvelle liste est en or ;
    - Q est éteint ;
    - la main est sur D ;
    - le bouton n'est jamais caché.
  - Puis toucher P mène au titre P de la nouvelle liste, en haut, et rien ne reste des anciennes lettres.
  - Des lettres détruites sans nouvelles ferment leur grille et ne laissent rien.
  - À 1280 × 800, une liste dessinée de nouveau des deux façons pendant qu'une souris glisse de C à F, puis à M : le geste continue jusqu'à M dans la nouvelle liste, la lettre en grand, qui s'en va une fois lâché, et la colonne ne clignote pas.
- Ces mesures échouent avec 10.1.0 :
  - la grille se ferme au dessin, et la main tombe sur la page ;
  - le bouton et la colonne sont cachés deux images ;
  - le geste s'arrête au dessin : la lettre en grand disparaît, et M n'est pas atteint.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.1.1 …`.

**Studio**
- Rien à changer : son `drawNow()` garde `destroy()` puis `ds.alphabet()`. La grille reste ouverte quand ses synchros arrivent, et le bouton ne clignote plus.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer : aucun ne se sert de `ds.alphabet`.

## 10.1.0 · 15 décembre 2026

Sur un téléphone, les lettres d'une longue liste derrière un bouton A–Z, dans une grille de grandes lettres ; un pouce qui tire une fiche du bas vers le bas la ferme. Filmée de nouveau sur l'iPhone d'Alexis dans l'Annuaire de Studio, la colonne de 10.0.3 avait deux défauts :

- elle demandait au pouce un geste de précision : 27 lettres au bord de l'écran, à côté des icônes des lignes ;
- elle disparaissait encore vers la fin de la liste.

Validé par Alexis : « Publie sans le titre et pousse tout ».

- Sur un téléphone (768px et moins), plus de colonne. `ds.alphabet` pose un bouton rond A–Z (`.alphabet-open`, 48px) à 12px au-dessus de la barre du bas, aligné sur son bout droit, à portée du pouce (sans barre, à 12px du bas de l'écran).
  - Il ne bouge jamais. Il se montre tant que la liste couvre sa place, et se cache avant de se poser sur ce qui suit la liste, à 8px (`--alphabet-gap`), comme la colonne.
  - Il ouvre une fiche `ds.sheet` en bas de l'écran (`.sheet.is-fit.alphabet-sheet`), sans titre, avec sa seule croix : un dialogue nommé « Aller à une lettre » (« Go to a letter »).
  - La grille (`.alphabet-grid`) : 27 lettres (A à Z, puis #) sur six colonnes, de 56px de haut (`.alphabet-cell`), 62px de large sur un iPhone de 440px. La lettre où l'on est en or (`.is-on`, `aria-current`), celles sans personne éteintes et inactives (`:disabled`).
  - Toucher une lettre ferme la grille et mène à son titre, en haut ; la main revient au bouton. Toucher le titre de la lettre tenue en haut ouvre la grille aussi.
  - Une lettre, Échap, un toucher autour, la croix ou le pouce qui tire la fiche vers le bas la ferment.
  - `a.opener` et `a.grid` rendent le bouton et sa fiche.
  - Le bouton peut couvrir les icônes d'une ligne qui passe sous lui : Alexis l'accepte.
- Sur un ordinateur, la colonne de 10.0.3 reste.
- `ds.sheet` : sur un téléphone, un pouce qui tire une fiche vers le bas la ferme au-delà de 64px, comme les fiches d'un téléphone. Elle suit le doigt, et revient en place en deçà.
  - Ce qu'elle tient défile d'abord : une liste ou un panneau qui ont défilé remontent, et la fiche reste.
  - Un geste de côté (les onglets des réseaux qui défilent), vers le haut, ou commencé sur un champ, la garde.
- La disparition à la fin de la liste.
  - Dans Studio, le pied de page est un `details.status` fermé, étiré sur toute la largeur sur un téléphone (`flex: 1 1 auto`).
  - Chrome donne une boîte au panneau fermé (ses synchros), sous la liste, sans le dessiner. `ds.alphabet` le prenait pour ce qui suit la liste, et cachait les lettres dès qu'il passait sous elles.
  - Il saute désormais ce que `checkVisibility()` dit non dessiné.
- La vitrine décrit le bouton et la grille dans la note de l'Annuaire, et le geste dans celle de la liste dans sa fenêtre.
- `checks/gestures.js` :
  - Sur la vitrine, à 375, 390 et 430px, il vérifie :
    - qu'il n'y a pas de colonne ;
    - le bouton : 44px au moins, à 12px au-dessus de la barre, à son bout droit ;
    - la grille : 27 lettres sur six colonnes de 56px, la lettre tenue en or, pas de titre, un dialogue nommé ;
    - ce qui l'ouvre et la ferme : toucher P, toucher le titre tenu, Échap, un toucher autour, un petit geste qui la garde et un grand qui la ferme sans bouger la page, le clavier ;
    - qu'une recherche retire le bouton, et qu'une lettre sans personne est éteinte.
  - Son Annuaire comme celui de Studio porte maintenant le pied de page de Studio, un `ds.status` fermé étiré sur la largeur.
    - À 1280 × 1000, 800 et 600, la colonne, du haut au bas de la page.
    - À 440 × 956 et 375 × 667, le bouton : immobile du haut au bas de la page, au rebond de la fin et après un saut à Z par la grille, jamais caché tant qu'une part de la liste est au-dessus de lui.
  - `ds.sheet` à 390px : une liste qui a défilé, un geste vers le haut, de côté ou sur un champ, et un panneau qui a défilé gardent la fiche ; un pouce qui tire son haut la ferme.
- Ces mesures échouent avec 10.0.3 :
  - à 1280 × 1000, 800 et 600, la colonne est cachée sur les derniers pas de la page (de 4 560px à la fin à 1280 × 1000), y compris au rebond ;
  - un doigt qui glisse n'atteint plus les dernières lettres (U à Z à 1280 × 1000), et la lettre cliquée par Playwright n'est pas trouvée ;
  - sur un téléphone, il n'y a ni bouton ni grille.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.1.0 …`.

**Studio**
- Dans l'Annuaire, sur un téléphone, le bouton A–Z au-dessus de la barre ouvre la grille. Sur un ordinateur, la colonne reste, et ne disparaît plus à la fin de la liste.
- Ses fiches `ds.sheet` se ferment d'un pouce tiré vers le bas sur un téléphone.
- Rien à changer dans ses pages.
- Son test `test_a_long_annuaire_goes_by_its_letters` (`tests/test_annuaire_page.py`), à 390 × 900, attend la colonne. `nav.alphabet` reste caché sur un téléphone : `nav.wait_for(state="visible")` attend 30 s, puis échoue. Le test passe par le bouton :
  - `.alphabet-open` visible et cliqué ;
  - `.alphabet-sheet` visible, ses lettres actives (`.alphabet-cell:not(:disabled)`) égales aux 13 lettres ;
  - `[data-letter="M"]` cliqué, la fiche cachée, puis Manon Robin en haut ;
  - après la recherche « zo », le bouton caché ;
  - après deux redessins, un seul `.alphabet-open`.
- Ses 15 autres tests de l'Annuaire passent tels quels.

**Bank**, **l'outil des workshops**
- Rien à changer : aucun ne se sert de `ds.alphabet`. Leurs fiches `ds.sheet` se ferment aussi d'un pouce tiré vers le bas sur un téléphone.

**Selecta**, **le site**
- Rien à changer.

## 10.0.3 · 15 décembre 2026

La colonne de lettres de `ds.alphabet` posée une fois en bas de l'écran, à portée du pouce. Filmée sur l'iPhone d'Alexis (440 × 956) dans l'Annuaire de Studio, celle de 10.0.1 avait quatre défauts :

- elle tremblait pendant le défilement : son script la replaçait à chaque image, toujours en retard sur le doigt quand la page file sur sa lancée ;
- elle glissait sous le doigt : toucher A remontait la liste, et la colonne, qui suivait le haut de la liste, descendait pendant que le doigt la tenait ;
- elle disparaissait au rebond de la fin de la liste ;
- elle était dure à attraper : 24px de large, des lettres de 18px de haut.

Les quatre points validés par Alexis :

- Une colonne qui ne bouge jamais.
  - Elle est placée une fois, au chargement, quand la taille de l'écran ou la liste change, jamais au défilement. Le CSS la tient fixe, collée au-dessus de la barre du bas (12px au-dessus de `.tabs.is-bar`), au bas de l'écran sans barre.
  - Elle ne monte jamais plus haut que le haut de la liste à l'ouverture de la page, quand il reste en dessous la place de 9 lettres : à l'ouverture, elle ne couvre ni la recherche ni les onglets au-dessus de la liste.
  - Elle se montre dès que le haut de la liste passe au-dessus d'elle, et reste tant que la liste couvre sa place. Au rebond de la fin, elle reste, sur le vide après la liste, comme les contacts d'un iPhone. Deux `IntersectionObserver` le disent, sans rien lire au défilement.
  - Ce qui suit la liste garde la règle de 10.0.1 : elle se cache avant de se poser sur une autre carte, des mots ou un contrôle, comme la carte « Soldes » sur la vitrine. Le pied de page de Studio, dont les mots sont à gauche, ne la cache pas.
- Des lettres plus grandes quand l'écran le permet, choisies par Alexis sur les captures.
  - 20px chacune quand toutes tiennent à cette taille, comme sur son iPhone : à 440 × 956, de 332 à 872px.
  - Sinon 18px, jamais moins. Sur un écran trop court pour toutes, des points entre elles, comme un iPhone : à 375 × 667, A • D • H • K • N • Q • U • X • #. Le doigt atteint chaque lettre par sa place dans la colonne, celles des points comprises.
- Une prise large comme un pouce : 44px (`--touch-target`), qui dépasse la première et la dernière lettre de 12px (`--alphabet-reach`). La prise s'étend d'abord vers le bord de l'écran. Les lettres ne changent pas. Une fois le doigt posé, il peut dériver de côté sans perdre les lettres.
- La lettre sous le doigt allumée dans la colonne (`--accent` et `--on-accent`), en plus de la lettre en grand.
- Trois nouveaux jetons du design system, dans `ds-rules.json` : `--alphabet-pitch` (18px), `--alphabet-pitch-tall` (20px) et `--alphabet-reach` (12px). Deux nouveaux états : `.alphabet-letter.is-dot`, `.alphabet-letter.is-on`.
- La vitrine décrit la colonne dans la note de l'Annuaire.
- `checks/gestures.js` bâtit un Annuaire comme celui de Studio (des cases, une carte avec sa recherche et ses onglets, 71 faux noms, un pied de page, la barre du bas). À 440 × 956, 375 × 667 et 1280 × 800, il fait défiler la page par pas de 120px, puis la tire de 120px au-delà de sa fin et la relâche. Il vérifie que :
  - la colonne ne bouge pas d'un pixel, y compris au rebond ;
  - elle n'est jamais cachée tant que la liste est à l'écran ;
  - les lettres font toutes 20px à 440 × 956, 18px à 375 × 667, où viennent seulement des points, sur la ligne des lettres ;
  - la prise fait au moins 44px de large et dépasse d'au moins 6px la première et la dernière lettre ;
  - au haut de la page, elle est montrée et ne couvre ni la recherche ni les onglets ;
  - chaque lettre est trouvée sous le doigt en son centre ;
  - un doigt posé au-dessus de la première lettre, qui glisse jusque sous la dernière en dérivant de 120px de côté, laisse la colonne immobile, allume la lettre sous lui et passe par chacune ;
  - une lettre cliquée par Playwright, comme dans les tests de Studio, mène à son titre.
- Il refait le défilement sur l'Annuaire de la vitrine, que suit une carte, à 390 × 844 et 1280 × 800 : immobile, montrée tant que la liste couvre sa place, jamais sur ce que la page dessine autour.
- Ces mesures échouent avec 10.0.2 :
  - la colonne bouge pendant le défilement : de 12 à 248px à 440 × 956, de 12 à 54,5px à 375 × 667, de 12 à 250px à 1280 × 800 ;
  - à 375 × 667, elle est cachée en haut de la page et au pas suivant ;
  - à 440 × 956, des lettres de 18px ;
  - la prise fait 24px de large et ne dépasse pas les lettres ;
  - le doigt posé juste au-dessus de la première lettre n'attrape rien, et aucune lettre n'est allumée ;
  - sur la vitrine, la colonne bouge.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.0.3 …`.

**Studio**
- Rien à changer.
- Dans l'Annuaire, les lettres sont en bas de l'écran, au-dessus de la barre, à 20px chacune sur un grand iPhone. Elles ne bougent plus et restent jusqu'au bas de la page.
- Son test `test_a_long_annuaire_goes_by_its_letters` passe tel quel : à 390 × 900, les 13 lettres tiennent, la colonne est visible en haut de la page, et la lettre M cliquée est trouvée sous le clic.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer : aucun ne se sert de `ds.alphabet`.

## 10.0.2 · 15 décembre 2026

Deux écarts de la fiche de l'Annuaire de Studio, vus par Alexis : « Il n'y a pas le même espace au-dessus de 120 photos et au-dessus de "sa ligne". Et il n'y a pas du tout d'espace en dessous de Dans Studio. »

- La rangée de posts (`.thumb-strip`) a les 6px de son titre, comme une liste sous le sien.
  - Elle était collée à « Dans Studio » (0px) dans une fiche à boutons, contre 6px de « Réseaux » à sa liste.
  - La cause : la rangée remettait sa marge à zéro dans sa propre règle, plus forte que l'écart sous un titre de la fiche et que le pas d'une carte, qui sont sous `:where`.
  - Sa remise à zéro rejoint celle des autres pièces, sous `:where`. Dans une carte, après une autre pièce, elle prend aussi le pas de la carte (12px), qu'elle n'avait pas.
- Un lien sous une pièce (`.go-links`) se tient aussi loin de ce qu'elle dessine que des derniers mots d'une liste.
  - Une liste garde sous ses derniers mots l'air de sa ligne (son `--row-py` et la moitié de son interligne). Une case, une photo ou une vignette n'en a pas.
  - Dans le thème de Studio, de l'encre au-dessus aux mots du lien :
    - « Sa ligne » sous une liste : 23px ;
    - « 120 photos » sous les dates des posts : 17,1px avant, 23,1px maintenant ;
    - sous les vignettes seules : 16,5px avant, 22,5px maintenant.
  - Un nouveau jeton, `--row-air` : cet air sous les mots d'une ligne. Il vaut 10px dans Atelier, 14px dans Vitrine, dont l'interligne est plus grand.
    - Un lien sous des cases, une grille de photos, des lignes en cartes ou un tableau en boîte le prend en plus de sa marge : 12,5px avant, 22,5px maintenant.
    - Sous une rangée de posts, il le prend moins le pied de la rangée (`--s-4`, la place de sa barre de défilement).
    - Sous des paires de mots (`.facts`), dont la ligne est plus haute, le lien a 2px de moins : 25px avant, 23px maintenant.
    - Sous un tableau, il était déjà à 23px, comme sous une liste.
  - Dans Vitrine, tout est à 1px des 27px sous une liste.
- La vitrine : la fiche « Une fiche et ses boutons » a les deux liens de celle de Studio, « Sa ligne dans Analyse › Modèles » sous sa liste et « 120 photos dans Previews » sous ses posts. Ses lignes « Réseaux » ont la forme de celles de Studio (l'icône, le compte, le dernier post).
- `checks/kit.js` vérifie, à 390 et 1280px, dans les deux thèmes, dans une carte, une fiche à boutons et une fiche sans :
  - l'écart de l'encre d'une pièce aux mots du lien qui la suit est à 1px de celui sous une liste, pour une rangée de posts (avec et sans dates), des cases, une grille de photos, un tableau, des paires de mots, des lignes en cartes et un tableau en boîte ;
  - la rangée est à 6px de son titre, comme une liste, et à un pas de carte (12px) de la pièce d'avant ;
  - la rangée entre aussi dans la vérification de toutes les paires de pièces d'une fiche, avec et sans boutons.
- Ces mesures échouent avec 10.0.1 :
  - la rangée à 0px de son titre dans une fiche à boutons, et à 0px des cases avant elle dans une carte ;
  - les liens à 16,5 et 17,1px sous la rangée, à 12,5px sous les cases.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.0.2 …`.

**Studio**
- Rien à changer.
- Dans la fiche de l'Annuaire, « Dans Studio » a ses 6px au-dessus des posts, et « 120 photos dans Previews » est aussi loin des dates que « Sa ligne dans Analyse » de la liste.
- La fiche « Tous les posts » éloigne aussi le lien de ses cases.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer. Les liens de Bank suivent une ligne de texte, que ce changement ne touche pas.

## 10.0.1 · 15 décembre 2026

La colonne de lettres de `ds.alphabet` se tient comme les contacts d'un iPhone. Sur l'iPhone d'Alexis, celle de 10.0.0 avait trois défauts dans l'Annuaire de Studio : elle bougeait pendant tout le défilement (de 370 à 825 tout en haut, de 175 à 630 vers la fin), elle se tassait (A à Z entre 80 et 365px) et elle disparaissait à la toute fin de la liste, alors qu'il en restait environ 270px à l'écran.

- Ses lettres gardent toujours leur hauteur, 18px, et ne sont plus jamais serrées.
- Elle a sa place d'avant 10.0.0 : centrée entre l'encoche et la barre du bas, mesurée une fois. Elle ne bouge pas d'un pixel tant que la liste remplit l'écran.
- En haut de la liste, elle ne monte jamais au-dessus de son haut : ni sur les onglets, ni sur la recherche, ni sur le titre de la carte.
  - Quand ce haut est plus bas que sa place, elle commence au haut de la liste et le suit pendant le défilement, jusqu'à retrouver sa place.
  - Elle n'est cachée que si elle passerait alors sous la barre du bas, c'est-à-dire quand la liste entre à peine à l'écran.
- En bas de la liste, elle remonte avec sa fin, à sa hauteur, jusqu'à ce que son haut arrive sous l'encoche, avec le même écart qu'avant.
  - Elle reste là jusqu'au bas de la page : quand il reste peu de liste, elle dépasse la carte plutôt que de se serrer ou de se cacher.
  - Le choix, quand la page dessine quelque chose juste après la liste : elle se cache plutôt que de se poser dessus. Ce quelque chose, c'est une autre carte, des mots, une image ou un contrôle, à moins de 12px de ses lettres (8px sur un téléphone).
  - Un espace vide n'empêche rien, ni un pied de page dont les mots sont à gauche, comme celui de Studio : son Annuaire, dernière carte de la page, garde ses lettres jusqu'en bas.
  - Sur la vitrine, la carte « Soldes » commence 33px sous la dernière ligne de l'Annuaire. À 390px, la colonne s'y cache quand il reste moins de 461px de liste à l'écran, pour 486px de lettres.
- Un écran moins haut que les lettres, un téléphone couché, garde la colonne d'avant, du haut de la liste à la barre, ses lettres resserrées.
- Au toucher et au glissé, rien ne change.
- `checks/gestures.js` vérifie, à 390 × 844 et 1280 × 800, sur un Annuaire bâti comme celui de Studio, en faisant défiler la page de son haut à son bas par pas de 90px. À chaque pas :
  - les lettres font 18px ;
  - la colonne n'est pas cachée dès que plus de liste que de lettres se voit ;
  - elle ne monte pas au-dessus du haut de la liste et ne touche rien de ce que la page dessine (des mots, une image, un contrôle, une boîte peinte) ;
  - entre deux pas où la liste remplit l'écran, elle ne bouge pas d'un pixel ;
  - à la fin de la liste, elle est visible et entière à l'écran, et dépasse la carte quand il reste moins de liste que de lettres.
- Elle refait le même parcours sur l'Annuaire de la vitrine, que suit une carte : 18px, jamais cachée sans raison, sur rien de la page.
- Ces mesures échouent avec 10.0.0 :
  - à 390px, des lettres serrées à 17,6 puis 14,1px vers la fin de la liste, et la colonne cachée aux trois derniers pas ;
  - à 1280px, des lettres à 14,2px puis la colonne cachée ;
  - sur la vitrine, des lettres jusqu'à 12,1px.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.0.1 …`.

**Studio**
- Rien à changer. Les lettres de l'Annuaire gardent leurs 18px et leur place au milieu de l'écran, suivent le haut de la liste en haut de la page, et restent jusqu'en bas de la page.
- Si le volet des synchros du pied de page est ouvert, elles se cachent à la fin de la liste plutôt que de se poser sur lui.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer : aucun ne se sert de `ds.alphabet`.

## 10.0.0 · 15 décembre 2026

Du code qu'aucune appli n'utilise plus, retiré, et la colonne de lettres de `ds.alphabet` qui ne sort plus de sa liste. Majeure : des classes et deux fonctions disparaissent. Seule la colonne de lettres de Studio change à l'écran.

- Retiré, après avoir cherché chaque nom dans Bank, Studio, Selecta, l'outil des workshops et le site (`master`, et `develop` pour Corsica) :
  - La lecture des journaux d'avant 8.4.0 : une ligne « ===== … » n'ouvre plus de passage dans `ds.jobs`. Les applis refusent déjà d'en écrire, par leurs tests.
  - `.card.is-small` et ses trois jetons, `--card-s-pad`, `--card-s-gap`, `--card-s-badge`, qui quittent aussi `ds-rules.json`.
  - `ul.rows.is-tree`, les lignes et leurs sous-lignes.
  - `.tile-list`, la petite liste sous le chiffre d'une case.
  - `.info-booking-terms-box` : le site a retiré ses prix le 25 novembre.
  - `ds.avatar` et `ds.mean` : seules la vitrine et les vérifications s'en servaient.
  - Leurs démos sur la vitrine et leurs vérifications.
- Gardé :
  - Un ✖ ou un ⚠ dans le texte d'une ligne de journal en fait toujours une erreur ou une attention : Studio en écrit encore un.
  - La classe `.avatar` (et `.is-round`) : le site la pose sur les modèles de ses événements. Seule la fonction qui la dessinait part.
  - `.video-frame` : Corsica s'en sert sur `develop` du site.
- La colonne de lettres (`ds.alphabet`) ne sort plus de la partie visible de sa liste. Sur l'iPhone d'Alexis, l'Annuaire de Studio ouvert en haut de la page, la colonne, fixée du haut au bas de l'écran, montait sur ses onglets : « A » et « B » sur « Photographes · 148 ».
  - Son haut ne remonte jamais au-dessus du haut de la liste : ni sur les onglets, ni sur la recherche, ni sur le titre de la carte. Son bas ne descend jamais sous le bas de la liste, ni sous la barre d'onglets du bas. L'encoche et la barre de l'iPhone restent évitées, comme avant.
  - Elle se recale pendant le défilement (un écouteur passif, une fois par image, aussi quand la page défile dans une boîte), au redimensionnement, et quand ce qui est au-dessus de la liste grandit sans défilement.
  - Le choix, quand trop peu de liste se voit : la colonne se cache tant que chaque lettre n'a pas au moins la hauteur de son texte (A à Z et « # » : 297px dans le thème de Studio, 27 lettres de 11px), et revient dès qu'assez de lignes se voient. Plutôt que des lettres serrées les unes sur les autres, illisibles et impossibles à viser.
  - Entre les deux, les lettres se resserrent comme avant. Une fois la liste à l'écran, elles ont leur hauteur d'avant (18px).
  - La vitrine : l'Annuaire a des onglets (« Tous · 70 », « Modèles · 17 », « Photographes · 20 ») au-dessus de sa recherche, comme celui de Studio.
  - `checks/gestures.js` vérifie, à 390 et 1280px, la carte en haut de l'écran, à mi-liste et à la fin de la liste : la colonne reste dans la partie visible de la liste et ne touche aucun élément au-dessus d'elle, ses lettres à 18px à mi-liste ; quand la liste entre à peine par le bas de l'écran, elle est cachée. Ces mesures échouent avec 9.1.0 : en haut de la liste, la colonne touchait les cinq éléments au-dessus d'elle.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 10.0.0 …`.

**Studio**
- Rien à changer. Les lettres de l'Annuaire ne montent plus sur ses onglets. Elles se cachent tant que trop peu de fiches se voient, par exemple quand l'Annuaire entre à peine par le bas de l'écran.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer : aucun ne se sert de ce qui est retiré.

## 9.1.0 · 14 décembre 2026

Le jour du post dans le cartouche des logos d'une case photo. La demande vient d'Alexis, pour la grille « Images postées » de Studio : plus de légende en texte sur un voile (« Patreon · Série Patreon · 14 déc. »), seulement les logos des réseaux où la photo a paru et la date, dans le même petit cartouche sombre en bas à gauche que les cases de « Vérifier ».

- `.tile-marks-date` : après les icônes de `.tile-marks`, le jour du post, `<span class="tile-marks-date">14 déc.</span>`.
  - Au rôle légende (`--type-caption-…`), blanc comme les icônes, en chiffres tabulaires.
  - Avec lui, le cartouche passe de 50 à 55 % de noir (`--veil`, le voile des fiches et des boîtes) : sur une photo toute blanche, le texte blanc de 12px n'avait que 4:1 à 50 %, sous les 4,5:1 qu'un mot demande ; il a 4,7:1 à 55 %. Les logos seuls n'en ont pas besoin.
  - À côté des icônes, à l'écart du cartouche (`--s-6`), sur leur milieu, tant qu'il tient. Sinon (beaucoup de réseaux, une date avec l'année), il passe entier sous les icônes, jamais coupé ni au milieu d'un mot : le cartouche ne dépasse jamais la case.
  - Le doigt sur lui ouvre la photo comme le reste de la case (le cartouche ne prend toujours aucun clic).
  - L'appli dit aussi la date dans le nom du cartouche : `aria-label="Postée sur Patreon, X et Instagram, le 14 décembre"`.
  - Sans lui, le cartouche ne change pas, au pixel près.
- La vitrine montre trois photos postées sous « Photos déposées », avec leurs logos et leur date.
- `checks/photo.js` vérifie, à 390 et 1280px, dans des cases de 140px :
  - la date sur une ligne à côté de trois logos, à `--s-6` d'eux et sur leur milieu, au rôle légende, blanche, en chiffres tabulaires, à 4,5:1 au moins sur une photo toute blanche ;
  - le doigt sur elle qui ouvre la photo ;
  - le cartouche sans date inchangé (60 × 20px, 50 % de noir) ;
  - quatre logos et « 14 déc. 2025 » : la date entière dessous ;
  - le cartouche toujours dans la case.

  Ces mesures échouent avec 9.0.10.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.1.0 …`.

**Studio**
- Les cases de « Images postées » quittent leur légende sur un voile pour le cartouche des cases de « Vérifier », suivi de la date :
  `h("span", { class: "tile-marks", role: "img", "aria-label": "Postée sur Patreon, X et Instagram, le 14 décembre" }, [ico("patreon"), ico("xlogo"), ico("ig"), h("span", { class: "tile-marks-date", text: "14 déc." })])`.
  - La date courte, comme dans la légende d'aujourd'hui (« 14 déc. »). Le nom du cartouche dit les réseaux et la date en entier.
  - Les cases de « Vérifier » restent sans date.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.10 · 14 décembre 2026

Deux correctifs invisibles, trouvés en fiabilisant les tests de Studio et de Bank, et les mêmes défauts ailleurs dans ds. Rien ne change à l'écran.

- L'écran de chargement (`.boot`) ne prend plus les touchers pendant son fondu. Il restait devant la page (z-index 30) pendant ses 0,3 s, jusqu'à ce que `ds.boot.done` le cache (`hidden`) : dans Studio, `elementFromPoint` rendait l'écran de chargement, et un vrai toucher était perdu. `.boot.is-gone` prend `pointer-events: none`.
  - Sa roue (`.boot .boot-progress .spin`) tourne pendant le fondu, qu'on voit, et s'arrête une fois l'écran caché : rien à changer.
- La roue de l'en-tête (`header.top .busy .spin`) ne tourne plus que pendant le chargement (`header.top.is-loading`). Hors chargement, cachée (`visibility: hidden`), elle tournait sans fin : du calcul et de la batterie pour rien, et un test de Bank qui attendait la fin des animations de la page attendait toujours.
  - Pendant `.is-loading`, elle tourne comme avant. La coche de `.is-loaded` et l'échec de `.is-failed` ne changent pas (la roue y était déjà retirée).
- Les mêmes défauts ailleurs :
  - La roue d'une photo de galerie ou d'un cadre (`.photogrid > * > .spinner`, `.photo-frame > .spinner`) ne tourne plus que si la photo est occupée (`.is-busy`). Cachée, elle tournait sans fin : 37 roues invisibles dans la galerie de la vitrine.
  - L'écran de chargement du site (`.page-loader.is-hidden`) laisse lui aussi passer les touchers pendant son fondu. `window.hideLoader()` le cache (`hidden`) une fois fondu, ce qui arrête sa roue.
- Les vérifications :
  - `checks/kit.js` : pendant le fondu de l'écran de chargement, `elementFromPoint` rend la page et un vrai clic l'atteint ; sa roue tourne jusqu'à ce qu'il soit caché, puis s'arrête.
  - `checks/behaviours.js` : la roue de l'en-tête est immobile au repos, avant et après un chargement, sans aucune animation sans fin dans la page ; elle tourne pendant `.is-loading` ; la coche et l'échec restent les mêmes. Sur la vitrine, sa galerie et l'accueil du site une fois chargés, aucune animation sans fin ne tourne sur un élément qu'on ne voit pas. Ses deux mesures de l'allure des roues les prennent pendant un chargement.

  Ces mesures échouent avec 9.0.9 : le clic est perdu, la roue de l'en-tête tourne au repos, et les roues cachées tournent.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.10 …`.

**Bank**, **Studio**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer. Un test qui attend la fin des animations de la page n'attend plus la roue de l'en-tête, et un toucher pendant le fondu de l'écran de chargement atteint la page.

## 9.0.9 · 14 décembre 2026

Deux défauts vus par Alexis sur un iPhone, dans les Réglages de Studio.

- La barre et ses mots : `ds.meter(valeur, total, {text: "Disque : 214 Mo sur 2,9 Go", label, color})` rend les mots et la barre ensemble (`.meter-block`), les mots au-dessus (`.meter-text`), à `--s-6` d'elle. Studio écrivait « Disque : 214 Mo sur 2,9 Go » dans un `p.note` collé sur sa barre (0px entre les deux).
  - Les mots sont au petit texte d'une note, en `--dim`, et passent à la ligne s'il le faut. La barre prend toute leur largeur.
  - `cls` va sur l'ensemble, `label` et `color` sur la barre, comme avant.
  - `ds.meter.html` écrit la même chose en HTML.
  - Sans `text`, `ds.meter` rend la barre seule, au caractère près comme en 9.0.8.
  - Enfant direct d'une carte, l'ensemble prend son pas (`--card-flow`), comme les autres pièces.
- Les liens qu'un iPhone pose sur certains mots (`<a href="x-apple-data-detectors://…" x-apple-data-detectors="true">` : une adresse e-mail, un nom Bluesky, et même « Bluesky » ou « tâches ») ne défont plus une ligne.
  - Le nom d'une connexion (`ds.conn`, `ds.conn.html`) et celui d'une synchro (`ds.jobs`) ont leur propre boîte à côté du point. Le point et cette boîte sont les deux seuls éléments de la ligne flexible : « Google · agendas et tâches » ne se coupe plus en « Google · agendas et » avec « tâches » à part, souligné, au milieu.
  - Les règles de l'action d'une connexion (l'or, le texte fort, sur une ligne, dans la colonne de droite, sur deux rangées) ne visent plus que son action : `.conn > a` et `.conn-acts > a`, au lieu de tout lien de la ligne. Une adresse ou un nom dans un détail reste dans sa colonne, dans ses couleurs.
  - Une règle de base, dans `ds.css` : `a[x-apple-data-detectors]` prend la couleur, les lettres (police, taille, graisse, espacement, casse) des mots autour, sans soulignement, en `!important` pour passer devant la règle de lien d'une pièce.
  - Les autres règles qui visaient tout lien d'une pièce ont été relues :
    - visent désormais leur seul lien : l'en-tête du journal d'une synchro (`.loghead > a`), le lien d'un pied d'état (`details.status li.status-link > a`) ;
    - la ligne cliquable (`ul.rows > li.is-link`) n'étend plus sur toute la ligne qu'un vrai lien de son titre : un lien posé par l'iPhone sur un mot du titre prenait tout le toucher de la ligne ;
    - la visionneuse laisse au téléphone un lien qu'il pose sur un mot de la légende, au lieu de se fermer et de le suivre ;
    - les liens dans un texte (en Vitrine, une page de texte, le pied de page public `.site-footer`, l'événement du site et sa FAQ), ceux d'un titre (`.card-title > a`, `.rank-t a`) et ceux de la légende (`.viewer-name a`) gardent leur règle : la règle de base passe devant.
  - Les cases, les tuiles et les légendes n'avaient aucune règle de ce genre.
- La vitrine montre la barre sous ses mots, après la barre et sa légende. Ses lignes de connexion écrites à la main mettent leur nom dans sa boîte.
- Les vérifications, à 1280 et 390px :
  - `checks/kit.js` mesure la barre sous ses mots : les morceaux, les mots au rôle d'une note, `--s-6` entre eux et la barre, la barre de toute leur largeur, `cls` sur l'ensemble, le HTML, et une barre sans `text` inchangée.
  - Il pose aussi de tels liens dans le nom d'une connexion (`ds.conn` et `ds.conn.html`) et d'une synchro, dans un détail et dans le titre d'une ligne cliquable. Rien ne bouge par rapport aux mêmes lignes sans lien ; chaque lien a la couleur, les lettres et le soulignement des mots autour ; la ligne n'est pas prise par lui.
  - `checks/photo.js` pose un tel lien dans la légende : il en garde la couleur, sans soulignement, et la visionneuse reste ouverte.
  - `checks/roles.js` lit une taille, une graisse ou une police sans son `!important` : `inherit !important` vient toujours du rôle des mots autour.

  Ces mesures échouent avec 9.0.8 : la barre n'a pas ses mots, les détails passent dans la colonne de l'action, en or, la ligne cliquable est prise, et la visionneuse se ferme.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.9 …`.

**Studio**
- Le disque des Réglages (`drawDisk`, `static/settings.html`, vers la ligne 191) : remplacer le `p.note` et la barre par `ds.meter(d.used, d.total, {text: "Disque : " + d.text, label: share + " % du disque utilisé", color: share >= 75 ? "--bad" : null})`.
  - Pour qu'il prenne le pas de la carte sous les synchros, poser l'ensemble à la place de `<div id="disque">`, enfant direct de la carte, son `id` gardé : il est alors à 12px (`--card-flow`) du bas de la dernière synchro.
  - Gardé dans `#disque`, il est à 0px de ce bas (12px de son bouton « Journal ») ; le `p.note` lui donnait 8px.
- Les connexions et les synchros : rien à changer, `ds.conns` et `ds.jobs` mettent leur nom dans sa boîte.

**Selecta**
- Rien à changer : ses connexions écrites à la main ont déjà leur nom dans un `<span>`, et leur lien « Voir Connexions → » est l'action de la ligne (`.conn > a`).

**Bank**
- Rien d'obligatoire. Ses lignes de comptes (`.acc.conn`, `static/settings.html`, vers la ligne 136) écrivent `<span class="name">` + le nom, sans boîte : un lien posé par l'iPhone sur un mot d'un nom de compte le couperait encore. `<span class="name"><span>` + nom + `</span></span>` l'en garde. Leurs détails sont gardés sans rien changer.

**L'outil des workshops**
- Rien d'obligatoire. Son disque (`room()`, `static/settings.html`, vers la ligne 131) écrit ses mots et sa barre l'un sur l'autre dans le résumé de la synchro « Serveur », comme Studio. Il peut prendre `ds.meter(s.used, s.room, {text: "Disque : " + s.words, color, label})`, mais ses mots y perdent le ton `--mid` d'un disque plein : seule la barre le garde.

**Le site**
- Rien à changer. Ses pages éteignent déjà ces liens (`format-detection`), et la règle de base les couvre sinon.

## 9.0.8 · 14 décembre 2026

Le second niveau d'onglets, un nom en lien dans la légende de la visionneuse, et une légende jamais coupée, demandés par Alexis.

- Le second niveau d'onglets (`ds.tabs` avec `sub: true`, `.tabs.is-sub`) est souligné, comme sur la maquette approuvée :
  - Plus de cadre ni de fond. Le texte prend le rôle petit texte, sans capitales. L'onglet choisi est en or, sur un trait d'or de 2px. Un trait de 1px (`--line`) court sous toute la rangée, de la largeur de ce qui la contient.
  - L'onglet choisi garde le poids du petit texte : en gras, comme sur la maquette, il changerait de largeur en étant choisi et sortirait du rôle.
  - Chaque onglet peut avoir une icône (`[clé, nom, icône]`) et sa couleur en quatrième champ, une couleur CSS ou un jeton (`"--patreon"`), posée en `--tab-ico`. Sans couleur, l'icône prend celle du texte. Cela vaut pour tous les onglets.
  - `end: ["modeles"]` met des onglets à part, au bout de la rangée (`.is-end`).
  - Sur un téléphone, un onglet qui a une icône ne montre qu'elle, sauf l'onglet choisi, qui garde son nom. Chaque nom reste lu (`.tab-label`, le nom accessible de l'onglet). Cinq réseaux tiennent sur une ligne à 390px ; `scroll: true` la fait encore défiler si elle ne tient pas.
  - L'anneau du clavier est sur le bord de l'onglet, que la rangée qui défile ne coupe plus. Le point d'or (`dots`) et le survol restent.
- La légende de `ds.viewer` peut contenir des liens : `caption` reste un texte, ou devient une liste de morceaux, `["AP_1204 · ", {text: "Nora Vidal", href: "#annuaire/nora"}]`.
  - Un texte s'écrit tel quel. `{text, href}` est un lien vers une page de l'appli (http(s) seulement, le filtre des liens de la barre ; une autre adresse reste du texte).
  - Le lien est dans les lettres de la légende (son rôle, sa taille), en or (`--accent`), sans soulignement, capitales, flèche ni pastille. Il est souligné au survol et a l'anneau du clavier.
  - Le toucher ferme la visionneuse et suit l'adresse, comme un lien de la barre.
  - La légende se lit comme une phrase avec son lien. Ses mots sont l'`alt` de la photo.
- La légende de la visionneuse n'est plus jamais coupée de « … » (« 1R6A3860-Modifier · jamais en preview, dans la série « Cla… » sur un téléphone). Elle passe à la ligne autant qu'il faut, sur téléphone comme sur ordinateur, au même rôle texte.
  - La visionneuse garde pour chaque photo la place de la légende la plus longue, et une courte se pose au bas de cette place. D'une légende d'une ligne à une de trois, la photo ne bouge pas et la barre garde sa hauteur. Les flèches restent au milieu de la photo.
  - Une photo donnée par une fonction ne dit sa légende qu'en arrivant : si elle est plus longue que les autres, la place grandit à ce moment-là.
  - Seule la barre que ds dessine garde cette place. Une barre d'appli qui écrit sa légende elle-même (Selecta) la voit passer à la ligne, sans place gardée.
- La vitrine montre :
  - le second niveau avec les logos de quatre réseaux dans leur couleur et « Modèles » à part au bout ;
  - une photo dont la légende nomme Awa Diop en lien (la troisième) ;
  - une légende trop longue pour une ligne de téléphone (la deuxième).
- Les vérifications :
  - `checks/kit.js` mesure, à 1280 et 390px : le trait sous la rangée, l'onglet choisi en or sur son trait d'or et au petit texte, « Modèles » au bord droit, la couleur des icônes, le point d'or, chaque nom lu, l'anneau du clavier, le survol ; à 390px, les icônes seules sauf l'onglet choisi, sur une ligne.
  - `checks/photo.js` mesure, à 390 et 1280px : le lien de la légende (sa couleur, son rôle, son nom lu, l'anneau, le toucher qui ferme et suit l'adresse, une adresse de script qui reste du texte) ; une légende sans lien, sans « … » ; une longue légende entière sur plusieurs lignes ; une photo qui ne bouge pas d'une légende courte à une longue.

  Ces mesures échouent avec 9.0.7.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.8 …`.

**Studio**
- Les onglets des réseaux d'Analyse (`ANA_NETS`, vers la ligne 3595) : donner à chacun son icône et sa couleur, `["patreon-alexis", "Patreon", "patreon", "--patreon"], ["x", "X", "xlogo", "--x"], ["bluesky", "Bluesky", "bsky", "--bluesky"], ["instagram", "Instagram", "ig", "--instagram"], ["modeles-alexis", "Modèles", "users"]`, de même pour Alex & Kat et Katline (`"--newsletter"` pour la Newsletter).
- Passer `end: ["modeles-alexis"]` à son `ds.tabs(…, { sub: true, … })` (vers la ligne 3646), avec les autres onglets à mettre à part, donnés en dernier.
- La légende de la visionneuse : passer `caption` en morceaux, chaque nom en `{text: nom, href: "#annuaire/" + annAnchor(fiche)}`, ce que fait déjà `pvWhoParts` dans sa copie en cours. Les morceaux sont des textes et des `{text, href}`.
- Une longue légende n'est plus coupée, sans rien changer.

**Selecta**
- Rien d'obligatoire. Sa légende (`#lightbox-name`, `.viewer-name`) passe à la ligne au lieu d'être coupée. Comme Selecta l'écrit dans sa propre barre, ds n'y garde pas la place de la plus longue : un nom de deux lignes y fait remonter la photo.

**Bank**, **l'outil des workshops**, **le site**
- Rien à changer. La légende de la capture du relais de Bank passe à la ligne si elle est longue.

## 9.0.7 · 14 décembre 2026

Les pastilles des posts dans la visionneuse sur un téléphone, demandées par Alexis.

- Sur un téléphone, une pastille de post avec son logo (`icon`) ne montre plus que lui et ↗ : la date n'est plus écrite. Le nom du site et la date restent lus par un lecteur d'écran (le nom de la pastille, « Patreon, 8 mai ») et s'affichent sous le pointeur. Une pastille fait 70px au lieu de 111 à 126 (390px, Atelier). Deux posts et « Ses chiffres (2) → » tiennent désormais sur une ligne, sans fondu (299px pour 358) ; avec 6 posts, ou 5 et « Ses chiffres », la ligne défile encore, avec ses fondus.
  - Un lien sans `icon` garde son texte sur un téléphone.
  - « Ses chiffres » reste comme en 9.0.6.
  - Sur un ordinateur, rien ne change à l'écran : « Patreon, 8 mai ↗ », sans logo, aussi large.
  - Le nom et la date d'une pastille avec logo sont aussi son `title`, partout, avant celui de l'appli : « Patreon, 8 mai · Le col au matin ».
  - Le nom et la date sont dans `.viewer-site-text`, qui remplace `.viewer-site-name` (seul ds l'écrivait).
- La vitrine le dit sous sa visionneuse.
- `checks/photo.js` mesure à 390px : la date d'une pastille cachée, son nom qui la garde, son `title` ; deux posts et « Ses chiffres (2) » sur une ligne sans fondu ; trois posts sans défiler, six qui défilent. À 1280px, la pastille garde son texte et sa largeur, et son `title` dit son nom et sa date. Ces mesures échouent avec 9.0.6.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.7 …`.

**Studio**
- Rien à changer. Le `title` qu'il passe aux pastilles (le titre du post) vient désormais après leur nom et leur date : « X, 11 déc. · Le col au matin ».

**Selecta**, **Bank**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.6 · 13 décembre 2026

La barre de la visionneuse sur un téléphone, demandée par Alexis.

- Sur un téléphone, un lien `end: true` sans action ni autre page à côté de lui (« Ses chiffres (2) → » sous deux posts) était seul au bord droit d'une seconde ligne, et la laissait vide à sa gauche. Il est désormais au bord droit de la ligne des posts : les posts à gauche, qui défilent de côté dans la place qui reste quand ils ne la tiennent pas, avec leurs fondus ; le lien fixe, toujours entier. La barre perd une ligne (111px de haut au lieu de 163 à 390px), et la photo gagne 52px de place, toujours au milieu des flèches.
  - À 390px en Atelier, deux posts datés « 8 mai » et « 11 déc. » et « Ses chiffres (2) → » demandent 396px pour 358 : la seconde pastille passe en partie sous le fondu, et défile.
  - Avec une action (« Ne plus signaler ») ou une page, rien ne change : les posts sur la première ligne, les actions à gauche de la seconde et le lien à son bord droit, comme en 9.0.5.
  - Sur un ordinateur, et dans une visionneuse sans lien `end`, rien ne change.
- La vitrine met « Ses chiffres » au bout de la barre sur la photo postée trois fois, qui n'a pas d'action.
- `checks/photo.js` mesure, à 390px, sans action, avec deux puis cinq posts : le lien au bord droit de la ligne des posts, à la même hauteur, une seule ligne de liens, 12px entre lui et les posts ; avec cinq, les posts qui défilent et se fondent du côté où il en reste, le dernier entier une fois au bout. Avec une action ou sans lien `end`, deux lignes comme avant ; à 1280px, une ligne. Les flèches restent au milieu de la photo sous cette barre plus basse. Ces mesures échouent avec 9.0.5.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.6 …`.

**Studio**
- Rien à changer : ses liens « Ses chiffres » ont déjà `end: true` (9.0.5). Une photo sans « Ne plus signaler » a désormais une ligne de moins sur un téléphone.

**Selecta**, **Bank**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.5 · 13 décembre 2026

La barre de la visionneuse, les photos qu'elle montrait à la taille de leur vignette, et les cases d'une grille de photos, demandés par Alexis.

- Les photos de la visionneuse restaient à la taille de leur vignette dès la deuxième ouverture, dans toutes les applis. La grande photo, déjà dans le cache du navigateur (ouverte avant, ou chargée d'avance comme voisine), arrivait avant la vignette d'attente ; la vignette remplaçait alors la grande pendant son décodage, et la visionneuse s'arrêtait sur elle (la première ouverture montrait 1080px, les suivantes la case). Une vignette arrivée après la grande ne prend plus sa place. Trouvé par Studio. Sur une page de test, 5 ouvertures sur 8 restaient sur la vignette ; aucune sur 16 désormais.
- Un lien de `ds.viewer` peut aller au bout de la barre, après les actions : `{href, text, end: true}` (`.is-end`).
  - Sur un ordinateur : les posts, les actions, puis ce lien dans le coin en bas à droite, sur la même ligne.
  - Sur un téléphone : les posts sur la première ligne, qui défile de côté ; les actions à gauche de la seconde, ce lien à son bord droit.
  - Pour « Ses chiffres (4) → » de Studio, qui venait avant « Ne plus signaler » : l'action suit désormais les posts.
  - Une visionneuse sans lien `end` ne bouge pas, et la photo reste au milieu des flèches.
- Le `title` d'un lien de `ds.viewer` n'était pas recopié : une pastille n'affichait jamais son texte sous le pointeur. Il l'est.
- La ligne de la légende de la visionneuse (le nom de la photo, le lieu, les personnes) prend le rôle texte au lieu du rôle légende (15px au lieu de 12 en Atelier, 16 au lieu de 12 en Vitrine), dans toutes les applis, celle que Selecta écrit aussi. La barre garde deux lignes de liens au plus sur un téléphone, et la photo reste au milieu des flèches. La vignette d'attente prend la taille fractionnaire de la scène : avec cette barre plus haute, elle était 0,75px plus large que la photo à son arrivée.
- `.tile-remove` : la croix qui retire une photo d'une grille, dans le coin en haut à droite de sa case. Un disque sombre et sa croix dorée, comme `.thumb-x` sur un téléphone (22px), une cible de 44px. Toujours visible sur un écran tactile ; là où un pointeur survole, elle n'apparaît, en fondu, que sur la case survolée ou sous le focus du clavier, et reste dans l'ordre de tabulation. L'appli lui donne son `aria-label` et ce qu'elle fait. Un clic sur elle n'ouvre jamais la visionneuse ; le reste de la case l'ouvre. Le « Retirer » de Studio, au milieu de chaque case, gênait le doigt qui ouvre la photo.
- `.tile-marks` : les logos des réseaux où une photo a paru, en bas à gauche de sa case, à la place d'une légende et sans son voile. De petites icônes blanches (`--ico-s`) sur un fond sombre discret, lisibles sur une photo claire comme sombre. Ni texte ni clic : le doigt sur eux ouvre la photo comme le reste de la case. L'appli leur donne `role="img"` et leur nom (`aria-label`, « Postée sur Patreon, X et Instagram ») ; une photo jamais postée n'en a pas.
- La vitrine met « Ses chiffres » au bout de la barre sur les photos postées deux fois. Une carte « Photos déposées » montre les logos (trois sur une case, aucun sur une autre) et les croix.
- `checks/photo.js` mesure, à 390 et 1280px :
  - le lien `end` au bord droit de la barre, sur la ligne de l'action qui suit les posts, et rien qui bouge sans lui ;
  - le `title` des pastilles ;
  - la légende au rôle texte, et les flèches au milieu de la photo sous ces barres ;
  - la croix d'une case : dans son coin, 44px sous le doigt ; toujours visible à 390px, cachée au repos à 1280px et montrée au survol de la case ou au focus du clavier ; la toucher la retire sans ouvrir la visionneuse ;
  - les logos d'une case : en bas à gauche, 12px, sans texte ni voile, loin de la croix, leur nom lu ; le doigt sur eux ouvre la photo.

  Elle ouvre aussi quatre fois de suite une photo déjà vue, et trouve chaque fois la grande (elle trouvait la vignette trois fois sur quatre avec 9.0.4).

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.5 …`. Les photos qui restaient à la taille de leur vignette et la légende au rôle texte ne demandent rien.

**Studio**
- « Ses chiffres » dans la visionneuse (`static/index.html`, vers les lignes 3256-3257, l'objet `figures`) : ajouter `end: true` aux deux liens, `{ href: …, text: "Ses chiffres (" + each.length + ")", end: true }` et `{ href: …, text: "Ses chiffres", end: true }`. « Ne plus signaler » suit alors les posts, sans rien changer.
- Le `title` que Studio passe déjà aux pastilles (vers la ligne 3259) s'affiche désormais sous le pointeur.
- Les cases de Vérifier (vers les lignes 3491-3496) :
  - Retirer `h("p", { class: "tile-caption", … })` et `h("div", { class: "tile-acts" }, [out])`. La case garde `data-caption`, que la visionneuse montre.
  - Une photo déjà postée reçoit `h("span", { class: "tile-marks", role: "img", "aria-label": "Postée sur …" }, [ico("patreon"), ico("xlogo"), …])`, une icône par réseau.
  - Chaque case reçoit `h("button", { class: "tile-remove", type: "button", "aria-label": "Retirer " + f.name, onclick: … }, [ico("close")])`. Son `stopPropagation` n'est plus nécessaire.

**Selecta**
- Rien à changer : la légende de sa visionneuse (`#lightbox-name`, `.viewer-name`) passe au rôle texte d'elle-même.

**Bank**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.4 · 13 décembre 2026

La visionneuse sur un téléphone, un lien qui agit sans attirer l'œil, et les lettres d'une longue liste, demandés par Alexis.

- Les flèches ← → de la visionneuse sont au milieu de la photo, et non plus de l'écran : sur un téléphone, une barre du bas haute (une légende et plusieurs posts) remontait la photo jusqu'à 90px au-dessus des flèches dans Studio (111px à 390px avec trois posts, « Ses chiffres » et « Ne plus signaler »). Elles se placent dans la zone de la photo, au milieu de la place qu'elle a, quelle que soit la hauteur de la barre, et la suivent quand la photo change ; sur un ordinateur aussi (43 à 69px d'écart avec des liens, 15px sans). Une barre d'appli (Selecta) en profite de même.
- Sur un téléphone, la barre du bas tient en deux lignes au plus sous la légende : les posts sur une ligne, puis les pages de l'appli et les actions côte à côte sur la suivante (avec trois posts, « Ses chiffres (3) » et « Ne plus signaler », elle prenait cinq lignes, une par pastille). Une ligne qui ne tient pas ses liens défile de côté, sans couper une pastille, et se fond du côté où il en reste. Sur un ordinateur, rien ne change : une seule ligne, qui passe à la ligne quand tout ne tient pas. Les liens sont rangés dans `.viewer-sites` (les posts) et `.viewer-acts` (les pages et les actions), dans `.viewer-links` ; `.viewer-links a` et `.viewer-links button` les trouvent toujours.
- Un post peut montrer le logo de son site au lieu de son nom : `{href, out: true, icon: "i-patreon", label: "Patreon", text: "12 juin 2024"}`. Sur un téléphone, le logo puis la date et ↗ ; le nom n'est plus vu mais toujours lu par un lecteur d'écran. « Patreon, 12 juin 2024 ↗ » faisait 215px à 390px, et deux pastilles ne tenaient jamais sur une ligne ; avec le logo, une pastille fait 155 à 170px et deux tiennent ; la ligne ne défile qu'à partir de trois. Sur un ordinateur, « Patreon, 12 juin 2024 ↗ », sans logo, aussi large qu'avant. Un lien sans `icon` ne change pas ; sans `icon`, `label` s'écrit devant `text` partout.
- Un lien d'action discret, `.go-link.is-quiet` : gris comme un texte secondaire (`--dim`), doré seulement sous le pointeur, au focus ou quand on appuie, avec une cible de 44px sous le doigt. Pour ce qui défait d'un coup sous l'action principale (« Tout retirer », « Tout effacer », « Réinitialiser ») : le « Tout retirer » doré de Studio était aussi visible que le bouton juste au-dessus. La vitrine le montre dans « Boutons ».
- Sur un téléphone, la colonne de lettres de `ds.alphabet` est dans la carte de la liste, aussi loin de son bord que des icônes des lignes : 8px de chaque côté de la colonne (15px de chaque côté des lettres, qui en occupent le milieu), 12px restant l'écart d'un ordinateur. Elle était au bord de l'écran, à cheval sur le bord de la carte (7 à 8px au-delà, de 375 à 430px). Les lignes lui font 18px de place de plus, et aucune icône n'en passe à la ligne : dans l'Annuaire de Studio (un nom, ses rôles, son pays et jusqu'à trois profils), dès 375px. La vitrine montre l'Annuaire ainsi, ses profils tenus ensemble au bout de la ligne. Sur un ordinateur, rien ne change.
- `checks/photo.js` mesure l'écart entre le milieu des flèches et celui de la photo, à 390 et 1280px, sous une barre d'une ligne, de liens et d'actions, et de cinq lignes (une barre d'appli), et quand la photo change ; à 390px, avec un, trois ou six posts et deux actions, deux lignes au plus, aucune pastille coupée, le fondu du côté où il en reste ; avec leurs logos, deux posts sur une ligne, leur nom lu ; à 1280px, un post avec son logo écrit et large comme sans. `checks/showcase.js` mesure la cible du lien discret à 375px ; `checks/gestures.js`, la place des lettres dans la carte à 375, 390, 430 et 1280px, et qu'aucune icône d'une ligne ne passe à la ligne pour elles.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.4 …`.

**Studio**
- « Tout retirer » (Vérifier, `static/index.html`, vers la ligne 3500) : `class: "go-link is-quiet"` au lieu de `class: "go-link"`.
- Les posts d'un doublon dans la visionneuse (vers la ligne 3251) : `{ href: x.url, out: true, icon: ICON[x.net], label: PV_WORDS[x.net], text: pvDay(x.date) }` au lieu de `text: PV_WORDS[x.net] + ", " + pvDay(x.date)`, avec par exemple `ICON = { patreon: "i-patreon", series: "i-patreon", x: "i-xlogo", bsky: "i-bsky", ig: "i-ig", story: "i-ig" }` ; le texte du lien (`textContent`) reste « Patreon, 18 févr. 2025 », ses tests n'ont pas à changer.
- Les flèches, la barre sur deux lignes et les lettres de l'Annuaire : rien à changer.

**Selecta**
- Retirer `#lightbox .viewer-prev, #lightbox .viewer-next { grid-area: 1 / 1 / 2 / 2; }` et son commentaire (`static/css/app.css`, ligne 101) : le design system place les flèches au milieu de la photo.

**Bank**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.3 · 13 décembre 2026

Des manques que Studio a trouvés en prenant 9.0.2.

- La petite photo de `ds.viewer.thumb` et de `ds.viewer.strip` prend son propre srcset : `thumbSrcset` et `thumbSizes` sur un élément, posés tels quels sur son `<img>` (`sizes` à 48px, ou 56px pour une story, s'il manque), pour qu'un téléphone l'ait nette sans charger la grande. `srcset` et `sizes` passent à la grande photo, comme pour tout élément de `ds.viewer`, et la visionneuse attend sur la petite photo déjà montrée. Sans eux, l'`<img>` ne change pas. La vitrine donne deux tailles à chaque story.
- Une grille ouverte par `data-viewer` ou `ds.viewer.bind` donne à chaque photo ce que ses attributs ne disent pas : `ds.viewer.bind(grille, {fields: function (lien, i) { return {caption, links, actions}; }})`, appelée pour chaque photo au clic (`null` pour n'y rien ajouter). L'élément garde son lien dans `el`, qu'une action retrouve (`onClick(i, item, handle)`, `item.el`). `bind` lit `item` et `label` sur `data-viewer` et `data-viewer-label` quand il ne les reçoit pas : une grille `data-viewer` reçoit ses `fields` en une ligne. La vitrine donne à la deuxième photo de sa grille ses deux posts, « Ses chiffres » et « C'est voulu ».
- Sur un écran tactile, tout bouton posé sur une photo (`.tile-acts .btn`) a une cible de 44px, comme les boutons pilules (le « Retirer » de Studio l'avait déjà, depuis 9.0.0) : un bouton simple ou « Supprimer » n'avait que ses 34px. Rien ne bouge : la cible est invisible, et le bouton garde la hauteur de tous les contrôles, que `checks/showcase.js` vérifie.
- `checks/photo.js` vérifie les `fields` d'une grille (légende, liens, action et son `update`, la grille et son nom lus sur `data-viewer`) et les srcset des petites et des grandes photos, rien quand on n'en donne pas ; `checks/showcase.js`, la cible des boutons posés sur une photo à 375px.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.3 …`.

**Studio**
- La grille des aperçus n'a plus besoin de `pvOpen` : `ds.viewer.bind(grid, { label: label, fields: function (a) { if (!a._pvGroup) return null; var said = pvSaid(a._pvGroup, pvNetsOn(pvEnt)); return { caption: said.caption, links: said.links, actions: said.actions }; } })` à la place de `pvOpen(grid, label)` (`static/index.html`, vers la ligne 3141), puis retirer `pvOpen` et son commentaire (« the design system's grid reads no actions from a tile »). La grille peut garder `data-viewer` : `bind` le lit.
- Facultatif : `thumbSrcset` (et `thumbSizes`) sur les éléments de `ds.viewer.strip` et `ds.viewer.thumb` dont la petite photo existe en plusieurs tailles.
- « Retirer » : rien à changer.

**Bank**, **Selecta**, **l'outil des workshops**, **le site**
- Rien à changer.

## 9.0.2 · 13 décembre 2026

Les défauts de 9.0.1 que Studio a trouvés en la prenant, et la barre du bas de la visionneuse revue avec Alexis.

- Un titre souligné (`h4.sect.is-ruled`) qui suit une pièce (des cases, une note, des onglets…) prend le pas d'une carte, `--card-flow` (12px) ; il n'avait aucune marge et se collait aux cases, son bouton posé sur elles. 12px plutôt que les 16px d'un titre simple : sa boîte a déjà la hauteur d'un bouton (`--control-h`), qui laisse de l'air au-dessus de ses mots, et à 16px ses mots seraient plus loin des cases que ceux d'un titre simple ; c'est aussi l'écart de son bouton, comme celui de tous les boutons d'une carte. Sous un titre de carte ou de fiche, il n'a toujours aucune marge à lui. La vitrine le montre dans « Lignes, liens et cases ».
- Une fiche qui a ses boutons en bas (`.sheet-acts`) est une colonne, où les marges s'additionnent au lieu de se confondre : les étiquettes y étaient à 14px du nom au lieu de 8, et toute pièce sous le nom, sous un titre de section, sous un grand chiffre (`.sheet-fig`) ou sous une tête de période était plus loin que dans une fiche sans boutons (sous le nom 18px au lieu de 12, sous un grand chiffre jusqu'à 28px au lieu de 16). La fiche à boutons est désormais espacée comme l'autre. Une ligne `.card-meta` (une ligne de carte) et un `<p>` sans classe, avec les marges du navigateur, n'y sont pas repris. La vitrine montre une fiche de l'annuaire avec ses boutons (« Une fiche et ses boutons »).
- Dans une longue fiche à boutons, une pièce qui défile de côté n'avait aucune hauteur minimale dans la colonne : la rangée des posts de Studio (`.thumb-strip`) y était écrasée jusqu'à sa barre de défilement (4px), et des onglets qui défilent, des cases ou un tableau dans son `.tbl-wrap` rapetissaient aussi. Les pièces d'une fiche à boutons gardent désormais leur hauteur, et c'est la fiche qui défile, ses boutons toujours en bas. La vitrine met « Dans Studio » (sept vignettes) et six derniers posts dans « Une fiche et ses boutons ».
- Une date d'une autre année sous une vignette de `ds.viewer.strip` (« 24 août 2025 », en chiffres) était plus large que la vignette et passait sur les dates voisines. Une vignette prend désormais sa date, `date` (un jour `AAAA-MM-JJ` ou une `Date`), que `ds.date` écrit : le jour et le mois sur une ligne, dans les lettres de la légende, plus étroites que les chiffres (« 1er sept. » tient en 48px sous une vignette de 56), et l'année, quand ce n'est pas celle-ci, sur sa propre ligne dessous ; les vignettes restent de même hauteur. Un chiffre (`figure`) plus large que sa vignette passe à la ligne à ses espaces au lieu de déborder. La vitrine le montre dans la fiche « Dans Studio ».
- Les lignes d'une liste à lettres (`ds.alphabet`) s'arrêtaient aux lettres : à 0px d'elles sur un ordinateur (Annuaire de Studio), à 7px sur un téléphone, leurs traits et leurs icônes au bout (Instagram, X, Patreon) à quelques pixels des lettres. La liste leur laisse désormais 12px (`--s-12`) de plus, sur un ordinateur comme sur un téléphone. Les lettres ne changent pas : 24px de large, 18px de haut chacune (elles n'ont jamais eu 44px : 27 lettres n'y tiendraient pas sur un téléphone ; la colonne est une glissière, où le doigt prend la lettre sous lui). La vitrine met les icônes de chaque personne au bout de ses lignes ; `checks/gestures.js` mesure l'écart entre le bout des lignes, et de leurs icônes, et le bord des lettres, à 375, 390 et 1280px.
- Le pied d'une liste ou d'une grille : sa note à gauche (« 8 000 photos pas encore analysées »), ses boutons à droite (« Voir 120 de plus »), sur une même ligne, en mettant la note dans les boutons : `<div class="acts"><p class="note">…</p><button class="btn" type="button">…</button></div>`. La note d'abord, dans son rôle habituel (petit texte, sans sa marge) ; les boutons poussés à droite, le pas d'une carte au-dessus comme tout `.acts`. Sur une ligne tant que tout tient, sinon la note passe au-dessus et les boutons restent à droite, à leur largeur, sur un téléphone aussi. Sans note, `.acts` ne change pas (mesuré contre 9.0.1, à 1280 et 390px). La vitrine le montre sous la grille de photos.
- `checks/kit.js` mesure l'écart d'un titre souligné après des cases, une note et des onglets, compare chaque paire de pièces dans une fiche avec et sans boutons, dans les deux thèmes, et vérifie qu'une longue fiche à boutons défile sans écraser aucune de ses pièces (une rangée de vignettes, des onglets qui défilent, un choix de période, des cases, un tableau), et que le pied d'une liste a sa note à gauche et son bouton à droite sans se chevaucher, sur une ligne ou la note au-dessus, et des boutons sans note placés comme en 9.0.1, à 1280px et à 390px.

La visionneuse :

- Le compteur (« 3 / 33 ») monte en haut à gauche, face à la croix, sur sa ligne et aussi haut qu'elle (40px sur un téléphone, 44 sur un ordinateur), sous l'encoche de l'iPhone. Sur un ordinateur, la bande au-dessus de la photo grandit à la hauteur de la croix (76px au lieu de 48), pour qu'il ne couvre jamais une photo large. Une barre d'appli qui le pose elle-même dans `.viewer-tools` (Selecta) le garde là.
- La légende prend toute la largeur du bas ; les liens ont leur propre ligne sous elle, qui passe à la ligne quand ils ne tiennent pas. Plus de plafond : `ds.viewer` gardait deux liens au plus depuis 9.0.0, et un doublon de Studio (deux posts et « Ses chiffres ») perdait le troisième.
- Les liens sont en or, comme tout `.go-link` (blancs avec une ombre en 9.0.1) ; la légende reste blanche. Sur le voile, l'or a un contraste de 9,2:1 dans le thème sombre et de 7,8:1 en Vitrine.
- Un lien vers un autre site (`out: true`) devient une pastille bordée d'or, avec son texte (« X · 10 juil. ») et la flèche de `i-external`, haute de 44px pour le doigt ; ces pastilles viennent en tête de la ligne, côte à côte. Un lien de l'appli (« Ses chiffres → ») reste un lien doré avec sa flèche, haut de 44px lui aussi.
- Une photo peut porter des actions, `actions: [{text, icon, onClick}]` : des `button.go-link` dorés après les liens, qui ne ferment pas la visionneuse et ne changent pas de page. `onClick(i, item, handle)` ; l'appli redessine ensuite la légende, les liens et les actions de la photo montrée avec `handle.update({caption, links, actions})`, ou `ds.viewer.update({…})` pour la visionneuse ouverte, et la photo les garde quand on revient sur elle. `ds.viewer.thumb` et `ds.viewer.strip` passent les actions de leurs photos.
- Plus d'air : 24px entre la photo et la barre sur un téléphone (16 avant), 12px entre la légende et les liens (6 avant), et des liens sur une ligne de 44px.
- Dès qu'une photo de la série a une légende, ou des liens, leur ligne reste pour toutes, vide au besoin : la photo ne change plus de taille d'une photo à l'autre. Sans légende ni lien, il n'y a plus de barre (le compteur n'y est plus).
- En attendant la grande photo, la vignette s'affichait à sa propre taille (150×100px au milieu de l'écran), puis la grande photo prenait d'un coup toute la boîte (922×615px à 1280px). La vignette tient désormais dès l'ouverture la boîte d'une photo de son format, que la grande photo reprend à la même place. Une vignette d'un autre format que la grande photo, ou une grande photo plus petite que l'écran, change encore de taille quand elle arrive.
- La vitrine : la visionneuse ouvre un doublon à deux posts avec « Ses chiffres » et « C'est voulu », qui devient « Plus voulu » (cinquième photo), et une photo publiée trois fois, à quatre liens (sixième).
- `checks/photo.js` vérifie la place du compteur (sur un ordinateur et à 390px, sous une encoche), le passage à la ligne de quatre liens, ou de trois et d'une action, à 390px sans débordement, la hauteur des pastilles, des liens et des actions, le contraste de l'or sur le voile dans les deux thèmes, qu'une action, au clic comme au doigt, ne ferme pas la visionneuse et que `update` redessine la photo ; à 390px et à 1280px, que la photo garde la boîte de sa vignette quand la grande arrive, lente, et d'une photo à l'autre, et qu'aucune date d'une rangée de vignettes ne dépasse sa vignette ni ne touche sa voisine.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.2 …`.

**Studio**
- Retirer `.card > .tiles + h4.sect.is-ruled { margin-top: var(--card-flow); }` et son commentaire (« a ruled heading has no margin… ») : le design system donne les mêmes 12px.
- Retirer `.ann-sheet .sheet-t:has(+ .pills) { margin-bottom: 0; }` et son commentaire (« a fiche's panel is a column… ») : elle ne sert plus (gardée, les rôles resteraient à 8px).
- Un titre souligné qui suit une pièce a désormais 12px au-dessus de lui partout : sous la note d'une carte (« Derniers posts »), sous « Sa fiche » et sous les onglets dans la fenêtre des posts.
- La visionneuse : rien à retirer, la page ne retouche pas sa barre. Tous les liens passés à `ds.viewer.thumb` et `ds.viewer.strip` sont désormais gardés (« Ses chiffres » d'un doublon compris). « C'est voulu » se passe sur chaque photo du doublon : `actions: [{text: "C’est voulu", icon: "check", onClick: function (i, item, v) { … v.update({caption, actions}); }}]`, où `v.update` redessine la photo montrée une fois l'enregistrement fait.
- La rangée des posts d'une fiche (« Les posts de … ») : passer la date au lieu du chiffre, `date: x.date` à la place de `figure: day` dans `annPhotos` (`static/index.html`, vers la ligne 3970) ; `day` reste pour `label` et `caption`. Gardé tel quel, `figure: day` ne déborde plus, mais une date d'une autre année y passe à la ligne en chiffres, plus larges, sur deux ou trois lignes (« 1er sept. 2024 »). Dans une longue fiche à boutons, la rangée n'est plus écrasée : rien à changer pour cela.
- L'Annuaire : rien à changer, ses lignes s'arrêtent seules à 12px des lettres.
- Le pied de la grille des aperçus (`static/index.html`, vers la ligne 3364) : un seul `.acts` qui tient la note `later` (« 8 000 photos pas encore analysées ») puis le bouton « Voir 120 de plus », au lieu du `.acts` puis du `p.note` dessous : `<div class="acts"><p class="note">…</p><button class="btn" type="button">…</button></div>`. La note d'abord ; seule, quand il n'y a plus rien à voir, elle reste à gauche.

**Bank**
- Rien à retirer. Le titre souligné de la fenêtre d'un voyage (`#tr-sum`) reste à 12px sous le formulaire : sa marge se confond avec celle de `.tr-form`.
- La capture du relais (une seule photo, sa légende) : rien à changer ; sur un téléphone, 8px d'air de plus sous la photo.

**Outil des workshops**
- Rien à changer : ses fiches à boutons (un formulaire sous le nom) gardent leurs écarts ; il n'ouvre pas la visionneuse.

**Selecta**
- Monter le compteur en haut à gauche, face à la croix, comme partout ailleurs : sortir `<span class="viewer-count" id="lightbox-position">` de `.viewer-tools` (`templates/client/gallery.html`) et le poser directement dans `.viewer`. La visionneuse le place alors face à la croix et agrandit seule la bande au-dessus de la photo ; laissé dans `.viewer-tools`, il resterait dans la barre.
- Sur un téléphone, 8px d'air de plus entre la photo et la barre.

**Le site**
- Rien à changer.

## 9.0.1 · 13 décembre 2026

Une correction : neuf défauts de 9.0.0 que les applis ont trouvés en la prenant.

- `ds.autosave` ne remet plus le texte que rend le serveur (une note sans ses espaces de fin) dans un champ où l'on écrit : enregistré pendant une pause de la frappe, il mangeait l'espace qu'on venait de taper et renvoyait le curseur au bout. Ce texte revient une fois le champ quitté, s'il n'a pas changé entre-temps (`checks/kit.js` tape « mot », une espace, attend les 2 s et continue).
- La ligne `.card-meta` d'une carte est espacée comme ses autres pièces quand elle suit des chiffres (`.stats`, `.tiles`…) ; sous le titre de la carte ou sous une autre `.card-meta`, elle garde son écart. La vitrine le montre sur la carte « Lyon 2026 ».
- `.row-label` et `.row-note` gardent la place de leurs lettres comme `.row-title small` : coupées de « … » (`.one-line`), elles ne grandissent plus leur ligne de 3px. Le sous-titre d'une fiche (`.sheet-sub`) et les lignes d'un grand chiffre (`.big-fig-label`, `.big-fig-note`) non plus.
- Un titre de section (`h4.sect`) ne perd sa marge du haut qu'en tête de son bloc ou sous un titre (`.ct`, `.card-title`, `.sheet-t`…) : `:first-of-type`, qui ne comptait que les `h4`, le collait aux cases d'avant.
- Les deux liens de la visionneuse se ressemblent : le post et la page de l'appli sont deux `.go-link` blancs sur la photo, du même rôle, chacun sa flèche (`i-external` pour le post, qui s'ouvre dans un nouvel onglet ; → pour la page). Le post était un texte gras blanc avec « ↗ » à côté d'un lien en capitales ; un « ↗ » ou un « → » au bout du texte donné est retiré (`checks/photo.js` compare leur allure).
- `ds.picker` avec `hideEmpty` range sa liste après un choix, jusqu'à la lettre suivante tapée, même quand le champ reprend la main ; elle revenait aussitôt (`checks/kit.js`).
- L'en-tête de période (`.periodhead`) a son pas sous lui (`--card-flow`, 12px), dans une carte comme hors d'elle : le calendrier de Studio était collé à ses jours, et Bank et Studio avaient remis 14px. Dans une carte, il ne s'ajoute pas à celui de la pièce suivante. La vitrine le montre sous la tête du calendrier.
- La fiche d'une liste (`.sheet.is-list`) espace les pièces de son haut et de sa liste comme une carte, et met un pas entre son haut et sa liste, sauf sous un titre de section. Le choix de période en onglets (`.periodpick.is-tabs`) a sa propre ligne et prend ce pas comme les onglets. Les étiquettes (`.pills`) sous le nom d'une fiche (`.sheet-t`) restent à 8px de lui : le pas les mettait à 12px. La vitrine les montre dans « Une liste dans sa fenêtre » (`checks/kit.js` mesure ces écarts).
- `ds.alphabet` sur une liste dessinée de nouveau : à l'appel suivant, les lettres d'une liste qui n'est plus dans la page partent, même quand elle avait quitté la page hors de vue (Studio en avait trois) ; plus besoin de `destroy()` avant (`checks/gestures.js`).
- Les vérifications : l'horloge des pages est fixée au 13 décembre 2026 (`checks/serve.js`), pour qu'à partir du 1er janvier 2027 leurs dates de 2026 ne bloquent pas le tag ; `checks/photo.js` lit le premier état de la visionneuse dans le tour du clic, et `checks/behaviours.js` n'attend plus dans la page l'appel qui l'envoie à la connexion (deux vérifications qui échouaient parfois sur une machine chargée). Les commentaires de `src/`, `checks/`, `scripts/` et de la vitrine ne disent plus que leur raison (`dist/` n'en change pas).

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.1 …`.

**Bank**
- Retirer `table.ops td.n .row-label { margin-top: calc(var(--s-2) - var(--glyph-room)); }` et son commentaire : `.row-label` garde elle-même la place de ses lettres.
- `.placement h4.sect { margin-top: var(--s-16); }` n'est plus utile pour « Répartition » après les cases ; il l'est encore pour le titre en tête d'un `.pl-quote`, premier enfant de son bloc : le réduire à `.pl-quote > h4.sect`.
- `.filters > .periodhead { margin-bottom: var(--s-14); }` peut partir si 12px conviennent sous l'en-tête des opérations (son pas, qui se fond avec les 10px de `.filters > * + *`) ; le garder pour 14px.

**Studio**
- `.ann-sheet h4.sect:first-of-type { margin-top: var(--s-16); }` peut partir : un titre de section qui suit une pièce a ses 16px.
- `.card > .tiles + h4.sect { margin-top: var(--card-flow); }` peut partir si 16px lui conviennent (l'écart de tout titre de section) ; le garder pour 12px.
- Retirer `.sheet.is-list :is(.sheet-head, .sheet-list) > .tiles { margin-block: var(--card-flow); }` : la fiche d'une liste espace elle-même ses pièces, et gardée, elle doublerait l'écart au-dessus des cases en tête de la liste (24px). « Sa fiche » revient alors à 6px sous les cases, comme tout `.go-links` sous son bloc. Le commentaire au-dessus des deux règles est à revoir.
- Retirer `.ann-sheet .pills { margin: 0 0 var(--s-8); }` et son commentaire : gardée, elle laisse les rôles à 6px du nom au lieu de 8px ; la note qui les suit garde ses 8px.
- `.periodpick { margin-bottom: var(--s-8); }` ne sert plus à la fenêtre des posts (le choix des réseaux, en onglets, a 12px au-dessus et au-dessous de lui) ; le garder seulement si un autre choix de période en a besoin.
- `.agenda-head { margin-bottom: var(--s-14); }` et son commentaire peuvent partir si 12px conviennent sous la tête du calendrier ; le garder pour 14px.
- Dans la recherche de Previews (`ds.picker` avec `hideEmpty`), retirer le commentaire « the design system draws the list again after a pick… » et la ligne `Promise.resolve().then(function () { list.hidden = true; input.setAttribute("aria-expanded", "false"); });` (et `list` s'il ne sert plus ailleurs).
- `if (annLetters) { annLetters.destroy(); annLetters = null; }` n'est plus nécessaire avant `ds.alphabet` ; il peut rester.
- La visionneuse : rien à changer dans le code (`links: [{href, text, out}]`) ; ses deux liens sont désormais dessinés pareil.

**Outil des workshops**
- Retirer `.card > .stats + .card-meta { margin-top: var(--card-flow); }` et son commentaire.

**Selecta**
- Les notes peuvent reprendre la pause de `ds.autosave` : retirer `pause: NOTE_PAUSE` (et `NOTE_PAUSE`, et son commentaire) dans `js/client-gallery.js`.

**Le site**
- Rien à changer.

## 9.0.0 · 13 décembre 2026

Une version majeure : une carte espace elle-même ses pièces, qui n'ont plus de marge à elles ; des pièces que plus rien n'utilise s'en vont ; `dist/` part sans ses commentaires.

- Une carte, son corps (`.card-body`) et le panneau d'une fiche espacent leurs pièces d'un seul pas, `--card-flow` (12px) : cases, listes, tableaux, message, boutons, graphiques n'ont plus de marge à eux. Un message et ses boutons, un titre de section et sa liste, une note gardent leur écart. Hors d'une carte, ces pièces n'ont donc plus de marge : `.tiles` (16px au-dessus, et la marge d'un `dl` dessous), `.tiles.is-fit` (16px dessous), `.msg` (10px au-dessus), `.figline`, `.filter-chips`, `.card-foot`, `.periodhead`, `.selbar`. Les mêmes cases suivies d'une liste étaient à 8, 12, 16 ou 20px selon l'appli.
- Retirés, que plus aucune page n'utilisait : `.settings-zoom`, les boîtes `.payment-*` et `.companion-*` du kit du site, `.tiles.is-shrink` (sans effet depuis 8.7.2). `.late-tag` devient `.tag.is-bad`. `.social-banner-inner--no-border` reste : le site l'écrit encore.
- `dist/` sans les commentaires de `src/` (`scripts/strip.js`, appelé par `build.sh`) : la ligne de tête et les licences des icônes restent, `src/` garde tout. À sources égales, les huit fichiers passent de 1 045 Ko à 752 Ko (−28 %), de 282 Ko à 166 Ko compressés (−41 %) ; `ds.css` et `ds.js`, que charge chaque appli, de 141 Ko à 71 Ko compressés. Par rapport à 8.35.0, malgré ce qui s'ajoute : 1 013 Ko → 752 Ko, 273 Ko → 166 Ko compressés. `checks/bundles.js` vérifie que chaque script reste le même au signe près.
- Les icônes que dessine `ds.js` (la croix de `ds.toast` et de `ds.sheet`, la flèche de `ds.seeAll`, le − et le + de `ds.stepper`, celles de `ds.tabs` et `ds.card`) prennent la planche quand la page l'a, sinon le fichier `icons-X.Y.Z.svg` posé à côté de `ds-X.Y.Z.js` : elles étaient vides dans Selecta.
- `scripts/sync.sh` relève ce que lient les pages de l'appli avant d'effacer quoi que ce soit (`ds-photo` n'est plus effacé chez Bank, Studio et l'outil des workshops), copie le kit mail pour Selecta et le site, et change lui-même le numéro dans les pages et les gabarits. L'outil des workshops est dans la documentation.
- `dist/ds-rules.json` (copié par `sync.sh`) : les largeurs d'écran permises, les jetons qu'une page peut régler, les rôles du texte, les jetons, classes et animations de ds, pour les tests du design system des applis. 1025px (« plus large qu'une tablette ») rejoint les largeurs ; `--grid-gap`, `--grid-cols` et `--alphabet-top` les jetons qu'une page peut régler.
- `.one-line` : une ligne coupée de « … » qui garde l'accent d'un É et le pied d'un g ; les lignes courtes de ds la prennent aussi (`checks/letters.js`).
- `.grid-cards` prend n'importe quels enfants, avec trois largeurs nommées (`--col-s` 240px, `--col-m` 320px par défaut, `--col-l` 480px) et son écart `--grid-gap`. `.with-aside` : une colonne et un panneau collé à côté (300px, `.is-wide` 380px), qui passe au-dessus sur une tablette.
- Une case en colonnes (`.tiles.is-cols`) garde un long chiffre chez elle.
- Sur un écran tactile, une cible de 44px (`--touch-target`) autour des boutons à icône, des croix, des onglets et des pilules, sans rien déplacer ni recouvrir.
- Une allure au survol n'existe que sous `@media (hover: hover)` : un doigt ne la laisse plus derrière lui ; le focus rendu après un toucher n'a pas d'anneau.
- `checks/names.js` refuse un nouveau nom de classe fait d'une partie d'une ou deux lettres ou d'un mot coupé ; les 95 d'aujourd'hui (`.ct`, `.lab`, `.inp`, `.dp-*`…) sont dans une liste qui ne peut que raccourcir. Ils seront renommés dans une prochaine version majeure.
- `ds.alphabet(liste)` : les lettres d'une longue liste au bord de l'écran, comme les contacts d'un téléphone, un tap ou un glissé pour y sauter, un titre collé par lettre.
- `.go-links.is-center` : des liens centrés sous une ligne centrée.
- La visionneuse montre les liens d'une photo après sa légende (`links`, ou `link` pour son post) : son post, dehors, et une page de l'appli.
- Une date courte dit son année quand ce n'est pas l'année en cours (« 18 avr. 2025 ») ; `{year: false}` la tait.
- `.tbl.is-held` : sur un téléphone, la colonne des noms d'un large tableau reste en vue pendant que les chiffres défilent dessous.
- `ds.autosave` enregistre aussi après une pause dans la frappe (`pause`, 2 s ; `0` pour ne pas le faire) et quand la page est cachée ou fermée (`save(valeur, {keepalive: true})`).
- Pour les aperçus de Studio : une case qui filtre, pressée en or (`button.row-link[aria-pressed]` dans `.tile.is-link`), le ton d'une case sur sa ligne du bas (`.tile-note`), trois petites cases sur une ligne de téléphone, et `ds.picker({hideEmpty: true})`.
- `ds.images.renew` renouvelle aussi le `srcset` d'une image : le serveur rend `{urls: {clé: {src, srcset}}}`, ou une seule adresse, et l'image perd alors son `srcset` expiré. Une image revenue est renouvelée chaque fois que ses adresses expirent de nouveau.
- Les vérifications partagent un serveur (`checks/serve.js`) ; `node checks/all.js` les lance toutes dans un seul navigateur, quatre à la fois, et elles attendent une page au repos plutôt qu'un temps fixé. GitHub les lance avant de poser le tag (`.github/workflows/checks.yml`) : `dist/` refait à l'identique, le même numéro dans `VERSION`, le CHANGELOG et `dist/`, puis toutes les vérifications.

### Ce que chaque appli change en prenant la version

Toutes : copier avec `scripts/sync.sh 9.0.0 …` (il change les liens lui-même), puis comparer chaque page avant et après, une pièce posée hors d'une carte n'ayant plus de marge. Les tests du design system lisent `static/ds/ds-rules-9.0.0.json` (largeurs, jetons qu'une page peut régler, rôles) plutôt que leurs propres listes `WIDTHS` et `KNOBS`. Une règle `:hover` d'une page va sous `@media (hover: hover)`.

**Bank**
- Retirer les marges des cases : `.pl-tiles { margin: 0 0 var(--s-8); }`, et la marge de `.bills-tiles` et de `.subs-tiles` (leur `--tile-cols` reste).
- Retirer `is-shrink` de `#opsum` et des cases de `.pl-tiles`, et l'assertion de `tests/test_browser_app.py` qui l'attend ; l'assertion sur `#accounts .late-tag` vise `.tag.is-bad`.
- `.one-line` à la place de `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` : `table.ops td.n .row-title, .row-label`, `#txs .meta.tbl-phone > .cat`, `.bills-list .row-title` et son `small`, `#tr-list .row-title` et son `small`.
- « 3 opérations à classer → » (`#todo-link`) dans `<div class="go-links is-center">`.
- Les dates courtes qui écrivent `year: "numeric"` peuvent l'ôter pour suivre la règle (l'année seulement quand ce n'est pas celle-ci).
- `tests/test_design_system.py` refuse aujourd'hui 1025 et 1280px, que ds permet.

**Studio**
- Retirer `.card .tiles { margin-top: 0; }`, les marges de `.minitiles` et `.card .tiles + .ranks { margin-top: var(--s-20); }`.
- Retirer la règle « until ds » `.tiles.is-cols > .tile { grid-template-columns: minmax(0, 1fr); }`.
- `.one-line` pour `.sday .row-title > span, .sday .row-title small` et le nom d'un `.rank-t`.
- `.ovgrid` devient `.grid-cards` (`--grid-min: var(--col-m)`, 320px au lieu de 330 ; `--grid-gap: var(--s-14)` ; `.ov2` : `--grid-cols: 2`).
- Retirer `is-shrink` de `ds.tiles(…, {cls: "is-cols is-shrink"})` ; `.late-tag` devient `.tag.is-bad`, dans les lignes et dans les règles qui rangent une ligne.
- Le tableau des personnes prend `.tbl.is-held` ; l'annuaire `ds.alphabet(liste)` ; les aperçus passent `links` ou `link` à la visionneuse, `hideEmpty: true` à la recherche, et leurs cases qui filtrent sont des `button.row-link[aria-pressed]`.
- Les dates courtes en `year: "numeric"` peuvent l'ôter.

**Outil des workshops**
- `.split` devient `.with-aside.is-wide` (son panneau de 380px, au-dessus sur une tablette).
- `.adds` devient `.grid-cards` avec `--grid-min: var(--col-s); --grid-gap: var(--s-8)`, sans sa marge ; le `--grid-min: 320px` écrit dans la liste des analyses est la valeur par défaut, `--col-m`.
- Retirer `.card > .rank-col { margin-top: … }` et `.card > .acts, .card > .tiles, .card > .stats, .card > .stats + .card-meta { margin-top: … }` : la carte les espace.
- `tests/test_design_system.py` refuse aujourd'hui 1025 et 1280px.

**Selecta**
- Les icônes dessinées par `ds.js` paraissent : rien à faire.
- Retirer le contournement de `js/image-refresh.js` (le `MutationObserver` qui ôte `srcset`) : `ds.images.renew` le fait ; pour garder la couverture de 1200px, les adresses renouvelées des couvertures rendent `{src, srcset}`.
- `ds.autosave` des notes enregistre maintenant après 2 s de pause (`pause: 0` pour ne pas le faire) et quand la page se cache : `save: (body, o) => …` passe `o.keepalive` à sa requête.
- Les grilles de `app.css` peuvent prendre `.grid-cards` et ses largeurs nommées (`.detail-columns` 360px, `.cover-card` 280px, `.gallery-card-grid` 480px → `--col-l`, `.client-response` 320px → `--col-m`), et `.gallery-layout` avec `.selection-panel` `.with-aside` (300px).

**Le site**
- Rien ne change dans ses pages : il n'utilisait ni `.payment-*` ni `.companion-*`, et `data-no-border` garde son trait.
- `sync.sh 9.0.0 ../bio site` copie aussi le kit mail et `ds-rules-9.0.0.json`.

## 8.35.0 · 12 décembre 2026

Un second niveau d'onglets, sous les onglets d'une vue, plus léger qu'eux.

- `ds.tabs(…, {sub: true})` dessine `.tabs.is-sub` : sans boîte autour, chaque onglet en petit texte dans son propre cadre, celui qui est choisi aux couleurs d'une chose choisie (`--chosen-bg`, `--chosen-line`, `--chosen-ink`). Il garde le point d'or (`dots`) et défile sur une ligne avec `scroll`. Les deux niveaux ne se lisent jamais comme une seule rangée (l'analyse de Studio : Alexis, puis Patreon, X, Bluesky, Instagram, Modèles).
- La vitrine montre le second niveau sous les onglets de « Des pièces que ds construit » ; `checks/showcase.js` vérifie, sur un ordinateur et sur un téléphone, qu'il n'a pas de boîte, que ses onglets sont encadrés, que le choisi se distingue et qu'il tient sur une ligne.

Ce que chaque appli change en prenant la version : rien ; une vue qui range ses onglets sur deux niveaux passe `sub: true` au second.

## 8.34.0 · 12 décembre 2026

Les étiquettes d'une ligne restent ensemble, sous le nom sur un téléphone, et une date lointaine se dit en mois.

- `.row-tags` : les étiquettes d'une ligne dans une seule boîte, après le nom (`.row-title > a`). Sur un ordinateur, elles suivent le nom et passent dessous toutes ensemble quand elles ne tiennent pas à côté, jamais une seule ; sur un téléphone, elles sont toujours sur leur propre ligne sous le nom (« sur mobile, toujours les mettre sur une ligne en dessous »).
- `ds.date(t, "relative")` : en jours jusqu'à deux mois, puis en mois et en ans comme `ds.duration` : « il y a 7 mois » plutôt que « il y a 228 jours », « dans 3 mois », « il y a 1 an et 3 mois ». Une échéance dans 45 jours le dit toujours.
- La vitrine des listes montre deux fiches avec leurs étiquettes ; `checks/showcase.js` vérifie leur place sur un ordinateur et sur un téléphone, `checks/kit.js` les dates lointaines.

Ce que chaque appli change en prenant la version : une ligne qui montre des étiquettes après son nom les met dans `<span class="row-tags">` pour qu'elles passent sous le nom sur un téléphone ; une date relative lointaine se lit en mois sans rien changer.

## 8.33.0 · 12 décembre 2026

Une ligne d'une liste simple s'ouvre en entier par le lien de son nom, comme une ligne en cartes.

- `ul.rows > li.is-link` dont le nom est un lien (`.row-title > a`) : le lien couvre la ligne, un clic ou un toucher n'importe où sur elle (son étiquette, sa seconde ligne, son bout vide) est un clic sur le nom ; une autre icône, un bouton ou un pli restent au-dessus. C'était déjà ainsi pour une ligne en cartes (`.is-cards`).
- La vitrine des listes montre deux fiches ainsi ; `checks/showcase.js` vérifie, sur un ordinateur et sur un téléphone, qu'un toucher sur l'étiquette, la seconde ligne ou le bout vide tombe sur le nom, et sur l'icône sur l'icône.

Ce que chaque appli change en prenant la version : rien ; une ligne qui s'ouvre et dont le nom est un lien (l'Annuaire de Studio, les dépenses de l'outil des workshops) s'ouvre par ce lien partout sur elle.

## 8.32.0 · 10 décembre 2026

Une synchro qui fait plusieurs choses ne répète plus son rythme : chaque ligne dit le sien, et a son réglage.

- `ds.jobs` : une synchro qui a des lignes (`parts`) n'a plus de ligne de rythme sous son nom (« Toutes les 5 min · dernier passage… ») ; chaque ligne dit son rythme et ses heures. Son `when` n'est pas dessiné. Une synchro sans lignes garde la sienne.
- Un réglage peut nommer sa ligne (`part` : la clé de la ligne) : il se range sous son nom, comme la carte l'écrit, dans l'ordre que l'appli donne. Le premier réglage d'une ligne est son rythme, « Toutes les [20] min ».
- La vitrine des réglages montre Patreon et Réseaux ainsi ; `checks/behaviours.js` vérifie qu'il n'y a pas de ligne de rythme et que les réglages sont sous leur ligne.

Ce que chaque appli change en prenant la version : une synchro à plusieurs lignes donne à chacune sa clé (`key`) et son rythme, et à chaque réglage sa ligne (`part`) ; son `when` peut partir.

## 8.31.0 · 8 décembre 2026

Le bouton « Nouveau voyage » de Bank devient un lien doré, sans cadre.

- Un lien peut être l'outil du titre d'une carte, à la place d'un bouton : `<button class="go-link ct-tools">`, son icône devant ses mots (« + Nouveau voyage »). Il est aussi haut qu'un bouton (`--control-h`) : le titre reste à sa place, et le doigt le trouve sur un téléphone.
- Sous le pointeur, seule la flèche d'un `.go-link` avance (« Tout voir → ») ; le « + » d'un lien qui agit reste en place.
- Un bouton ou un lien qui est lui-même l'outil d'un titre (`.ct > .ct-tools`) montre la main sous le pointeur, et non plus la flèche.
- La vitrine montre le lien dans le titre de la carte « Boutons ». `checks/showcase.js` vérifie sa hauteur, la main, et le « + » immobile.

Ce que chaque appli change en prenant la version : rien ; un bouton dans le titre d'une carte montre la main sous le pointeur, sur un ordinateur.

## 8.30.3 · 8 décembre 2026

La suite de 8.30.2, vue sur un iPhone dans Bank et Studio.

- La barre des vues sur un téléphone (`.tabs.is-bar`) est à 8 px des bords de l'écran quel que soit son nombre de vues (`--tabbar-w`, 480 px au plus) : elle est à la même place dans toutes les applis. Jusqu'ici seule une barre de cinq vues (Bank) s'élargissait ainsi, celle de Studio et de l'outil des workshops restait à 20 px des bords (420 px au plus).
- La bulle au-dessus d'elle prend la même largeur, sur toutes les pages d'un téléphone.

Ce que chaque appli change en prenant la version : rien ; sur un téléphone, la barre de deux ou trois vues s'élargit jusqu'à 8 px des bords, comme celle de Bank, et la bulle aussi.

## 8.30.2 · 8 décembre 2026

La suite de 8.30.0, vue sur un iPhone.

- La barre des vues sur un téléphone (`.tabs.is-bar`) reprend ses coins d'avant 8.30.0, ceux d'un bouton (`--r-m`), et la vue ouverte aussi : ce n'est plus une capsule.
- Elle remonte : à 34 px du bord sur un iPhone, juste au-dessus de la place de sa barre d'accueil (22 px en 8.30.0, 48 px avant), et à 14 px sans elle, comme avant 8.30.0 (`--tabbar-bottom`). Elle garde sa hauteur de 58 px et les noms des vues ; la bulle reste 12 px au-dessus.

Ce que chaque appli change en prenant la version : rien ; sur un téléphone, sa barre en bas a ses coins d'avant et remonte un peu.

## 8.30.1 · 8 décembre 2026

La suite de 8.30.0, vue dans Bank et Studio.

- La petite ligne sous le nom d'une ligne (`.row-title small`) garde la place de ses lettres : une appli qui la raccourcit de « … » (les factures et la liste d'un voyage dans Bank, les jours de stories dans Studio) ne rogne plus l'accent d'un É. Rien ne bouge : la place est donnée dans sa boîte et reprise au dehors, et deux petites lignes de suite restent à 2 px l'une de l'autre.
- `checks/letters.js` raccourcit aussi ces petites lignes et les mots d'une banque sous un nom (`.row-label`), comme le font les applis.

Ce que chaque appli change en prenant la version : rien.

## 8.30.0 · 8 décembre 2026

Une demande de Bank, pour toutes les applis.

- Plus aucune lettre coupée par sa boîte : une ligne raccourcie de « … » coupait au bord de sa boîte, et un interligne de 1 (ou même de 1,3) rognait le pied d'un g ou d'un p et l'accent d'un É, comme le g de « Voyages » sous son icône dans la barre de Bank. Elle garde maintenant un peu de place au-dessus et au-dessous de ses lettres (`--glyph-room`), donnée dans sa boîte et reprise au dehors : rien ne bouge.
- Les lignes qui en avaient besoin : le nom d'une vue dans la barre en bas, la valeur d'une pilule, le mot d'un bouton de la barre de sélection, le chiffre d'une petite case compacte, la ligne sous le nom d'une ligne jugée (`ul.rows.is-scored`) et les exemples des rôles de la vitrine.
- Sur un téléphone, la barre des vues (`.tabs.is-bar`) devient une capsule basse, comme la barre d'un téléphone : 58 px de haut (`--tabbar-h`), à 22 px du bord sur un iPhone (12 px dans la place de la barre d'accueil) et à 10 px sans elle (`--tabbar-bottom`), la vue ouverte en capsule dedans, les noms des vues gardés. La bulle se pose 12 px au-dessus, et la page garde sa place en bas.
- Une nouvelle vérification, `checks/letters.js`, écrit « Égypte » dans chaque ligne raccourcie de la vitrine et dans les cinq vues de la barre de Bank, et compare leur dessin tel quel et coupé une demi-ligne plus loin.

Ce que chaque appli change en prenant la version : rien ; sur un téléphone, sa barre en bas est une capsule plus basse.

## 8.29.0 · 8 décembre 2026

Deux demandes de l'outil des workshops sur un téléphone, pour toutes les applis.

- Ce qu'on fait d'un message, en boutons de la page juste dessous (`.msg + .acts`), plutôt que son petit bouton `.act` à côté de ses mots, qui les écrasait : 12 px d'air entre le message et ses boutons, puis le tableau ou la liste avec le même air que sous un message.
- Des outils pour un téléphone seulement dans le titre d'une carte (`.ct-tools.phone-only`, comme le menu qui trie un tableau, `.tbl-sortmenu`) : sur un téléphone ils ont leur place comme tout outil ; sur un ordinateur, où les titres des colonnes trient, le titre de la carte garde la place d'un titre sans outils.
- La vitrine les montre : « Le partage » avec son bouton sous le message, et un tableau d'entrées qui se trie par le menu de son titre sur un téléphone.

Ce que chaque appli change en prenant la version : rien.

## 8.28.0 · 8 décembre 2026

Une demande de l'outil des workshops, pour toutes les applis.

- Les outils d'une page en icônes seules (`.page-tools`, des `.btn.is-icon`) : sur une couverture, dans son coin en haut à droite, face au lien retour, à la même hauteur, aussi hauts que lui et blancs sur la photo comme lui ; la suppression garde son rouge. Avant, une couverture n'avait de place que pour son lien retour.
- Sans couverture, dans la tête de la page (`.page-head > .page-tools`), à droite du titre et sur sa ligne, même sur un téléphone : un long titre passe plutôt sur deux lignes.
- Une pièce pour un téléphone seulement (`.phone-only`) ou pour tout écran plus large (`.phone-hidden`) : les mêmes outils dessinés deux fois, chacun où il tient.
- La vitrine les montre : la couverture courte avec son retour et ses outils, une tête de page avec ses outils, et la bascule d'un lien.

Ce que chaque appli change en prenant la version : rien.

## 8.27.0 · 7 décembre 2026

Une demande de Studio, pour toutes les applis.

- Les barres (`ds.chart.bars`) avec une moyenne écrivent sa valeur au bout de sa ligne pointillée : « moy. » au-dessus du chiffre (« 2,9k€ », comme l'échelle), à droite de la dernière barre, la ligne pointant entre les deux. Avant, la ligne n'avait pas de valeur : on ne savait ce qu'elle valait qu'en la lisant ailleurs.
- La place prise à droite est celle du plus long des deux, et les lignes de l'échelle s'arrêtent où s'arrêtent les barres. Des barres sans moyenne ne changent pas.

Ce que chaque appli change en prenant la version : rien ; ses barres avec une moyenne sont un peu moins larges.

## 8.26.0 · 7 décembre 2026

Une demande de l'outil des workshops, pour toutes les applis.

- `ds.fields` prend un chiffre à virgule (`decimals`, le nombre de décimales au plus) : un taux de 24,6 % se tape avec une virgule ou un point, s'écrit avec la virgule, sa ligne « Par défaut » aussi, et part en nombre. Avant, un champ ne prenait que des chiffres entiers.
- Un champ sans `decimals` ne change pas.
- La page des réglages de la vitrine en montre un (« Part mise de côté »).

Ce que chaque appli change en prenant la version : rien.

## 8.25.0 · 7 décembre 2026

Une demande de l'outil des workshops, pour toutes les applis.

- Les boutons d'une fenêtre (`.sheet-acts`) gardent à gauche ce qu'on met avant une suppression : « Dupliquer » puis « Supprimer », dans l'ordre d'une carte et des outils d'une page, la suppression en dernier, « Annuler » et « Enregistrer » à droite. Avant, seule une suppression mise en premier allait à gauche : il fallait l'écrire avant « Dupliquer ».
- Une suppression qui finit la ligne, la réponse d'une question, reste à droite comme avant.

Ce que chaque appli change en prenant la version : rien ; une fenêtre qui met « Dupliquer » avant « Supprimer » les a tous les deux à gauche.

## 8.24.1 · 7 décembre 2026

Une correction demandée sur l'outil des workshops, pour toutes les applis.

- La poignée qui déplace une ligne d'un tableau (`.grip` dans une cellule) ne prend plus de hauteur : une ligne garde la même hauteur pendant qu'on change l'ordre, comme la tête de sa catégorie. Avant, posée sur la ligne de base du texte, elle grandissait chaque ligne de 5px et se tenait au-dessus de son nom.
- Elle se tient au milieu du nom, à la moitié de la hauteur des capitales, comme celle de la catégorie au milieu de la sienne.

Ce que chaque appli change en prenant la version : rien.

## 8.24.0 · 7 décembre 2026

Des pièces demandées sur l'outil des workshops, pour toutes les applis.

- `ds.reorder` mesure la place d'un élément depuis le haut de la page, quel que soit ce dont il se mesure : une catégorie d'un tableau (un `tbody`) ou une ligne (`tr`) qu'on attrape ne saute plus hors de l'écran. Avant, la section devenue positionnée se mesurait depuis la page au lieu de son tableau, et disparaissait le temps du glissement.
- Le total sous ses colonnes (`tfoot`) : une dernière rangée, son nom dans un `th` (« Total »), chaque chiffre sous sa colonne, un trait plus marqué au-dessus, les chiffres dans le texte fort. Sur un téléphone, une dernière carte, ses chiffres nommés par leur `data-label`.
- Le bouton en pointillés reste allumé tant que ce qu'il met en marche l'est (`.add-btn[aria-pressed="true"]`) : « Changer l'ordre » à côté de « Ajouter une ligne ». Son rond peut tenir une autre icône que le +.
- Un mot dans sa couleur peut avoir son icône devant lui (`.tint > .ico`) : l'icône d'une catégorie dans la tête de ses lignes, dans la même couleur, au milieu du mot.

Ce que chaque appli change en prenant la version : rien.

## 8.23.1 · 7 décembre 2026

- `ds.validate` écrit ce qui ne va pas au pied du groupe d'un champ (`.field-group`) quand celui-ci n'a pas encore de ligne : sous un chiffre et son unité (`.field-with-unit`), plus entre les deux. Une case et des choix gardent la leur sous eux.

Ce que chaque appli change en prenant la version : rien.

## 8.23.0 · 7 décembre 2026

Des pièces demandées sur l'outil des workshops, pour toutes les applis.

- Un lien vers un autre site (`.out-link`) : le lien doré d'une connexion des réglages (« Render · variables ↗ »), hors des réglages. Son site, un point médian, ce qu'il ouvre, puis ↗, dans le rôle du texte fort, souligné sous le pointeur. À la fin d'une rangée d'actions (`.acts`), il se met à droite. Les réglages le dessinent toujours de la même façon : leur règle ne garde que sa place dans la ligne.
- Un pli posé au pied d'un bloc (`details.fold.is-ruled`) : un trait au-dessus, son titre en petites capitales, puis ce qu'il contient en mots (`.fold-s`, « 3 ajoutées · 1 ignorée »). Premier dans son bloc, il n'a pas de trait.
- La marque d'une ligne (`.row-mark`) : une petite icône avant son titre, dans un ton (`.is-good`, `.is-faint`).
- Des tableaux l'un sous l'autre aux mêmes colonnes (`ds.sameCols(tables)`) prennent les mêmes largeurs : chaque colonne aussi large que le tableau qui en a le plus besoin la dessine, la même part dans chacun. Sur un téléphone, les cartes restent des cartes. Des tableaux dessinés pendant que la page est encore cachée (derrière son premier chargement) prennent leurs largeurs dès qu'ils se montrent.
- Une poignée (`ds.reorder`) appartient à la liste la plus proche autour d'elle qui a des poignées de sa sorte : une catégorie peut avoir la sienne dans la tête de ses lignes, quand ses lignes ont une poignée d'une autre sorte. Avant, la poignée de la catégorie était prise pour celle de la liste de ses lignes, et ne bougeait rien.
- Sur un téléphone, une case vide d'un tableau en cartes (`.tbl.is-cards td[data-label]:empty`) ne prend plus de ligne : son nom de colonne n'y reste plus seul.
- Un chiffre puis son bouton dans les outils d'un titre de carte (`.ct-tools`) se tiennent côte à côte, à l'écart d'un bouton, centrés sur la ligne du titre : le bouton ne colle plus au chiffre.
- Une poignée devant le nom d'un groupe de tableau (`.tbl-group-head .grip`) ne prend pas plus de hauteur que la ligne du nom : la rangée garde sa hauteur pendant qu'on change l'ordre, et le nom reste à la hauteur de la somme du groupe. Le carré d'une poignée a son jeton, `--grip` (26px, comme avant).
- Sur un téléphone, un bouton icône parmi les boutons d'une fiche (`.sheet-acts > .btn.is-icon`) reste carré au lieu de prendre sa part de la largeur.
- Une fenêtre ne se ferme d'un clic autour d'elle que si l'appui et le relâché sont tous deux dehors : une fiche (`ds.sheet`), une question (`ds.confirm`), la visionneuse et le panneau sous un bouton (`ds.pop`). Un appui dedans relâché dehors (un mot choisi dans un champ, la main qui glisse), ou dehors relâché dedans, la laisse ouverte. Avant, le navigateur donnait ce clic au voile, qui fermait la fenêtre. Les fenêtres le prennent d'une seule aide, `ds._.aroundClick`.
- Des champs l'un sous l'autre (`.field-stack`) se tiennent à un pas, `--field-gap` (14px, celui des deux lignes d'un `.field-duo` sur un téléphone), et la ligne sous un champ (`.field-note`) y reste à 6px de son champ, comme hors de la pile. Vide, elle ne prend aucune place.
- Un champ de chiffres ne garde que ce qu'il peut tenir, sur toutes les pages qui lient `ds.js` ou `ds-site.js` (« 6kghghk » s'écrivait dans un champ de modèles) : `inputmode="numeric"` des chiffres seuls, `inputmode="decimal"` des chiffres, une virgule, un point et des espaces, `type="tel"` des chiffres, des espaces, ( ) . / - et un + au début ; un moins seulement si son `min` est négatif ou avec `data-signed`. Une lettre tapée ou collée ne s'écrit pas, le curseur reste où il était, et 15 caractères au plus sans `maxlength` (24 pour un téléphone).
- `ds.validate` dit ce qui ne va pas dans un champ de chiffres, en rouge sous lui : « Saisis un nombre. » pour ce qu'il ne sait pas lire, « Saisis un nombre entier. », « Entre 1 et 100. », « Au moins 0. », « Au plus 100. » d'après son `min` et son `max`, de 6 à 15 chiffres pour un téléphone ; un `pattern` dit le `title` du champ. Un champ requis rempli d'espaces seules est vide.
- `ds.parseNumber(texte)` lit un nombre comme on l'écrit : « 1 250 », « 1250,5 », « 1,250.50 », « 1.250,50 », « −12 » ; `null` pour rien, `NaN` pour ce qu'il ne sait pas lire (« 1,2,3 », « 12abc »).
- Un chiffre des réglages (`ds.fields`) est un champ texte de chiffres (`inputmode="numeric"`), plus un `type="number"` : celui-ci laissait passer « 1e3 », rendait vide une lettre dans Firefox (rien dit, rien enregistré) et changeait sous la molette. Les règles des réglages le prennent par `inputmode`, et un `type="number"` écrit par un serveur garde son allure.
- Un compteur (`ds.stepper`) a une valeur et des bornes entières : 2,5 places sont 2.
- La fenêtre qui demande un texte (`ds.confirm` avec `value`) prend `wrong(texte)`, qui dit ce qui ne va pas : elle reste ouverte, les mots en rouge sous le champ, effacés dès qu'il change (le code reçu par SMS de Bank). Son champ `inputmode: "numeric"` n'y garde que des chiffres.
- Un bouton qui montre son mot sur un ordinateur et son icône seule sur un téléphone (`.btn.is-icon-phone`, ses mots dans `.btn-words`), carré comme `.btn.is-icon` quand la ligne manque de place.
- Une étiquette après un nom, dans la case du nom d'un tableau ou le titre d'une ligne (`:is(.tbl-main, .row-title) > .tag`), s'écarte de son dernier mot de 6px de plus qu'une espace.
- Des cartes côte à côte (`.grid-cards`) n'en mettent jamais plus de `--grid-cols` par ligne, quand il est posé : chacune prend alors sa part de la largeur, plus large que son minimum. Sans lui, rien ne change.
- Les onglets d'une vue et ce qui agit sur toute la vue se tiennent sur une ligne (`.tabs-line`) : les onglets à gauche, les boutons à droite, sous les onglets quand ils ne tiennent plus à côté, et partageant leur rangée sur un petit téléphone.
- La vitrine montre le lien au bout d'une rangée de boutons, le pli « Déjà rangées » sous les règles, une galerie sans client dans le tableau en cartes, deux tableaux alignés, un montant et sa ligne dans une pile de champs, les euros d'un montant lus par `ds.parseNumber`, un téléphone, des chiffres de formulaire en champ texte, le bouton « Lier », une étiquette après le nom d'une ligne, et trois cartes au plus par ligne.

Ce que chaque appli change en prenant la version :

- L'outil des workshops : le lien Notion d'une analyse sort du tableau des infos et va au bout de ses boutons ; « Déjà rangées » prend le pli et les marques ; un compte qu'on ne connaît pas laisse sa case vide sans ligne sur un téléphone ; les entrées et les sorties ont leurs colonnes alignées ; les catégories et les lignes du prévu se réordonnent à la poignée, sans que leurs rangées bougent ; une entrée ou une sortie se duplique depuis sa fiche ; les champs d'une fiche prennent la pile ; les analyses se tiennent à trois par ligne ; les boutons d'une analyse (Infos, Dupliquer, Supprimer) passent sur la ligne de ses onglets.
- L'outil des workshops, aussi : « Lier » écrit son mot sur un ordinateur ; ses champs de chiffres (jours, modèles, places, acompte, prix, montants) refusent les lettres et disent leurs bornes, et le serveur refait ces contrôles.
- Bank : le code reçu par SMS ne garde que des chiffres, huit au plus, et la fenêtre refuse un code de moins de quatre chiffres sans l'envoyer à la banque.
- Selecta : les chiffres des réglages et du formulaire d'une galerie deviennent des champs texte de chiffres, et le serveur nomme celui qui ne va pas ; le téléphone d'un client ne garde que ce qu'un numéro peut tenir.
- Le site : les champs WhatsApp des formulaires ne gardent que ce qu'un numéro peut tenir, et le serveur refuse un numéro sans 6 à 15 chiffres.
- Studio : rien à changer. Le lien d'une connexion garde son allure, et ses fenêtres ne se ferment plus sur un appui commencé dedans.

## 8.22.0 · 6 décembre 2026

Les boutons d'une fenêtre restent collés en bas, demandé sur l'outil des workshops, pour toutes les applis.

- Dans une fenêtre (`.sheet`) dont les boutons (`.sheet-acts`) sont posés directement dans le panneau, ils restent collés en bas. La fenêtre garde sa taille fixe ; le vide qu'un formulaire court laisse passe au-dessus des boutons, jamais en dessous. Un formulaire plus long que la fenêtre défile sous ses boutons, qui restent en vue, et s'efface doucement juste au-dessus d'eux.
- La fenêtre se range alors en colonne, comme celle d'une liste : la croix reste dans son coin sans prendre de ligne, la petite ligne et le titre lui laissent sa place. Les marges de ses pièces s'ajoutent au lieu de se confondre.
- Le petit formulaire (`.sheet.is-fit`) ne change pas : il est déjà aussi haut que ce qu'il montre. La fenêtre d'une liste (`.sheet.is-list`) non plus.
- La vitrine montre un formulaire dans sa fenêtre (« Ajouter une entrée »).

Ce que chaque appli change en prenant la version :

- L'outil des workshops : ses fenêtres ont leurs boutons en bas. Son formulaire réduit sa marge du haut (8 px au lieu de 14), puisque celle du titre (6 px) s'y ajoute : il garde sa place au pixel près.
- Bank, Studio, Selecta et le site : rien. La fenêtre d'une opération de Bank met ses boutons dans son propre contenu, celles de Studio et de Bank (un voyage) sont des listes, et Selecta et le site n'ont pas de fenêtre.

## 8.21.0 · 6 décembre 2026

Deux retouches demandées sur l'outil des workshops, pour toutes les applis.

- Les boutons d'une fenêtre (`.sheet-acts`) se placent en bas à droite, « Enregistrer » dans le coin, comme ceux d'une question (`ds.confirm`) et de la barre des réglages. Une suppression mise en premier (`.btn.is-danger`) reste seule à gauche, loin d'eux. Sur un téléphone, rien ne change : les boutons se partagent toujours la largeur.
- Un tableau ou une liste juste sous un message durable (`.msg + .tbl-wrap`, `.tbl` ou `ul.rows`) en reste séparé de 16 px, au lieu que ses titres touchent le cadre du message.
- La vitrine montre la suppression à gauche dans le petit formulaire, et un message au-dessus d'un tableau (« Le partage »).

Ce que chaque appli change en prenant la version :

- L'outil des workshops : ses fenêtres ont leurs boutons à droite et « Supprimer » à gauche ; « Le partage » laisse de l'air sous son message.
- Bank : la fenêtre d'un voyage n'a plus besoin de sa propre règle (`.tr-actions`) pour mettre « Supprimer le voyage » à gauche et « Enregistrer » à droite.
- Studio, Selecta et le site : rien. Leurs fenêtres n'ont pas de boutons d'enregistrement, et aucun message n'y est suivi d'un tableau.

## 8.20.0 · 6 décembre 2026

Sur un téléphone, l'outil des workshops gagne de la place dans ses fenêtres et sa couverture.

- Le lien retour d'une couverture (`.hero > .back-link`) se place à 16 px de son haut sur un téléphone (24 px plus large), dans une appli. Il ajoutait l'encoche de l'iPhone à une page qui la compte déjà : dans l'outil, il tombait à 59 px du haut d'une couverture de 220 px. En Vitrine, où la couverture touche le haut de l'écran, il garde la place de l'encoche.
- `.field-duo`, `.field-trio` : deux ou trois champs côte à côte, l'un sous l'autre sur un téléphone. `.field-duo.is-amount` (un montant et sa devise : la devise aussi large que son plus long choix, le montant tout le reste) et `.field-duo.is-short` (deux champs courts, une date et un choix de deux noms) restent côte à côte sur un téléphone.
- `.choices.is-short` : quelques mots courts (« Alex », « Kat ») restent dans une seule barre sur un téléphone, au lieu d'une case sous l'autre.
- `.dropzone-acts` : les boutons d'un dépôt se mettent côte à côte sur un téléphone, et ne passent l'un sous l'autre que si leurs mots ne tiennent pas.
- La vitrine montre les rangées de champs dans son formulaire.

Ce que chaque appli change en prenant la version :

- L'outil des workshops : ses rangées de champs passent dans ds (la page n'en dessine plus), le montant et la devise, la date et « Payé par » restent côte à côte sur un téléphone, les deux boutons du reçu aussi.
- Bank, Studio, Selecta et le site : rien. Le seul bouton du dépôt de Selecta reste sur toute la largeur ; aucune autre appli n'a de couverture avec un lien retour en Atelier.

## 8.19.0 · 6 décembre 2026

Deux retouches demandées sur l'outil des workshops.

- Le titre d'une carte (`.card-title`) prend en Atelier le rôle titre 2 (22 px) au lieu du titre 3 (17 px) : il restait plus petit que les chiffres de sa carte (28 px). En Vitrine, il garde le titre 1.
- `.sheet.is-fit` : un petit formulaire, dont les champs ne changent pas pendant qu'il est ouvert (une formule, une catégorie), prend la hauteur de ce qu'il montre, jamais plus que la fenêtre habituelle, au lieu d'un grand vide sous ses boutons. Les autres fenêtres gardent leur taille fixe (23 novembre). La vitrine le montre.

Ce que chaque appli change en prenant la version :

- L'outil des workshops : ses titres de cartes grandissent tout seuls ; ses fenêtres d'une formule et d'une catégorie prennent `is-fit`.
- Bank, Studio, Selecta et le site : rien. En Atelier, seul l'outil a des `.card-title` ; `is-fit` attend qu'une appli le demande.

## 8.18.1 · 6 décembre 2026

- Une rangée d'actions (`.acts`) sur un téléphone : un bouton n'est plus jamais plus étroit que ses mots. Dans l'en-tête d'une page (`.page-head`), la rangée prenait la largeur de ce qu'elle tient, et ses boutons, écrasés, laissaient leurs mots déborder (l'outil des workshops : « Infos », « Dupliquer », « Supprimer »). Les mots qui ne tiennent pas côte à côte passent sur deux lignes.
- Sur un téléphone, les actions d'un `.page-head` prennent toute la ligne sous le titre, leurs boutons de même largeur.

Rien à changer dans les applis : prendre la version suffit.

## 8.18.0 · 6 décembre 2026

Deux pièces pour l'outil des workshops, que les autres applis peuvent reprendre.

- `.card-foot` : le pied d'une carte, ses petits outils à gauche (dupliquer, supprimer) et « Ouvrir → » à droite, en bas d'une carte à couverture pour que les pieds des cartes voisines s'alignent.
- `ds.stepper` (`.stepper`) : un compte qu'on choisit avec − et +, le chiffre entre les deux et « sur 6 » après lui ; un bouton se grise à son bout, les flèches du clavier le bougent aussi.
- La vitrine montre les deux : une carte à couverture avec son pied, et les places vendues d'une formule dans le formulaire.

Ce que chaque appli change en prenant la version :

- L'outil des workshops : ses cartes d'analyses prennent le pied, et le résultat prévu compte les places vendues de chaque formule.
- Bank, Studio, Selecta et le site : rien ne change pour eux.

## 8.17.0 · 4 décembre 2026

Une courbe peut avoir un point toutes les 15 minutes, comme le cours d'une action dans l'app Bourse de l'iPhone.

- `ds.chart.line` : un point peut porter son heure (`x` vaut « 2026-11-05T09:00+01:00 »). Sous la courbe et dans la phrase lue, on trouve son jour ; sous le pointeur ou le doigt, son jour et son heure (« 5 nov. à 9h00 · 6,10€ »). Une page qui donne `formatDay` garde la sienne partout.
- La vitrine le montre avec le cours d'une action sur une semaine ; `checks/studio.js` le vérifie.

Ce que chaque appli change en prenant la version :

- Bank : la courbe d'une action sur 7 jours a son cours toutes les 15 minutes, et sur un mois toutes les 30 minutes, au lieu d'un cours par jour.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.16.1 · 4 décembre 2026

- Le lien d'une icône à côté d'un nom (`a.icon-link`) ne rend plus sa ligne plus haute : son fond, sous le pointeur, déborde sur la ligne au lieu de l'agrandir. Studio : dans les tableaux des modèles et des photographes, une ligne avec les icônes des réseaux fait la même hauteur qu'une ligne sans (29 px au lieu de 31). Bank, Selecta et le site : rien ne change pour eux.

## 8.16.0 · 4 décembre 2026

Un onglet où quelque chose attend porte le point d'or, construit par `ds.tabs`.

- `ds.tabs(holder, items, {dots})` : `dots` donne, pour la clé d'un onglet, ce qui l'attend (« 2 posts sans modèle »). L'onglet porte alors le point d'or (`.tabn`), ces mots au survol ; dans une barre d'onglets à icônes (`bar`), son nom devient « Analyse, 2 posts sans modèle » pour un lecteur d'écran. Les autres onglets ne changent pas.
- La vitrine le montre sur les onglets construits (Instagram) ; `checks/kit.js` le vérifie, dans les deux sortes d'onglets.

Ce que chaque appli change en prenant la version :

- Studio : l'onglet d'un réseau où un post n'a ni modèle ni photographe porte le point d'or, et l'onglet Analyse du haut aussi.
- Bank, Selecta et le site : rien ne change pour eux.

## 8.15.0 · 4 décembre 2026

Les groupes de colonnes d'un tableau se voient : leurs colonnes ensemble, chaque groupe à part.

- La première cellule de chaque groupe, dans chaque ligne, porte `.tbl-colgroup-start` : le groupe s'écarte de celui d'avant (40px de plus qu'entre deux de ses colonnes).
- Le nom d'un groupe a son propre trait, de son premier mot à sa dernière colonne, coupé là où commence le suivant. L'ancien trait continu, sur toutes les colonnes sauf la première, disparaît ; un groupe sans nom n'a pas de trait.
- Un tableau qui a des groupes de colonnes (`thead tr.is-group`) prend sa propre largeur, plus celle de la page : ses colonnes restent proches, la place qui reste va à sa droite. Dans un tableau serré (`.is-dense`), 20px séparent deux colonnes d'un groupe.
- La vitrine le montre sur le tableau serré (trois groupes) ; `checks/showcase.js` le mesure.

Ce que chaque appli change en prenant la version :

- Studio : les tableaux Modèles et Photographes passent à trois groupes, Dernière publication, Vues et likes par post, Argent, chacun à part.
- Bank, Selecta et le site : rien ne change pour eux.

## 8.14.2 · 3 décembre 2026

Les boutons qui finissent la page de réglages prennent toute la ligne sur un téléphone.

- Les boutons d'une ligne `.outrow` (« Changer mon mot de passe », « Se déconnecter ») gardaient leur largeur sur un téléphone : l'un à gauche, l'autre à droite, sous les boutons de test qui, eux, prenaient toute la ligne. Ils la prennent maintenant aussi, jusqu'à 480px. Sur un ordinateur, rien ne change : « Se déconnecter » reste à droite, à sa largeur.
- `checks/showcase.js` le mesure à 360, 375 et 1280px, dans les deux thèmes.

Ce que chaque appli change en prenant la version :

- Selecta : « Changer mon mot de passe » et « Se déconnecter », en bas des réglages, prennent toute la ligne sur un téléphone.
- Bank et Studio : « Se déconnecter », sous sa phrase, prend toute la ligne sur un téléphone.
- Le site : rien ne change pour lui.

## 8.14.1 · 3 décembre 2026

La flèche et l'œil d'une case sont au milieu de son titre.

- La flèche d'une case qui s'ouvre (`.tile.is-link`) et l'œil d'une case qui filtre (`.is-see`) se centraient sur la hauteur des minuscules ; le titre d'une case est toujours en capitales, ils étaient 0,75px trop bas. Ils se centrent maintenant sur les capitales.
- Dans une case compacte, la flèche ne passe plus seule à la ligne quand un mot remplit la case (« PLACEMENTS » en Vitrine, dans une case étroite) : elle ne prend plus de place dans la ligne et déborde dans la marge de la case. Le titre, le chiffre et la case gardent leur taille.
- `checks/showcase.js` le mesure à l'encre, dans les deux thèmes.

Ce que chaque appli change en prenant la version :

- Bank : l'œil d'Entrées et de Sorties est centré sur le mot.
- Selecta : les flèches de Clients et Galeries, au tableau de bord, sont centrées sur leur mot.
- Studio et le site : rien ne change pour eux.

## 8.14.0 · 3 décembre 2026

Une case qui filtre montre un œil au survol, plus de flèche.

- `.tile.is-link.is-see` : une case qui ne montre qu'une partie de la liste en dessous, au lieu de mener ailleurs. Elle n'a plus de flèche ; un œil, celui de la planche, apparaît après son titre quand la souris est dessus ou que Tab est sur son lien. Sa place reste prise, le titre ne bouge pas.
- Le jeton `--eye` dessine cet œil, comme `--arrow` la flèche.
- La vitrine le montre sur la case « Sorties ».

Ce que chaque appli change en prenant la version :

- Bank : les cases Entrées et Sorties d'Opérations perdent leur flèche et montrent l'œil au survol.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.13.2 · 2 décembre 2026

Les mots d'un modèle s'alignent sur les photos sous eux.

- Les mots d'un modèle (`.model-info`) n'ont plus de retrait : son nom, ses mots et ses liens commencent où commencent les petites photos dessous. L'autre sens, une fiche sur deux, ils finissent où elles finissent. Un seul écart sépare tout.
- `checks/site.js` le vérifie.

Ce que chaque appli change en prenant la version :

- Le site : sur une page d'événement, le texte de chaque modèle est aligné sur ses petites photos.
- Bank, Studio et Selecta : rien ne change pour eux.

## 8.13.1 · 2 décembre 2026

Le point d'or des filtres dit ce qu'il veut dire au survol.

- `ds.drawer` : le point d'or posé sur l'onglet des filtres (`mark(true)`) porte « Un filtre cache des lignes » dans son `title`, comme tout point depuis 8.13.0. Le point de la nouvelle version le disait déjà par son bouton.
- `checks/behaviours.js` le vérifie.

Ce que chaque appli change en prenant la version :

- Bank et Studio : le point de leurs filtres s'explique au survol.
- Selecta et le site : rien ne change pour eux.

## 8.13.0 · 2 décembre 2026

Un point rouge pour ce qui ne va pas, et l'explication d'un point au survol.

- `.pip.is-bad` : le point d'or, en rouge, pour dire que quelque chose ne va pas. Après le nom d'une ligne (`.sum-name > .pip`), il laisse le solde en face, sur la même ligne.
- `.pip` se pose sur la ligne d'un texte (`inline-block`, au milieu).
- Un point dit ce qu'il veut dire dans son `title`, affiché au survol, et par `role="img"` et `aria-label` pour un lecteur d'écran. La page vitrine le montre pour les deux points.
- `checks/showcase.js` vérifie le point rouge : après le nom, rouge, le solde sur la même ligne, ses mots au survol.

Ce que chaque appli change en prenant la version :

- Bank : un compte mal lu prend un point rouge après son nom au lieu de l'étiquette « lecture en échec », et son solde reste en face. Ses points disent ce qu'ils veulent dire au survol.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.12.1 · 2 décembre 2026

La colonne des dernières valeurs revient sur un téléphone, sans le vide à sa droite.

- `ds.chart.lines` : la colonne des dernières valeurs, à droite des courbes, revient sur un téléphone. Sa largeur est celle de la plus longue (une copie invisible, `.chart-lines-ends-size`, la tient). Elle faisait six caractères de la police de la page, et laissait un vide à droite de « 93k€ ».
- Les mois passent dans la même grille que le graphique, sous lui, et gardent sa largeur, quelle que soit celle de la colonne.
- Restent de 8.12.0 : la marque qui dépasserait le bord droit se pose depuis ce bord, et les marques s'espacent aussi quand le graphique a été dessiné caché.
- `checks/studio.js` vérifie la colonne sur un téléphone : la largeur de sa plus longue valeur, rien de vide à droite.

Ce que chaque appli change en prenant la version :

- Bank : ses soldes et ses entrées et sorties gardent leurs chiffres à droite, sans vide après eux.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.12.0 · 2 décembre 2026

Sur un téléphone, les courbes prennent toute la largeur.

- `ds.chart.lines` : sur un téléphone (480px et moins), la colonne des dernières valeurs, à droite, disparaît. Elle prenait un sixième du graphique. Ces valeurs restent dans la légende, et sous le doigt.
- Une marque du temps qui dépasserait le bord droit se pose depuis ce bord (`.chart-lines-x span.is-end`).
- Les marques s'espacent aussi quand le graphique a été dessiné caché, dans un onglet pas encore ouvert, et de nouveau quand sa largeur change. Avant, elles ne s'espaçaient qu'au dessin.
- `checks/studio.js` vérifie les trois.

Ce que chaque appli change en prenant la version :

- Bank : sur un téléphone, ses soldes et ses entrées et sorties prennent toute la largeur de leur carte.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.11.2 · 2 décembre 2026

Les marques sous une courbe gardent un pas égal.

- `ds.chart.lines` : quand des marques du temps se toucheraient, il en garde une sur deux, sur trois…, depuis la première, au lieu de laisser de côté seulement celles qui touchent. Sur un téléphone, la fin de l'axe donnait « 2023 · 2025 2026 ».
- `checks/studio.js` vérifie que les marques affichées sont toutes à un même pas.

Ce que chaque appli change en prenant la version :

- Bank : les années de ses soldes et de ses entrées et sorties sur « Tout » vont d'un pas égal.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.11.1 · 2 décembre 2026

Les marques sous une courbe ne se touchent plus.

- `ds.chart.lines` : une fois la courbe posée, une marque du temps (un mois, une année) qui toucherait celle d'avant est laissée de côté. Sur un téléphone, l'année du bord gauche touchait la suivante (« 20192020 »).
- `checks/studio.js` vérifie qu'aucune marque affichée ne touche celle d'avant.

Ce que chaque appli change en prenant la version :

- Bank : les années de ses soldes et de ses entrées et sorties sur « Tout » sont lisibles sur un téléphone.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.11.0 · 2 décembre 2026

Des courbes sur des années, en semaines ou en mois (Bank : ses soldes depuis le début, ses entrées et sorties mois par mois).

- `ds.chart.lines` marque chaque mois à son premier point, quel qu'il soit : un jour, une semaine ou un mois. Avant, un mois n'était marqué que si l'un de ses points tombait le 1er.
- Au-delà de deux ans, l'axe marque les années (« 2024 ») plutôt que les mois, une sur deux au-delà de dix. La première année est marquée quand la courbe commence en janvier.
- `formatDay(x)` écrit la date d'un point dans la bulle, par exemple « novembre 2026 » pour un mois ; un jour par défaut.
- `checks/studio.js` vérifie huit ans de semaines (2018 à 2025) et douze mois (un sur deux).

Ce que chaque appli change en prenant la version :

- Bank : la durée « Tout » des soldes, et sa carte « Entrées et sorties » à deux courbes, mois par mois.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.10.1 · 2 décembre 2026

La flèche d'une case qui ouvre quelque chose s'affiche seule sur un iPhone, sans barre à côté.

- La flèche après le titre d'une case cliquable (`.tile.is-link`) est un carré de la taille de l'icône, sa largeur et sa hauteur posées, comme le chevron d'une liste. Sa place ne se règle plus par une marge intérieure : Safari, sur un iPhone, peignait une barre avant la flèche (8.8.1) puis après elle (« PLACEMENTS →▌ »).
- `checks/kit.js` vérifie que la flèche est ce carré.

Ce que chaque appli change en prenant la version :

- Bank : plus de barre après la flèche d'« Entrées » et de « Sorties » sur un iPhone.
- Studio, Selecta et le site : rien ne change pour eux.

## 8.10.0 · 2 décembre 2026

Un verdict dit d'où vient son rapport (« mettre avec le ratio la donnée qu'on a utilisée pour le calcul »).

- `ds.verdict(holder, ratio, {words: true, note})` écrit `note` sur une petite ligne sous le rapport : le chiffre d'où il vient, « ×1,4 » puis « 48 likes » ou « 26,9k vues ». On le lit contre l'habituel écrit au-dessus de la liste (« 30 par post »). La case garde sa largeur, et un lecteur d'écran entend les deux : « ×1,4, 48 likes, fort par rapport à un post habituel ».
- La vitrine montre les likes sous le rapport des lignes de posts et des lignes jugées ; `checks/studio.js` vérifie la petite ligne, sa place dans la case et ce qui est lu.

Ce que chaque appli change en prenant la version :

- Studio : sous chaque rapport, le chiffre d'où il vient : les likes d'un post (X, Bluesky, Instagram), les vues d'un post Patreon ou d'une story, les réactions d'une story, le taux d'ouverture d'un envoi. Les cases des personnes gardent leur rapport seul : c'est la moyenne de ceux de leurs posts.
- Bank, Selecta et le site : rien ne change pour eux.

## 8.9.0 · 2 décembre 2026

Un verdict montre son rapport (« Je préfère un ratio dans les cases à droite »).

- `ds.verdict` écrit le rapport d'un chiffre à l'habituel, à un chiffre près après la virgule : « ×1,4 », « ×2 », « ×0,6 ». Sa couleur dit toujours son niveau, vert à partir de 1,2, jaune à partir de 0,8, rouge dessous. Son mot passe sous le pointeur, avec son repère : « fort par rapport à un post habituel ». Depuis 8.6.0, il n'écrivait que son mot.
- La grande forme (`words`, la ligne d'un post) écrit son rapport plus grand ; toutes les cases d'une colonne gardent la même largeur.
- `docs/regles.md` : seul un verdict montre un rapport ; une case garde un vrai nombre comparé à un post habituel.
- La vitrine et `checks/studio.js` montrent et vérifient les rapports.

Ce que chaque appli change en prenant la version :

- Studio : « Ce qui a marché », les lignes des posts et les jours de stories montrent le rapport de chacun (« ×1,4 ») au lieu de « fort », « moyen » ou « faible ».
- Bank, Selecta et le site : rien ne change pour eux.

## 8.8.1 · 2 décembre 2026

La flèche d'une case qui ouvre quelque chose s'affiche seule sur un iPhone.

- La flèche après le titre d'une case cliquable (`.tile.is-link`, « Entrées → », « Placements → ») a une boîte de sa taille, la place avant elle étant une marge, comme le chevron d'une liste. Safari, sur un iPhone, peignait toute la boîte, plus large que la flèche : une barre se voyait entre le titre et la flèche (« ENTRÉES▌→ »).

Ce que chaque appli change en prenant la version :

- Bank et Studio : plus de barre avant la flèche des cases cliquables sur un iPhone.
- Selecta et le site : rien ne change pour eux.

## 8.8.0 · 1er décembre 2026

Le kit mail prend l’allure de la confirmation d’une demande d’atelier du site, pour que tous les mails se ressemblent.

- `ds-mail.json` : une carte d’un blanc chaud (`#fdfcfa`) de 600px sur la page beige, son bord à l’or au quart ; le filet doré du haut part. Les polices du site d’abord, Gilda Display et Urbanist (`fontFiles` : leurs fichiers dans la copie `fonts/` de l’appli, qu’Apple Mail lit), Georgia et Helvetica ailleurs. Ses tailles, ses graisses, ses interlignes et ses marges sont ceux de la confirmation : un sur-titre doré de 12px en capitales, un titre de 36px (30 sur un téléphone), un texte de 16px à 1,8, une boîte, des étapes, un pied. Deux couleurs de plus : `rule`, le filet entre deux lignes (l’or au cinquième), et `soft`, un détail ; `faint` et `onGold` partent.
- `ds-mail.html` : ses morceaux redessinés à cette allure. La tête charge les polices et resserre les côtés et le titre sur un téléphone ; une ligne cachée suit l’objet ; la photo traverse le haut de la carte quand il y en a une ; le sur-titre au-dessus du titre ; un paragraphe et un détail ; une boîte beige au filet doré à gauche, son étiquette au-dessus de lignes « étiquette, valeur » (l’étiquette au-dessus de la valeur sur un téléphone) ou de notes sous ce qu’elles concernent ; les étapes, numérotées en or ; une bande ; le bouton ; la formule avant la signature et la signature ; le pied beige sous un filet doré.
- Le bouton n’est plus plein : une cellule cernée d’or, ses mots en or, comme « See the Workshop ». Outlook, qui ne lit pas la marge d’un lien, prend la sienne (`mso-padding-alt`).
- `checks/mail.js` vérifie le nouveau bouton et que les morceaux chargent les polices du kit ; il ne lit plus les polices que dans les styles d’une balise.

Ce que chaque appli change en prenant la version :

- Selecta : ses deux mails passent à cette allure ; `MailKitTest` vérifie le nouveau bouton.
- Le site : rien tant que ses mails ne la prennent pas ; la confirmation d’une demande l’a déjà.
- Bank et Studio : rien ne change pour eux.

## 8.7.3 · 1er décembre 2026

Un champ pris garde son contour doré entier, même dans une boîte qui défile.

- Dans Atelier, le contour doré d’un champ pris (un texte, une recherche, une liste, une zone de texte) se pose sur son propre bord, qui devient doré, au lieu d’être un cadre 2px autour de lui. Rien ne dépasse plus de sa boîte : une boîte qui défile autour de lui (`.tbl-wrap`, une fiche, une liste) ne le coupe plus. Le « Chercher un nom » de Studio, posé sur la première colonne d’un tableau, au ras de son bord, perdait son côté gauche.
- Les boutons, les liens et les cases à cocher gardent leur cadre autour d’eux ; Vitrine garde le sien (le bord doré et son halo).
- `checks/access.js` vérifie qu’un champ pris, au-dessus d’une première colonne au ras d’un `.tbl-wrap`, garde son contour dans sa boîte.

Ce que chaque appli change en prenant la version :

- Bank et Studio : un champ pris a son bord doré, son cadre n’est plus coupé dans un tableau ; « Chercher un nom » de Studio le montre entier.
- Selecta et le site : rien ne change pour eux (Vitrine).

## 8.7.2 · 1er décembre 2026

Des retouches trouvées en revoyant la vitrine, sa colonne Vitrine enfin vivante et les pages de Selecta copiées du jour.

- La tête d’un panneau sous un bouton (`.pop-head`, la cloche de Selecta) garde son titre entier, sur une ligne : à côté de « Tout marquer comme lu », « Notifications » se coupait au milieu du mot (« Notificatio / ns »). L’action, longue, passe sur deux lignes égales au bout de la tête (« Tout marquer / comme lu »). La cloche de la vitrine porte le vrai texte de Selecta.
- Les lignes de la cloche (`.bell-item-body`, `.bell-item-read`) se mettent en page sous leur liste (`.bell-list`), et plus seulement dans une barre du haut (`.topbar-nav`) : hors d’une barre, une ligne était un lien souligné, ses trois parties collées sur une ligne.
- Le point « Marquer comme lue » (`.bell-item-read`) n’a plus la boîte grise du navigateur : ni fond, ni bord, comme un bouton de ds, son seul point doré.
- La ligne sous un grand chiffre (`a.big-fig-link`, « En novembre : 2 345€ reçus · 1 234€ dépensés ») est à 12px sous lui dans les deux thèmes : en Vitrine, qui ne laisse pas de place sous le chiffre, elle remontait sur lui.
- Le chiffre d’une case tient sur une ligne avec son unité, jamais coupé au milieu (« 57 / 900 abonnés » sur un téléphone). Trop long pour sa case, il rapetisse : `ds.fitFigures` vaut pour toutes les cases (`.tiles`), et plus seulement pour `.tiles.is-shrink`, qui ne change plus rien. La ligne qui compare passe toujours à la ligne.
- Sur un téléphone, deux cases par rangée : la dernière, seule sur la sienne, prend toute la rangée au lieu de laisser un trou à côté d’elle (une rangée en colonnes fixes, `.is-cols`, le dit avec `.tile.is-wide`).
- « Ce qui me prévient » en deux colonnes (`.notify.is-cols`) : sur un téléphone, le nom d’une sorte et son niveau passent sous ses interrupteurs, sur toute la ligne ; à côté des deux colonnes, il n’avait qu’un tiers de la ligne (« Sélection / terminée »). Les interrupteurs restent avant le nom, sous le nom de leur colonne.
- L’écran du premier chargement (`ds.boot`) laisse au-dessus de lui la place de la barre d’une appli par un jeton, `--boot-top` (72px), qui était écrit en dur.
- En Vitrine, un bouton posé sur le voile d’une photo (`.tile-acts`) a un fond blanc entier : à 80 % sur le voile sombre, il devenait gris, et « Supprimer » ne se lisait plus qu’à 3,9:1. La colonne Vitrine de la vitrine, qui marche enfin, le montrait.
- `docs/regles.md`, `docs/composants.md`, `docs/fonctions.md` et `src/tiles.css` disent le chiffre d’une case comme les deux thèmes le dessinent : à l’encre dans Atelier, en or dans Vitrine (Selecta et le site), comme les petites cartes du site.
- `checks/gestures.js` vérifie la tête du panneau (le titre sur une ligne à côté de « Tout marquer comme lu », à 375 et 1280px, dans les deux thèmes) et une ligne de cloche hors d’une barre ; `checks/kit.js`, un chiffre de case sur une ligne dans sa case et la troisième de trois cases sur toute la rangée d’un téléphone ; `checks/settings.js`, le nom d’une notification sous ses interrupteurs sur un téléphone.

Ce que chaque appli change en prenant la version :

- Selecta : sa cloche garde « Notifications » entier et son point « Marquer comme lue » n’a plus de boîte grise ; ses réglages mettent le nom d’une sorte sous ses deux interrupteurs sur un téléphone ; un bouton sur une photo de galerie a un fond blanc.
- Bank et Studio : un chiffre de case trop long rapetisse partout, au lieu de passer à la ligne ; trois cases sur un téléphone n’ont plus de trou.
- Le site : rien ne change pour lui.

## 8.7.1 · 1er décembre 2026

La cloche de Selecta sur un iPhone de 375px : avec cinq lignes sur deux lignes chacune, la cinquième finissait à moitié
cachée sous « Tout voir, 28 notifications → », le panneau s’arrêtant à 70 % de l’écran et à 560px (`--pop-h`).

- Le panneau sous un bouton de la barre (`.pop-panel`) descend jusqu’au bas de l’écran, moins `--pop-gap` (la marge de la page) et la place du bas d’un iPhone, sur un téléphone comme sur un ordinateur : les lignes qu’une liste coupée montre (`ds.cut`, cinq ou le réglage « Lignes par liste » de l’appli, jusqu’à vingt) s’y voient toutes entières tant que l’écran les tient. `ds.pop` lit, en l’ouvrant, où le panneau commence sur l’écran (`--pop-top`) ; sans lui, il s’arrête à 70 % de l’écran, comme avant. `--pop-h` n’existe plus.
- Ce qu’il liste, entre sa tête et son pied, prend la place qu’ils laissent et défile seul quand l’écran ne le tient pas ; il ne finit alors jamais au ras du pied entre deux lignes, ce qui se lit comme la fin de la liste : `ds.pop` l’arrête au milieu de la dernière ligne dont il atteint le milieu, et un fondu (`--pop-fade`) dit qu’il y en a d’autres dessous (`.has-more-below`), puis au-dessus une fois descendu (`.has-more-above`), à chaque fois qu’il s’ouvre, se remplit, défile ou change de taille. La liste de la cloche de Selecta (`.bell-list`) le prend sans rien changer.
- Des lignes `ul.rows` dans un panneau gardent sa marge de chaque côté et de la place au-dessus de la première.
- La vitrine : la cloche des gestes est sous une vraie barre du haut, ses cinq lignes sur deux lignes dans le panneau (elles en sortaient : un `ul` ne tient pas dans un `p`) ; « Vingt lignes » lui en donne vingt, qui défilent sous leur fondu. `checks/gestures.js` vérifie qu’un téléphone de 375 × 812 voit cinq lignes sur deux lignes entières, le panneau dans l’écran ; qu’à 375 × 667 vingt lignes défilent, le panneau jusqu’au bas de l’écran, la dernière coupée en son milieu sous un fondu, qui passe en haut au bout de la liste ; et qu’un ordinateur voit cinq lignes sur trois lignes entières, au-delà des 560px d’avant. `docs/regles.md` : « la fenêtre de la cloche » parmi les règles d’une liste coupée.

Ce que chaque appli change en prenant la version :

- Selecta : rien, sa cloche est celle de ds.
- Bank, Studio et le site : rien, ils n’ont pas de panneau sous un bouton.

## 8.7.0 · 1er décembre 2026

Une seule règle pour toutes les listes coupées des quatre applis (l’étude des listes : « Paiements refusés » montrait
9 lignes sans « Tout voir », « Par modèle » 6 ou 12, « Par post » 10, les « Derniers… » 3, 5 ou 10 selon la carte), et
son nombre, un réglage de chaque appli.

- `ds.cut(lignes, n)` : les lignes qu’une liste coupée montre. Toutes quand elles sont au plus `n + 1` : jamais une seule ligne cachée derrière « Tout voir » (onze arrivées en montraient dix et « Tout voir, 11 arrivées ») ; sinon les `n` premières. `n` vaut 5 par défaut ; `"wide"`, le double, pour une liste seule sur toute la largeur de sa carte dans un onglet (les derniers posts d’un réseau, les jours de stories, les envois de la newsletter) ; une page n’écrit plus son nombre. `ds.cut.rows(n)` dit ce nombre.
- `ds.lists.rows` : ce nombre est le réglage « Lignes par liste » de chaque appli (5 par défaut, entre 3 et 20), gardé sur son serveur avec ses autres réglages pour que le téléphone et l’ordinateur montrent les mêmes listes ; la page le donne à ds une fois en s’ouvrant, et `ds.cut`, `ds.rank` et `ds.notifications` le lisent à chaque appel.
- `ds.rank` coupe lui-même : avec `more` sans `count`, il reçoit toute la liste, en montre `ds.cut(rows, n)` (son option `n` : un nombre ou `"wide"`) et compte « Tout voir » sur toutes ses lignes ; une page n’a plus à tenir d’accord un `slice` et un `count`. Avec `count`, rien ne change : les pages de 8.6.0 marchent encore.
- `ds.notifications` passe par `ds.cut` : six envoyées se montrent toutes, sans lien (elle en montrait cinq et « Tout voir, 6 envoyées ») ; « Dernières envoyées » suit le réglage de l’appli.
- Le pied d’un panneau sous un bouton (`.pop-foot`, la cloche de Selecta) prend la flèche de la planche, comme un `.go-link` : « Tout voir, 37 notifications → », seulement quand le panneau n’en montre qu’une partie.
- `docs/regles.md` : « Une liste coupée », la règle des quatre applis (ce qui se coupe, cinq lignes par défaut et réglables, le double pour une liste seule sur sa carte, jamais une ligne cachée seule, le même nombre sur téléphone et ordinateur, « Tout voir, 9 paiements refusés → » seulement sous une liste coupée, « Voir le détail → » pour un onglet, ce qui ne se coupe jamais), et « Affichage » parmi les réglages de l’appli. `docs/composants.md` : le réglage écrit par un serveur, et le lien d’une liste coupée écrit par un serveur (`a.go-link` vers la page de la liste entière, le serveur coupant comme `ds.cut`). `docs/fonctions.md` : `ds.cut`, `ds.lists.rows` et l’option `n` de `ds.rank`.
- La vitrine coupe avec `ds.cut` : « Par modèle » donne ses huit modèles à `ds.rank`, qui en montre cinq et « Tout voir, 8 modèles », « Par post » cinq de ses 48 posts ; la page de réglages a une carte « Affichage » et son « Lignes par liste », que « Dernières envoyées » suit ; la cloche des gestes montre cinq lignes et « Tout voir, 14 notifications → ». `checks/showcase.js` attend la carte « Affichage » dans l’ordre des réglages ; `checks/kit.js` vérifie `ds.cut` (6 lignes en montrent 6, 7 en montrent 5, 11 en `"wide"` en montrent 11), `ds.lists.rows`, la coupe de `ds.rank` et six notifications envoyées.

Ce que chaque appli change en prenant la version :

- Studio : chaque liste coupée montre `ds.cut` (cinq, partout : les colonnes de l’ensemble, les quatre de « Derniers membres », « Paiements refusés » compris, « Ventes », « Ce qui rapporte », « Ce qui a marché », les stories), le double seulement pour les derniers posts d’un onglet, les jours de stories et les envois de la newsletter, qui gagnent « Tout voir, 24 envois » ; les liens vers un onglet disent « Voir le détail → ». Le réglage « Lignes par liste » dans une carte « Affichage » de ses réglages, donné à ds par l’accueil et les réglages.
- Bank : ses listes sont entières par nature ; « Dernières envoyées » suit `ds.cut`, et son réglage « Lignes par liste » dans une carte « Affichage ».
- Selecta : le serveur coupe comme `ds.cut`, avec son réglage « Lignes par liste » : les sélections terminées du tableau de bord, l’activité d’une galerie et la cloche montrent cinq lignes, puis « Tout voir, 14 notifications → » (un `a.go-link`) seulement quand il y en a plus.
- Le site : rien ne change pour lui.

## 8.6.0 · 30 novembre 2026

Une seule présentation pour les pages de réglages des trois applis (« Il faut une cohérence sur toutes les présentations
de settings »), seul le thème changeant ; et ce que les cases des applis demandaient après l'étude des cases.

Les réglages :

- Chaque carte de réglages prend toute sa largeur, la liste des notifications aussi (`.notify`, à une colonne comme à deux) : elle s'arrêtait à la largeur de lecture (720px), à côté de cartes pleines dans Bank et Studio.
- Un interrupteur est toujours avant son nom. Dans la variante à deux colonnes (`.notify.is-cols`, « Téléphone » et « Mail »), les deux interrupteurs ouvrent la ligne, avant le nom de la sorte, le nom de leur colonne au-dessus d'eux, sous le titre ; ils étaient au bout de la ligne, loin du nom sur une carte large. `ds.notifications` les écrit avant le nom ; le balisage écrit par un serveur se place de même, le nom posé dans la dernière colonne quel que soit son rang. La ligne d'une sorte et ses chiffres restent sous le nom sur un ordinateur, et passent sous les interrupteurs, sur toute la ligne, sur un téléphone. Sur un téléphone, une colonne a 5,5 em : « Téléphone » débordait de ses 4,5 em.
- Un réglage écrit par le serveur, sans script, est la même ligne que celle de `ds.fields` : un `.field` dans un `.group`, son étiquette (`label.lab`), son aide et sa ligne « Par défaut … » (`.help`, `.def`) à gauche, sa case à droite (`.inp`). Un chiffre s'écrit comme `ds.fields` l'écrit (`<input type="number">` et son `.unit`). Un texte (une adresse), un choix (`select`) ou un curseur (`input type=range`) prend une colonne de 18em au bout de la ligne, et passe sous son étiquette, sur toute la ligne, sur un téléphone ; un long texte (`textarea`) passe sous son étiquette à toutes les largeurs. Un refus s'écrit sous l'aide (`.field-note.is-bad`), la case en rouge. `docs/composants.md` donne le balisage exact de chacun, et celui des notifications à deux colonnes.
- La case d'un chiffre garde 10px de chaque côté dans les deux thèmes : en Vitrine, la marge d'un champ du site (20px) coupait « 1000 » en « 100 ».
- Sur un téléphone, les trois boutons d'une synchro (« Réglages », « Journal », « Lancer ») passent à la ligne quand ils ne tiennent pas : en Vitrine, ils dépassaient d'un téléphone de 360px.
- La vitrine des réglages se montre dans les deux thèmes (`settings.html`, `settings.html?theme=vitrine`) et montre ce qu'écrit un serveur à côté de ce que dessine ds : les galeries de Selecta (un long texte, un chiffre, une adresse, un choix, un curseur, un refus) et ses notifications à deux colonnes, puis la fin d'une séance et l'adresse des mails. Le champ « Relancer au bout de », son étiquette au-dessus de la case, n'y est plus.
- `checks/settings.js` construit les mêmes réglages avec `ds.fields` et `ds.notifications` et les écrit comme un serveur (`checks/settings.html`), puis compare leur géométrie à 375 et 1280px, dans les deux thèmes : chaque étiquette, aide, case, unité, interrupteur, nom et ligne à la même place, au pixel. Il vérifie aussi qu'un texte, un choix, un long texte et un refus gardent les colonnes, que chaque interrupteur est avant son nom sous le nom de sa colonne, et que la liste prend toute sa carte. `checks/showcase.js` vérifie la page de réglages dans les deux thèmes.

Les cases (l'étude des cases, ses six règles dans `docs/regles.md`, « Une case ») :

- Le chiffre reste à l'encre : le ton d'une case (`.tile.is-good`, `.is-bad`, `.is-mid`, et le `tone` de `ds.minitiles`) colore sa ligne qui compare (`.tile-delta`), quand elle n'a pas de ton à elle, et plus jamais son chiffre. `ds.minitiles` prend `delta`, la ligne qui compare sous le chiffre. En Vitrine, le chiffre d'une petite carte reste en or, avec un ton ou sans.
- `.stat-unit` : l'unité d'un chiffre en ligne (`.stats`), petite et discrète après lui, comme celle d'une case : `<span class="stat-value">6<span class="stat-unit">photos</span></span>`, « 34 sur 40 ».
- En Vitrine, une petite case (`.tiles.is-compact .tile`) n'est plus dessinée à l'envers (`column-reverse`) : le chiffre, puis le titre, puis la petite ligne du bas (`.tile-note`), qui passait au-dessus du chiffre.
- `.tile.is-link` dessine sa flèche après son titre, celle de la planche comme un `.go-link`, dans la couleur du titre et sans jamais partir seule à la ligne : les applis n'écrivent plus « → » dans leurs mots.
- Dans une petite case, la ligne qui compare passe à la ligne : elle prenait la ligne unique du chiffre, et « +142,80€ par rapport à la marge » finissait en « … » sur un téléphone.
- `.tile.is-wide` : sur un téléphone, dans `.tiles.is-cols`, une case seule sur sa rangée la prend en entier.
- Dans `.tiles.is-cols`, les chiffres d'une rangée restent alignés quand un titre passe sur deux lignes, et les petites lignes du bas aussi : chaque case partage les trois lignes de sa rangée (une sous-grille), tant que ses cases ne tiennent qu'un titre, un chiffre (et sa ligne qui compare) et une petite ligne ; une rangée de cases qui tiennent une courbe ou une liste ne change pas.
- `ds.fitFigures` (`.tiles.is-shrink`) mesure un chiffre à une fraction de pixel près, sans la ligne qui compare : un chiffre trop long de 0,2px finissait en « … ».
- `ds.minitiles` : sans `tone`, la ligne qui compare prend le ton de son signe (« +24 par rapport à un post habituel » en vert, « −3 » en rouge). Un titre long passe à la ligne dans une case étroite (`.tiles.is-fit`) : « Dernier post » restait sur une ligne et sortait de sa case.
- `ds.every` espace une durée : « toutes les 2 h », « every 2 h » (« toutes les 2h » avant). `ds.delta` et `ds.delta.text` écrivent un écart nul « 0 », sans ton (« ±0 » avant).
- `docs/regles.md` : « Une case », ses six règles et l'ordre d'une case ; une ligne « une seule présentation » dans les règles d'une page de réglages.
- La vitrine suit les règles : Entrées et Sorties à l'encre, « +12 en 7 jours » (« en 7j »), « +3,2 % en 30 jours », « 2 jours », « toutes les 24 h » et « dans 1 h » dans les lignes de synchro écrites à la main, le lien sous « Tous les comptes » sans couleur (« En novembre : 2 345€ reçus · 1 234€ dépensés », et dans le commentaire de `tiles.css`), « Vues » et « Likes » d'un post habituel à la place de « Médiane », le zéro « 0 » ; la carte des règles dit quinze rôles, une espace avant l'unité, l'ordre d'une case et la présentation des réglages. Les cases de la vitrine montrent l'ordre d'une case, la flèche, l'unité d'un chiffre en ligne et `.is-wide`. `checks/kit.js` et `checks/bank.js` vérifient les cases dans les deux thèmes.

Les listes et les verdicts, demandés par Studio :

- `ds.verdict` dit un mot et jamais un rapport : « fort » en vert, « moyen » en jaune, « faible » en rouge, aux mêmes seuils (1,2 et 0,8), tous trois aussi larges ; sous le pointeur, « par rapport à un post habituel » (« par rapport à la médiane » avant). Il écrivait « ×1,4 », et son mot dessous dans la grande forme (`words`), qui n'a plus que son mot, plus grand. Un classement (`ds.rank`, « Ce qui a marché ») qui montre des verdicts montre donc leurs mots.
- `ds.seeAll(holder, {count, shown, words, text, onOpen})` : le lien au pied d'une liste coupée, « Tout voir, 48 arrivées → » (`button.go-link`, la flèche de la planche), seulement quand la liste a plus de lignes qu'elle n'en montre ; `ds.rank` le prend avec `more: {count, words, onOpen}`.
- `ds.listSheet({parent, onClose})` : la fiche d'une liste entière (`.sheet.is-list`), faite une fois ; `show({sub, title, list}, depuis)` la remplit (sa petite ligne « Abonnés · Patreon Alexis · 30 jours », son titre, les mêmes lignes que la carte) et l'ouvre, `fill` la redessine ouverte en gardant son défilement ; fermée, le focus revient au lien.
- `ds.notifications` montre les cinq dernières envoyées (`last` : un autre nombre), puis « Tout voir, 20 envoyées → », qui les ouvre toutes dans une fiche ; le bouton de test reste en dernier.
- `.go-links` : des liens au pied d'un bloc, l'un sous l'autre (« Tout voir, 70 posts → », puis « Voir le détail → »).
- `--search-min` (14em) : un champ de recherche (`.search-field`) est au moins aussi large que son texte d'aide (« Chercher un nom »), jamais plus que sa place.
- La vitrine montre les verdicts en mots (ceux qu'elle écrivait à la main aussi), « Tout voir, 6 modèles → » sous un classement de « Ce qui a marché » et sa fiche, deux liens l'un sous l'autre, et sept notifications envoyées dans les réglages, dont cinq montrées. `checks/kit.js` vérifie la liste coupée, sa fiche et le focus rendu, les notifications, le champ de recherche et `.go-links` ; `checks/studio.js` les verdicts en mots, aussi larges l'un que l'autre.

Ce que chaque appli change ou peut retirer en prenant la version :

- Les cases colorées (`.tile.is-good`, `.is-bad`, `.is-mid`) : aucune appli n'en écrit plus. Bank avait les dernières, retirées aujourd'hui : Entrées et Sorties (`#opsum`, « Kept « Entrées » and « Sorties » in ink »), « Reste à payer » et « À payer » du compte facture (`cls: "is-bad"`/`"is-good"`, « Added a « Fin du mois estimée » box… »), « Pas vu » (`is-mid`, « Moved the yellow of « Pas vu »… »). Leurs tons passent tous par `tone` de `ds.tile`, sur la ligne qui compare : dans Bank, « Fin du mois estimée », « Gain » ou « Perte », « Valeur », « Pas vu » ; dans Studio, « Paiements refusés », le net d'un mois, « Arrivées », les « Vues » et « Likes » d'une personne, « Dernier post » ; Selecta n'en a pas. `ds.minitiles` ne reçoit de `tone` dans aucune appli.
- Bank : « Placements → » perd sa flèche écrite (`static/index.html`, la case de « Placements », et `tests/test_browser_app.py` qui attend « Placements → ») : ds la dessine ; Entrées et Sorties, qui s'ouvrent aussi (`.tile.is-link`), la prennent. `.tile.is-wide` remplace ses deux règles `grid-column: 1 / -1` sur un téléphone (`.bills-tiles .tile:nth-child(3)`, avec `cls: "is-wide"` sur la troisième case du compte facture, et `dl#opsum .tile:first-child`, avec `is-wide` sur « Opérations ») ; `.bills-tiles .tile-delta { white-space: normal; }` peut partir. Sa carte Notifications prend toute sa largeur sans rien changer, et ne montre que ses cinq dernières envoyées, puis « Tout voir ». Son champ de recherche garde au moins 14em (`--search-min`). Un écart nul de son solde (`ds.delta.html`) s'écrit « 0€ ».
- Studio : ses verdicts disent « fort », « moyen » ou « faible » sans rien changer (les classements de « Ce qui a marché » et des stories, les lignes de posts en `words: true`) ; un test qui lit « ×1,4 » lit le mot, et son `VERDICT_WORDS` (le mot d'une vignette de story) reste. `x[0] ? ds.delta(x[0]) : "0"` peut redevenir `ds.delta(x[0])`, ds écrivant « 0 ». Ses listes coupées passent à ds : `cutList`, `moreLink`, `seeEvery`, `allSheetOf`, `fillAll` et `allList` deviennent `ds.rank(…, {more: {count, words, onOpen}})` et une `ds.listSheet()` (`show({sub, title, list}, bouton)`, `fill` quand les données reviennent) ; ses fiches de tous les posts et de toutes les stories, qui ont des cases en tête, peuvent les mettre en tête de `list`. Sa règle `.card > .go-link { display: flex; width: fit-content; margin-top: var(--s-6); }` part : ses liens de pied de carte vont dans un `<div class="go-links">`. `table.ppl thead .search-field { width: 0; min-width: 100%; }` devient `min-width: max(100%, var(--search-min))`, pour que « Chercher un nom » reste entier, la colonne des noms s'élargissant à lui. Ses mini-cases (`ds.minitiles`) peuvent prendre `delta` (« +24 par rapport à un post habituel ») ; leurs titres longs passent à la ligne. Ses rythmes écrits par `ds.every` (la page de réglages, l'index) disent « toutes les 2 h » ; un test qui lit « 2h » lit « 2 h ». Sa carte Notifications prend toute sa largeur et ne montre que ses cinq dernières envoyées, puis « Tout voir » ; ses cases en colonnes (une fiche de posts) gardent leurs chiffres alignés quand un titre passe sur deux lignes, sans rien changer.
- Selecta : ses réglages s'écrivent en lignes `.field` dans des `.group`, dans un `<div class="settings">` (le balisage de `docs/composants.md`) : « Photos incluses » (`photos`), « Relancer au bout de » (`jours`), « Après » et « Au plus tard après » (`min sans rien faire`, `min`), « Stockage au-delà de » (`Go`) en chiffres ; « Extension des RAW », « E-mail de contact », « Téléphone de contact » et « Adresse des mails » en textes ; « Affichage par défaut » en choix, « Taille des photos par défaut » en curseur, « Mot d'accueil » en long texte ; une erreur de `fragments/forms :: error` sous l'aide. `.field-with-unit` reste pour un formulaire qui n'est pas une page de réglages. Ses notifications écrivent les deux `.notify-cell` avant le `.notify-name` de chaque sorte. Ses règles `.settings-row`, `.settings-control`, `.settings-indent` et `.settings-zoom` (`static/css/app.css`) peuvent partir avec les lignes, et `.dashboard-metrics .tile-note { order: -1; }`, que ds fait. Le tableau de bord retire `<span aria-hidden="true">&nbsp;→</span>` de « Clients » et « Galeries » (ds dessine la flèche). La galerie d'un client écrit « sur 40 » et « photos » en `.stat-unit` (« 34 sur 40 », « 6 photos », que `#selection-remaining` écrit en un chiffre et son unité).
- Le site : rien ne change pour lui.

## 8.5.1 · 30 novembre 2026

Des retouches trouvées en prenant les pièces des réglages de 8.5.0 dans les applis.

- `ds.ago`, `ds.soon` et `ds.since` arrondissent à la minute avant de couper en heures : ils écrivaient « il y a 1h00 » dans la demi-minute après chaque heure, « il y a 1h60 » dans celle d'avant la suivante, et `ds.soon` « dans 60 min ». Un temps d'une heure ou plus s'écrit comme une durée du journal : « il y a 1 h », « il y a 1 h 30 min », « il y a 2 h 5 min » (« 1 h 30 min ago » en anglais), jamais « 1h00 » ni « 1h30 ». À 59 min 31 s, `ds.ago` dit « il y a 1 h » et `ds.soon` l'heure elle-même ; à 119 min 45 s, « il y a 2 h ». Les heures du jour ne changent pas : « à 6h05 », « aujourd'hui à 18h00 ». `docs/regles.md` le dit : l'heure du jour collée, une durée espacée.
- `ds.fields` : la ligne sous un champ (`.field .def`) passe à la ligne quand elle ne tient pas. Elle restait sur une seule ligne, et les longues lignes de 8.5.0 (« Par défaut 3 vérifications ratées d'affilée, entre 1 et 12 vérifications ratées d'affilée. ») sortaient de leur carte sur un téléphone, et du panneau des réglages d'une synchro à 360px. Quand elle tient après l'aide, elle reste sur sa ligne, sinon elle en commence une.
- `ds.fields` : une longue unité prend la place qu'il lui faut, sur une ligne sur un ordinateur et sur deux au plus sur un téléphone (« vérifications / ratées d'affilée », « min sans / rien faire ») ; elle avait 5,6 em et en prenait trois. Les champs d'un groupe partagent leurs colonnes (une sous-grille) : leurs cases restent l'une sous l'autre et leurs unités courtes l'une sous l'autre après elles, la colonne des unités élargie pour tout le groupe. Un groupe sans longue unité ne bouge pas.
- `ds.notifications` à deux colonnes (`.notify.is-cols`) : sur un téléphone, la ligne d'une sorte (`.notify-text`) passe sous ses interrupteurs, sur toute la largeur, au lieu de se serrer dans la colonne du nom ; le balisage écrit par le serveur aussi. Sur un ordinateur, elle reste sous le nom.
- La vitrine des réglages montre une longue unité à côté d'une courte dans les réglages de l'appli (« Refermer une fiche après [30] min sans rien faire ») et dans ceux d'une synchro (« Mise en pause après [5] passages ratés d'affilée »), et le seuil de Studio sous « Synchro en panne » (« vérifications ratées d'affilée », sa longue ligne d'aide). `checks/behaviours.js` et `kit.js` vérifient les bords des heures (59 min 31 s, 60 min, 60 min 29 s, 89 min 59 s, 119 min 45 s…) ; `checks/showcase.js` vérifie, à 360, 375 et 1280px, que la ligne sous un champ reste dans son champ, que les cases et les unités d'un groupe sont en colonne, qu'une longue unité tient sur une ou deux lignes, et la ligne d'une notification, dessinée et écrite par un serveur.

Ce que chaque appli peut retirer en prenant la version :

- Studio : sa règle `@media (max-width: 768px) { .field .def { white-space: normal; } }` (le `<style>` de `settings.html`, et le test qui l'attend) ; son test qui lit « il y a 1h30 » sous « Dernières envoyées » lit maintenant « il y a 1 h 30 min ». Ses `ago` et `soon`, qui disent l'heure elle-même au-delà d'une heure, peuvent rester : ce n'est plus un détour autour de « 1h00 », seulement son choix.
- Selecta : sa règle `.notify.is-cols .notify-text { grid-column: 1 / -1; }` sous 768px (`static/css/app.css`), que ds fait maintenant, et la copie de la vitrine (`gallery-settings.html`) la perd à sa prochaine prise.
- Bank : rien à retirer ; ses dates d'il y a plus d'une heure s'écrivent « il y a 2 h 5 min ».
- Le site : rien ne change pour lui.

## 8.5.0 · 30 novembre 2026

Les pièces communes des pages de réglages, d'après l'étude des réglages de Bank, Studio et Selecta.

- `docs/regles.md` : les règles d'une page de réglages, les mêmes dans les trois applis. Le même ordre (Synchros, les réglages de l'appli, Notifications, Connexions, Compte), un réglage près de ce qu'il règle, les mêmes noms, une unité après chaque chiffre, les dates en mots, des liens qui disent où ils mènent, le rouge pour ce qui ne revient pas, aucune clé à l'écran, le même ton.
- `ds.fields` : la ligne sous un champ écrit les milliers avec une espace et l'unité après le défaut et après les bornes, « Par défaut 1 000 fiches, entre 100 et 100 000 fiches. », « entre 1 et 60 min » ; une borne seule dit « au moins 5 min » ou « au plus 60 min ». Elle écrivait « Par défaut 1000 fiches, entre 100 et 100000 ». Toutes les applis l'ont en prenant la version.
- `ds.fields` prend `onSave(key, valeur)` : chaque champ s'enregistre quand on le quitte, changé et dans ses bornes, comme un interrupteur (« Enregistré. » dans une bulle, ou le chiffre qui revient et une bulle rouge) ; `prefix`, le début des `id` de ses champs, pour deux listes sur une page ; et `saved()`, qui fait de ce qui est tapé la valeur des champs une fois enregistré.
- Les réglages d'une synchro : une synchro de `ds.jobs` qui porte `settings` (ses champs), `advanced` (les réglages techniques) et `save(edited)` a un bouton « Réglages » avant « Journal ». Il ouvre sous elle, dans la même boîte que le journal, ses champs, « Avancé » replié et son « Enregistrer », avec ce qui est tapé dit à côté. Redessinée (toutes les 30 s, à chaque passage), elle garde ce qui est tapé ; enregistrée, « Enregistré. » ; refusée, les mots du serveur en rouge. Une synchro sans eux ne change pas. Sur un téléphone, ses trois boutons passent sous « En marche ».
- `ds.jobs` garde le focus où il était quand il redessine ses synchros : « Journal » ouvert au clavier le perdait, le bouton étant remplacé.
- `ds.notifications(holder, {phone, kinds, sent, columns}, {onToggle, onSave, onTest})` : la liste d'une carte « Notifications ». D'abord le téléphone (Pushover relié, ou ce qui manque et où le mettre, jamais une clé), puis une ligne par sorte de notification avec son interrupteur contre son nom, son niveau en mot (urgent en rouge, normal en or, discret en gris) et au besoin un seuil ou un délai dessous, enregistré quand on le quitte ; puis « Dernières envoyées » (quand en mots, ce qu'elle disait, son niveau) et « Envoyer une notification de test ». Avec `columns`, une colonne d'interrupteurs par moyen, « Téléphone » et « Mail », une ligne par sorte. Elle tient à 375px : la ligne des envoyées sur deux lignes, le bouton de test sur toute la largeur.
- `.field-with-unit` et `.field-unit` : l'unité après la case sans script, pour une page faite sur le serveur (« [30] min », « [7] jours », « [ ] Go »), de l'allure de celle de `ds.fields`.
- `ds.when(t, "long")`, `ds.ago(t, "long")`, `ds.soon(t, "long")` : le mois en entier, et l'année quand ce n'est pas celle-ci, « le 30 novembre à 6h05 », « le 3 janvier 2027 à 6h05 ». `docs/fonctions.md` liste toutes les dates et les durées en mots de ds (`ds.date(t, "relative")` pour « expire dans 8 jours », `ds.duration`, `ds.every`, `ds.since`).
- `ds.conn` : une action dit où elle mène. `site` écrit « Render · variables ↗ » vers un autre site, un lien de l'appli « Renouveler l'accès → » ; `{text, run}` est un bouton doré qui attend sa promesse (« Demander le code ») ; une liste d'actions se range côte à côte, sous les détails sur un téléphone. `ds.conn.html` écrit les mêmes.
- Le bouton qui finit une ligne `.outrow` (« Se déconnecter ») reste à droite quand la ligne passe à la ligne : Bank et Studio l'écrivaient à la main.
- L'interrupteur a ses jetons (`--switch-off`, `--switch-on`, `--switch-knob`, `--switch-knob-r`). En Vitrine, il est gris éteint et or allumé, son bouton blanc et carré : ses deux états étaient deux ors qu'on ne distinguait pas. En Atelier, rien ne change.
- `.tag.is-faint` : une étiquette grise, pour ce qui compte moins.
- La vitrine des réglages montre l'ordre commun en entier, avec des données inventées : les synchros et leurs réglages, les réglages de l'appli, Notifications, Connexions avec leurs liens, puis Compte et « Se déconnecter » en rouge, en dernier. La vitrine des composants montre la variante à deux colonnes dans les deux thèmes, et l'unité sans script dans le formulaire.
- `checks/kit.js`, `behaviours.js`, `access.js` et `showcase.js` vérifient les nouvelles pièces, au clavier aussi, et la page de réglages à 375px, ses réglages ouverts.

Ce que prend chaque appli :

- Bank : ses synchros en tête ; le rythme de lecture des banques dans `settings` et `save` de sa synchro ; une carte Notifications avec `ds.notifications` (la grosse dépense, la marge du compte facture et le rappel d'un abonnement en `fields`) ; ses connexions avec `ds.conns` et ses liens (« Render · variables ↗ », « Notion · page Bank ↗ », « Renouveler l'accès → », « Demander le code » en `{text, run}`) ; « expire dans 8 jours » avec `ds.date(fin, "relative")`.
- Studio : chaque groupe de « Fréquences et réglages » dans sa synchro (`settings`, les plafonds techniques dans `advanced`, `save`), et la carte disparaît ; une carte Notifications avec `ds.notifications` (les vérifications ratées et l'alerte mémoire en `fields`) ; les dates de ses connexions avec `ds.when(t, "long")` ; sa règle `.outrow .btn { margin-left: auto; }` peut partir.
- Selecta : « min », « jours » et « Go » après la case avec `.field-with-unit` ; Notifications en deux colonnes avec `ds.notifications` et `columns` (ou le même balisage écrit par le serveur), dans un `<div class="settings">` ; ses Connexions en lignes `.conn` ; « Se déconnecter » en `.btn.is-danger` au bout d'une `.outrow`.
- Le site : rien ne change pour lui.

## 8.4.0 · 30 novembre 2026

- `docs/journaux.md` : les règles des journaux, les mêmes pour toutes les applis. Chaque ligne dit où elle se passe (la synchro, le compte, la ligne des réglages, avec les noms de la page), puis ce qui s'est passé en une phrase qui se lit seule, chaque chiffre avec son mot, la durée à la fin. Quatre niveaux (Info, Attention, Erreur, Détail), en mots et sans symbole écrit à la main ; un passage s'ouvre sur ce qui l'a lancé et se ferme sur son résultat ; rien de privé, jamais.
- Le journal de `ds.jobs` lit des lignes en morceaux (`t`, `level`, `text`, `where`, `took`, `run`, `pass`, `by`). Chaque passage est un bloc qui se replie, le plus récent en haut : sa tête dit l'heure, ce qui l'a lancé (l'horloge, la main, un webhook, le démarrage), sa durée, son résultat, ses erreurs et ses attentions. Le dernier, celui en cours et ceux qui ont un souci sont ouverts.
- Chaque ligne a ses colonnes : l'heure, le niveau en mot, le compte et la ligne des réglages, le message, la durée (« 1,4 s », « 23 s », « 1 min 2 s »). Sur un téléphone, l'heure, le niveau et la durée sur une ligne, le reste dessous.
- « Tout », « Soucis », « Détail » choisissent les lignes montrées : le détail (les nouveaux essais, les étapes fines) est caché sauf si on le demande, et le choix reste sur l'appareil.
- Une ligne écrite à l'ancienne (`{t, level, text}`) se lit encore, le temps que les applis passent aux morceaux : ses ✖ et ⚠ donnent son niveau, une ligne « ===== » ouvre un passage.

## 8.3.1 · 30 novembre 2026

- `ds.chart.lines` : la dernière valeur de chaque courbe reste à côté du graphique, près de sa courbe. Les plus grandes passent d'abord, chacune à la hauteur de sa courbe ou à une étiquette d'écart au plus ; celle qui ne trouve pas de place est laissée à la légende, qui donne toutes les valeurs. Avec les onze comptes de Bank sur un téléphone, la plupart serrés sous 10k€, elles descendaient sous les mois jusque sur la légende.
- Les paliers de l'échelle (« 30k€ ») sont posés sur le fond de la carte : une courbe qui passe dessous ne les barre plus.
- `checks/studio.js` se relance : un nom en double l'arrêtait depuis 8.2.0. Il vérifie aussi onze courbes serrées.

## 8.3.0 · 30 novembre 2026

- Vitrine : le petit texte pèse 400 au lieu de 500, comme le texte et non plus comme le texte fort. Les dates sous un choix de séance, l'aide sous une case, l'adresse d'un lieu et les temps de trajet se lisent comme des précisions : ils pesaient autant que les noms qu'ils précisent.
- La phrase d'une case à cocher (`.check`) prend le texte, et non plus le texte fort : une phrase entière ne ressort pas plus que le nom d'une séance ou l'étiquette d'un champ. Un lien dans la phrase garde son or et son trait.
- `docs/regles.md` dit ce qui va en texte fort : ce qui nomme une chose, jamais une phrase entière ni une précision.

## 8.2.0 · 29 novembre 2026

- `ds.chart.lines` : plusieurs courbes sur les mêmes jours (les soldes de Bank, compte par compte ou par usage). L'échelle suit les montants au lieu de partir de 0, ses paliers ronds écrits à gauche, les mois dessous ; la dernière valeur de chaque courbe à droite, à sa couleur, sans qu'elles se chevauchent ; le pointeur ou le doigt montre le jour et chaque valeur. Une légende en dessous allume ou éteint chaque courbe (`keys`, `onToggle`) : éteinte, elle est grise et son chiffre barré. Une courbe peut avoir son fond (`area`). La vitrine la montre avec trois comptes ; `checks/studio.js` la vérifie.
- Vitrine : le solde d'un mois autour d'aujourd'hui (« aujourd'hui » et ce qui vient) prend deux semaines avant et deux après ; le dernier jour d'un mois, il n'avait plus rien devant lui.

## 8.1.0 · 29 novembre 2026

- `ds.chart.bars` prend `top` : la valeur que son échelle doit atteindre. Deux graphiques côte à côte qui reçoivent le même `top` (le plus haut des deux) ont la même échelle, et leurs barres se comparent d'un coup d'œil : les revenus des deux comptes Patreon de Studio s'arrêtaient l'un à 8k€, l'autre à 6k€. La vitrine montre deux comptes sur la même échelle ; `checks/studio.js` le vérifie.

## 8.0.1 · 29 novembre 2026

- L'interrupteur d'une ligne de synchro (`parts` de `ds.jobs`) passe en tête de la ligne, contre son nom : au bout d'une ligne large, on ne voyait plus à quelle ligne il appartenait. Il s'aligne sur l'interrupteur « En marche » de la synchro.
- Le chiffre d'un bouton (`.pop-count`, la cloche) reste sur son bouton sur un téléphone : il partait dans le coin de la page.
- Une ligne-carte qui commence par une petite photo (`ul.rows.is-cards` avec `.row-thumb`) laisse de la place entre la photo et son nom, qui la touchait.
- Sur un téléphone, la croix qui retire une vignette (`.thumb-x`) prend le rond de son thème : clair en Vitrine, sombre avec l'anneau doré de l'ordinateur en Atelier (`--thumb-x-bg`, `--thumb-x-ring`). En Atelier, elle avait le rond clair de Selecta.
- Une légende juste sous une barre (`ds.meter` puis `ds.legend`) a la place qu'elle a sous un graphique partagé.
- Une ligne et le chiffre qui va avec, côte à côte (`.sum-row`), viennent de Bank : le compte unique d'une banque et sa fin de mois estimée, à droite avec sa flèche ; `.sum-link` seul se range à droite. La vitrine montre les deux cas de Bank (la ligne sous un compte, `.sum-note`, et le chiffre à droite) au lieu d'un « à envoyer » seul à gauche.
- Vitrine : le rôle « price », parti en 6.0.0, n'est plus dans la liste des rôles ; les cartes qui empilent plusieurs pièces les espacent ; le champ e-mail est dans son groupe ; les chiffres d'un mois à l'autre s'écrivent (« undefined » avant) et les moyennes ont la virgule.

## 8.0.0 · 29 novembre 2026

- Chaque ligne d'une synchro (`parts` de `ds.jobs`) peut avoir son interrupteur, au bout de la ligne (`on` et `toggle(on)`) : arrêtée, la ligne est grise (`li.is-off`) et son point se dit « en pause ». La rangée d'interrupteurs à part (`subs`, `.subs`) disparaît : elle n'était pas alignée sur le reste et faisait une deuxième façon de dire la même chose. Studio la remplace par une ligne par réseau.
- Le titre d'une synchro est son nom seul ; son rythme ouvre la ligne dessous (« Toutes les 5 min · dernier passage il y a 3 min »). La vitrine montre ainsi chaque synchro, avec ses lignes, une en échec et une en pause.
- `ds.switch` prend `text: false` : un interrupteur sans mots à côté, son nom seulement entendu, pour le bout d'une ligne qui le dit déjà.

## 7.9.0 · 29 novembre 2026

- Une synchro de `ds.jobs` peut montrer ce qu'elle fait, ligne par ligne (`parts`) : chaque ligne a son point, son nom et son rythme, puis quand elle est passée et quand elle repasse (`ul.job-parts`, `.job-part-name`, `.job-part-every`, `.job-part-when`). Une ligne en échec a son point et ses mots en rouge. Sur un téléphone, ses mots passent sous son nom. Pour la synchro Patreon de Studio, qui lit les posts, les membres, les revenus et les chiffres des posts, chacun à son rythme. La vitrine les montre dans les synchros et dans la page de réglages.

## 7.8.1 · 28 novembre 2026

- Les cases à choisir (`.choices`) sont une seule barre coupée en cases, comme dans la maquette retenue : la case choisie est toute dorée, ses mots de la couleur d'un bouton doré, et il n'y a plus de rond à cocher (le bouton radio reste là, caché, pour le clavier et les lecteurs d'écran). Un trait fin sépare les cases ; sur un téléphone, elles sont l'une sous l'autre. Le clavier montre son anneau dans la case, une case oubliée met la barre en rouge. `checks/site.js` vérifie qu'aucun rond ne se voit et que la case choisie a l'or d'un bouton.

## 7.8.0 · 28 novembre 2026

- Un choix parmi quelques-uns se fait dans des cases côte à côte (`.choices`, `.choice`, `.choice-title`, `.choice-text`) : chacune a son bouton radio, son nom et une ligne dessous, la choisie prend le bord doré et le fond doré clair, celle où est le clavier le halo d'un champ. Sur un téléphone, elles sont l'une sous l'autre ; dans un formulaire large (`.card.is-form.is-wide`), elles prennent toute la largeur, comme un long texte. Pour la session d'un workshop, qu'une liste déroulante laissait seule à gauche. La vitrine les montre dans les deux formulaires.
- `ds.validate` prend les boutons radio d'un `.choices` pour un seul champ : une ligne rouge sous les cases, dans les mots du `data-error` du `.choices`, tue dès qu'on en choisit une. Un bouton radio oublié dit « Choisis une option. » plutôt que de demander de cocher une case. `checks/site.js` le vérifie.

## 7.7.4 · 28 novembre 2026

- Le bouton d'un formulaire large (`.card.is-form.is-wide`) garde sa taille, centré, au lieu de prendre au moins la moitié de la largeur : « Send my application » des workshops était trop imposant. Sur un téléphone, il prend toujours toute la largeur.

## 7.7.3 · 28 novembre 2026

- Dans une liste de réglages (`ds.fields`), une case sans unité garde la place d'une unité : toutes les cases sont dans une même colonne, qu'elles aient une unité, longue (« écritures ») ou courte (« % »), ou aucune. La case « Vérifications ratées » de Studio était plus à droite que les autres. `checks/kit.js` le vérifie.

## 7.7.2 · 28 novembre 2026

- L'action d'une bulle (`ds.toast`, « Saisir le code », « Voir », « Annuler ») a toujours le même aspect : son mot doré dans un fin cadre doré. C'était un mot nu qui prenait son cadre sous le pointeur ; un iPhone garde cet état après un toucher, et une nouvelle bulle sous le doigt s'affichait encadrée, la suivante non. Pressée, ou sous un vrai pointeur, son cadre passe en or plein, et la croix prend le même cadre ; un écran tactile ne garde plus rien après un toucher.

## 7.7.1 · 28 novembre 2026

- Sous la vignette d'une story (`ds.viewer.strip`), l'œil a 4px avant son chiffre, comme le chiffre d'une ligne (`.fig`) et l'unité d'une petite case : le chiffre ne colle plus à l'œil.
- Le commentaire de la fiche (`sheet.css`) dit la règle de sa petite ligne : ce que la fiche montre (« Opération », « Tous les posts »), un détail après « · » au besoin, puis le nom de la chose pour titre, jamais une action. La vitrine la suit.

## 7.7.0 · 28 novembre 2026

- Sur un téléphone, le choix de période (`ds.periodPick`) n'est plus une boîte de la hauteur d'un champ : c'est un mot doré en petites capitales et son chevron (« 90 JOURS ▾ »), sans cadre ni fond. Sur la ligne du titre d'une carte, il est aussi haut que les mots du titre, qui gardent leur écart avec le haut de la carte ; le menu caché dessous garde la hauteur d'un doigt (`--touch-target`), et le clavier son anneau. Partout où une carte a une période, dans Studio et dans Bank. Sur un ordinateur, les onglets restent tels quels.
- La roue (`.spinner`, celle de l'en-tête, d'un bouton au travail, d'une bulle) fait son tour en quatre quarts. Allant de rien à `rotate(360deg)`, la même position aux deux bouts, Safari sur iPhone ne lui faisait faire qu'un huitième de tour, puis la remettait au départ, toutes les 0,8 s : la roue de l'en-tête de Bank semblait trembler sur place.

## 7.6.0 · 28 novembre 2026

- `ul.rows.is-scored` : la ligne jugée, celle des posts de Studio. Elle a ses photos (`.row-thumb`), son nom et sa ligne (`.row-title`), ses chiffres (`.row-figs`, des `.figs` ou une `.row-value`) et son verdict. Sur un ordinateur, tout tient sur une ligne. Sur un téléphone, chaque ligne est présentée pareil : le nom à côté des photos, sur deux lignes au plus, avec sa date entière dessous ; le verdict à droite ; les chiffres sous le nom, sur toute la largeur. Les chiffres ne serrent plus le nom jusqu'à n'en laisser que deux lettres (« sur mobile on voit pas les textes »).
- La vitrine montre la ligne jugée dans « Photos d’un post », et `checks/photo.js` vérifie les deux dispositions.

## 7.5.2 · 28 novembre 2026

- Dans les petites cases (`ds.minitiles`), l'icône d'une unité garde 4px avant ses mots, comme le chiffre d'une ligne (`.fig`) : « 418 [icône] par story » ne colle plus l'icône à « par ». Les icônes pleines (des personnes, un cœur) touchaient presque le mot.
- Une boîte où le focus entre à l'ouverture (une fiche, la visionneuse, le tiroir d'un téléphone : `tabindex="-1"`) ne montre plus de curseur de texte. Le mode curseur de texte du navigateur (F7) en posait un, qui clignotait devant son premier mot ou au coin de la photo, comme si l'on pouvait écrire. Un champ de la fiche garde le sien.

## 7.5.1 · 27 novembre 2026

- `ds.viewer.thumb` et `ds.viewer.strip` : une photo que la page a déjà montrée revient décodée avec la page, sans chargement différé, quand la page est redessinée. Les carrés d'une liste ne s'effacent plus un instant à chaque nouveau dessin (Studio : « Pk ça clignote »). Une photo jamais montrée attend toujours d'approcher de l'écran.

## 7.5.0 · 27 novembre 2026

- `ds.busy.fail(word)` : un chargement qui échoue le dit. Le pourcentage laisse place à « Échec » (ou au mot donné) en rouge, que le lecteur d'écran entend, pendant quatre secondes. `done(false)` reste l'arrêt sans un mot d'une page passée ailleurs. Dans Bank, une lecture des banques qui échouait à 12 % disparaissait sans rien dire.

## 7.4.0 · 27 novembre 2026

- `ds.keepPlace(fn, {root, line})` : une page redessinée garde à sa place ce qu'on lit. La ligne qui croise le tiers de l'écran est retrouvée après le redessin, par son jour ou sa clé (`data-day`, `data-key`) et ses mots, et la page défile d'autant qu'elle a bougé. Safari ne garde aucune place de lui-même, et une page vidée puis remplie la perd dans tous les navigateurs : des lignes arrivées au-dessus, un jour devenu plus haut ne poussent plus ce qu'on lit (l'agenda de Studio remontait tout seul quand ses données arrivaient).
- Une ligne sans heure (`.row-date.is-none`, « — ») garde sa colonne sur un ordinateur et laisse sa place au titre sur un téléphone.
- Dans la semaine d'un calendrier, les titres ne sont coupés entre deux syllabes que dans les colonnes étroites d'un ordinateur : sur un téléphone, les jours sont l'un sous l'autre, aussi larges que l'écran, et aucun mot n'est coupé.

## 7.3.1 · 27 novembre 2026

- Le titre d'une carte reste à la même place, qu'il ait un outil sur sa ligne ou non (un bouton `.ct-tools`, une liste de périodes `.periodpick`, les flèches d'un mois `.periodnav.is-step`) : l'outil se centre sur la ligne du titre sans la rendre plus haute, comme dans une carte qui se plie depuis 5.19.2, et ce qui suit garde sa place sous lui. Le titre « Voyages » de Bank, « Dépenses par catégorie » et « Compte facture » ne descendent plus de 11px. Sur une ligne trop étroite, l'outil passe sous le titre, à 8px de ses mots.
- Sur un écran tactile, la légende d'une photo (`.tile-caption`) se met juste au-dessus de la barre de ses boutons (`.tile-acts`) au lieu d'être cachée dessous, et les deux font une seule bande sombre.
- `checks/showcase.js` vérifie qu'un titre de carte ne bouge pas quand on lui retire ses outils, sur un ordinateur et sur un téléphone, et qu'une légende de photo reste au-dessus de ses boutons sur un écran tactile.

## 7.3.0 · 27 novembre 2026

- Le premier chargement attend les photos du premier écran : `ds.boot.done({images, wait})` ne s'en va qu'une fois arrivées (ou en échec) les images que montre le premier écran (celles de `images`, toute la page sinon), 3 s au plus (`wait`), et rend une promesse. La page se montre une fois, entière, au lieu de voir ses photos arriver une à une (Studio, Bank). Le loader du site (`ds.ready`) les attend aussi, en plus de la photo de son en-tête. Le calcul est commun, dans le noyau (`_.screenImages`).

## 7.2.1 · 27 novembre 2026

- Dans une ligne de liste (`ul.rows`, un jour de stories de Studio), les vignettes d'une rangée (`ds.viewer.strip`) restent au même haut, sans le trait ni la place d'une ligne : la règle des lignes (`ul.rows li`) les atteignait, et la deuxième descendait sous un trait.

## 7.2.0 · 27 novembre 2026

- Une rangée de vignettes au format d'une story, `ds.viewer.strip(items, {label, caption})` (`.thumb-strip`) : une par story d'un jour, sa photo, son chiffre dessous (ses vues), une barre à son pied de la couleur de son verdict (`tone` : `good`, `mid` ou `bad`), la meilleure cerclée d'or (`best`). Un clic les ouvre dans la visionneuse, à celle-là ; une story sans photo garde une vignette vide. La rangée défile de côté quand elle est trop longue. Pour les stories de Studio, où un carré par jour et des barres minuscules ne disaient pas quelle story avait fait combien de vues.

## 7.1.3 · 27 novembre 2026

- Le gros bouton d'un formulaire (`.card.is-form > .btn.is-large`, la demande d'un atelier) est à un cran de plus des cases au-dessus de lui que deux champs entre eux : 32px sur un ordinateur, 24px sur un téléphone (il était à 20px, l'écart le plus petit avant un gros bouton sur le site). La ligne qui dit comment l'envoi s'est passé ne prend plus de place tant qu'elle est vide (hors du flux, toujours lue quand elle parle) : le bouton n'était plus au milieu, à 20px des cases et 52px du trait sous lui. Le trait des « Prefer to write directly? » (`.contact-links`) est à 32px sous le bouton, et la phrase à 32px sous le trait (24px sur un téléphone).

## 7.1.2 · 27 novembre 2026

- Sur un téléphone, la photo d'à côté arrive dans la visionneuse à la hauteur de la photo, et ne descend plus une fois en place : elle gardait les marges d'avant 7.0.1 (48px en haut et en bas), quand la photo commence sous la croix. La place laissée au-dessus et au-dessous de la photo a ses jetons, `--viewer-top` et `--viewer-bottom`, que la photo et sa voisine prennent toutes les deux.

## 7.1.1 · 27 novembre 2026

- La coche d'un fichier envoyé (`ds.upload`, `.upload-row-status`) est verte : elle était rouge, de la couleur d'un échec. Ce que dit un échec reste rouge (`.upload-row-status.is-bad`, que `ds.upload` pose).

## 7.1.0 · 27 novembre 2026

- `ds.upload` envoie un fichier trop gros pour une seule requête en morceaux : avec `part` (une taille en octets), chaque morceau part tel quel vers l’adresse suivie de `?part=N&last=0|1`, le premier avec `&name=…&size=…`. Un morceau sans réponse (le réseau, le serveur qui redémarre) repart toutes les 3 s pendant une minute ; un serveur qui répond 409 avec `{next}` dit le morceau qu’il attend, et l’envoi reprend de là (`{next: 0}` : il ne connaît pas le fichier, qui repart du début). « Réessayer » reprend au morceau qui a échoué. `url` peut aussi être une fonction qui donne à chaque fichier son adresse. Pour l’export Instagram que Studio reçoit depuis un téléphone, plusieurs centaines de Mo.

## 7.0.1 · 27 novembre 2026

- Sur un téléphone, la photo de la visionneuse commence sous la croix : une photo qui prend toute la hauteur passait 8px sous elle, et le voile d'iOS (7.0.0) l'avait rendu visible. En bas, la photo n'a plus que 16px de marge : le compteur est dans la barre. La taille des boutons de la visionneuse est un jeton à elle, `--viewer-btn` (44px, 40px sur un téléphone).
- Un long titre sous la photo est coupé sur sa ligne (« … ») : il élargissait la visionneuse au-delà de l'écran, et le compteur « 12 / 60 » sortait à droite.

## 7.0.0 · 27 novembre 2026

- La visionneuse a la même barre sous la photo partout, celle de Selecta : le titre de la photo à gauche, en blanc (la légende d'un élément, `caption`, ou le `data-caption` d'un lien), le compteur « 3 / 9 » à droite. `ds.viewer` la construit (`.viewer-bar.is-tools`, `.viewer-tools`, `.viewer-name`, `.viewer-count`) quand la page n'a pas la sienne ; une photo sans titre n'en montre aucun. Le compteur ne passe donc plus sur la photo : il était dans le coin du bas à droite, par-dessus une photo qui prend toute la place (dans Studio, sur un téléphone). La légende centrée sous la photo, `.viewer-caption`, disparaît : d'où le numéro.
- Sur une page posée sur l'écran d'accueil d'un iPhone (`display-mode: standalone`), la croix et la photo descendent sous le voile qu'iOS met sous sa barre d'état : la croix n'y est plus à moitié assombrie.
- La visionneuse se feuillette au doigt comme les photos d'un téléphone : pendant le glissé, la photo d'à côté arrive par le bord, à sa taille, et suit le doigt avec la photo ; lâchée, la photo continue dans le sens du geste et sa voisine vient à sa place, sans que la photo revienne d'abord au milieu (avant, elle revenait au centre, puis la suivante apparaissait d'un coup). Un geste vif suffit, même court. Un geste trop petit les ramène toutes les deux. Les flèches et les touches changent de photo comme avant.

## 6.8.2 · 27 novembre 2026

- La visionneuse passe toujours devant la fenêtre d'où on l'ouvre : elles étaient sur la même couche, et une fenêtre ouverte après la première visionneuse de la page passait devant elle (dans Studio, les photos d'un post s'ouvraient derrière la fenêtre des posts). La visionneuse a sa couche, `--z-viewer`, entre la fenêtre (`--z-sheet`) et la boîte qui demande (`--z-dialog`).

## 6.8.1 · 27 novembre 2026

- La ligne au-dessus d'un bouton de la page d'accueil du site (`.announcement`, « Senegal 2027 just announced! », « Exclusive content on Patreon ») passe en petites capitales, 12px au lieu de 14, la taille des noms des réseaux sous leurs icônes.

## 6.8.0 · 27 novembre 2026

- Les photos d’un post en tête de sa ligne : `ds.viewer.thumb(items, {label, caption})`, dans `ds-photo.js`, rend un petit carré (`.row-thumb` en bouton) avec la première photo, combien il y en a dans son coin (`.row-thumb-n`) et la marque d’une vidéo (`.is-video`). Un clic les ouvre toutes dans la visionneuse. Un post sans photo garde un carré vide avec une page discrète (`.is-empty`), pour que les lignes restent alignées. Les marques sont dessinées par la feuille de style, sans le fichier d’icônes. 48px, 40 sur un téléphone, 36 dans un classement (`.rank.has-thumb`). Studio s’en sert dans ses listes de posts. La page d’accueil de la vitrine le montre, près de la visionneuse.

## 6.7.1 · 26 novembre 2026

- La ligne sous une case à cocher (`.check-hint`, et une `.field-note` dans `.checks`) commence pile sous les mots de la case : en Vitrine, sur un ordinateur, elle était 4px trop à droite (son retrait comptait une case de 20px, qui en fait 16). La taille de la case et ce retrait viennent maintenant du même jeton, `--check-box`, 16px partout et 20px sous un doigt ; le bouton-case (`button.box`) le prend aussi.

## 6.7.0 · 26 novembre 2026

- Une pastille pour ce qui est fini : `.badge.is-done`, à l'encre pleine sous la lumière du panneau (blanc sur noir en Vitrine). Elle se lit sur une photo comme sur une page, là où la pastille pâle (`.is-soft`) disparaît sur une photo. La carte d'un workshop terminé, sur la liste des événements du site, dit « Ended » avec elle. La page d'accueil de la vitrine la montre à côté des trois autres.

## 6.6.1 · 26 novembre 2026

- La demande d'inscription, quand elle finit la section de réservation, ne garde plus de marge sous elle : seul l'espace de la section reste (80px au lieu de 128 sur un ordinateur), comme pour les cartes email et WhatsApp en 6.5.0.

## 6.6.0 · 26 novembre 2026

- Un formulaire en carte sur toute sa largeur : `.card.is-form.is-wide`. Ses champs vont deux par deux, un long texte seul sur sa ligne, et tout ce qui n'est pas un champ (les cases, le bouton, la ligne dessous, son pied) prend toute la carte ; le bouton au milieu, la moitié de la carte. Sur un téléphone, un champ sous l'autre et le bouton sur toute la largeur. La demande d'inscription d'une page d'événement s'en sert.
- Un bandeau de ce qu'il faut savoir sans l'or, dans un trait fin : `.key-facts.is-outline` (l'accompagnant, au-dessus du prix et du paiement réunis). Deux bandeaux qui se suivent se rapprochent ; une chose seule prend toute la largeur du bandeau.
- Les façons d'écrire au pied d'un formulaire de demande : `.contact-links`, une phrase puis l'email et WhatsApp en deux pastilles, au milieu, sous un trait fin. Les grandes cartes (`.contact-methods`) restent.
- La page d'événement de la vitrine montre la réservation ainsi : l'accompagnant, le prix et le paiement, puis la demande sur toute la largeur.

## 6.5.0 · 26 novembre 2026

- Le bandeau de ce qu'il faut savoir (`.key-facts`) met ses choses deux par deux, et la plus importante peut prendre toute sa largeur, au-dessus des autres et d'un trait fin : `.key-facts-item.is-wide`. Les pages d'événement y disent le prix sur demande, avant l'accompagnant et le paiement. La page d'événement de la vitrine le montre.
- Les cartes email et WhatsApp d'une réservation (`.contact-methods`) se rapprochent de la phrase qui les amène (24px au lieu de 48), et rien ne s'ajoute sous elles au bout de la section que son propre espace : 80px au lieu de 128 sur un ordinateur, 40 au lieu de 88 sur un téléphone.

## 6.4.0 · 26 novembre 2026

- Un nombre et ses mots s'accordent partout, en français (0 et 1 au singulier) comme en anglais (1 seul au singulier) :
  - les phrases que lit un lecteur d'écran sous un graphique : « 1 barre », « 1 période », « 0 jour avec au moins 1 », « 1 valeur », « en 1 part » (« 1 bar », « 1 day »…) ;
  - la question de `ds.openAll` pour un seul onglet : « Ouvrir 1 onglet ? », son bouton « Ouvrir » ;
  - la barre d'une sélection, en anglais à 0 : « 0 rows selected » ;
  - `ds.every(60)` : « toutes les minutes » au lieu de « toutes les 1 min » ;
  - `ds.duration` en anglais pour un jour et demi : « 1.5 days ».
- `ds.fields` : l'unité d'un champ peut être une paire, `["jour", "jours"]`, qui s'accorde avec son chiffre : « Par défaut 1 jour », et à côté du champ avec ce qu'on tape. Un seul mot (« min », « % ») reste écrit tel quel. Les réglages de la vitrine le montrent.
- La vitrine suit : ses pages de Selecta n'écrivent plus de « (s) » (« 9 photos ajoutées · 1 retirée »), la démo de Bank dit « Courses pour 1 opération ».

## 6.3.0 · 25 novembre 2026

- Les étapes (`.steps`, dans `src/steps.css`) : comment se passe une chose, une étape après l’autre. Une liste numérotée (`<ol>`), chaque étape avec son picto dans un fin anneau (`.steps-dot`), son numéro (01, 02, 03, écrit par la liste au-dessus du titre), son titre (`.steps-title`) et ses mots (`.steps-text`). Côte à côte, un trait relie les anneaux ; sur un téléphone, elles passent l’une sous l’autre, les anneaux à gauche reliés de haut en bas.
- Ce qu’il faut savoir avant de demander (`.key-facts`) : deux ou trois choses côte à côte sur un bandeau doré clair, chacune avec son picto à côté de son titre doré (`.key-facts-item`, `.key-facts-title`) et ses mots dessous (`.key-facts-text`). Sur un téléphone, l’une sous l’autre, les mots sur toute la largeur du bandeau.
- Sur un téléphone, les mots des étapes et du bandeau sont justifiés, comme le texte courant du site.
- La page d’événement de la vitrine les montre dans sa réservation : les trois étapes (envoyer sa demande, avoir les détails, réserver sa place), l’accompagnant et le paiement sur le bandeau, puis la demande, le contrat modèle sous la case des conditions. L’accompagnant, le paiement et le cadre des conditions d’avant (`.companion-info`, `.payment-info`, `.info-booking-terms-box`) restent, montrés sur la page du Sénégal de la vitrine.

## 6.2.0 · 25 novembre 2026

- Un champ obligatoire le dit par une étoile dorée après son étiquette : `.field-label.is-required`, ou les mots d’une case dans un `<span class="is-required">` (« I accept the Terms and Conditions * »). Un lecteur d’écran ne lit pas l’étoile : le `required` du champ le dit déjà.
- `ds.validate(form)` : les contrôles d’un formulaire, dans les mots de la page plutôt que les bulles du navigateur. À l’envoi, un champ obligatoire vide (ou rempli d’espaces), une adresse qui n’en est pas une, une case à cocher, une liste sans choix disent pourquoi en rouge sur la ligne sous eux (`.field-note.is-bad`, écrite là si le champ n’en a pas, et sous les mots d’une case), le premier prend le curseur, et rien ne part : `ds.newsletter` n’est même pas appelé. Ensuite chaque champ se corrige ou le redit à mesure qu’on tape, et un champ quitté après avoir été rempli est vérifié aussitôt. Ses mots : le `data-error` du champ, sinon ceux de ds, en français ou en anglais comme la page. Il est dans `ds.js` et dans `ds-site.js`.
- La page d’événement de la vitrine le montre sur sa demande d’inscription : envoyer le formulaire vide.

## 6.1.0 · 25 novembre 2026

- Un formulaire dans la section de réservation d’une page d’événement (la demande d’inscription à un workshop) : la carte de formulaire du design system (`.card.is-form`), centrée, à l’écart de ce qui suit. La page d’événement de la vitrine le montre.
- En Vitrine, un lien dans les mots d’une case (« I accept the Terms and Conditions ») est doré et souligné, comme un lien dans une phrase.

## 6.0.0 · 25 novembre 2026

- Le site n’affiche plus aucun prix : on écrit à Alexis pour l’avoir. Le rôle du prix (`--type-price-…`) part, il reste quinze rôles du texte ; `checks/roles.js` les compte. Partent aussi les pièces de la section des prix d’une page d’événement, que plus rien n’utilise : `.pricing-section`, `.pricing-box`, `.pricing-header`, `.price-display` (et `.is-pair`, `.price-option`, `.price-divider`, `.price-label`), `.pricing-includes`, `.includes-title`, `.includes-grid`, `.include-item`, `.include-icon`, `.pricing-note`, et le prix d’une carte d’événement (`.event-card-price`). Une appli qui s’en servirait doit les retirer avant de passer à 6.0.0 ; aucune des quatre ne s’en sert.
- L’accompagnant (`.companion-info`) passe dans la section de réservation, juste avant le paiement, avec le même cadre.
- Le pied d’une carte d’événement (`.event-card-footer`) se cale en bas de la carte, son bouton à droite : deux cartes côte à côte finissent sur la même ligne, quelle que soit la longueur de leur texte. Sur un téléphone, le bouton garde toute la largeur.
- Le titre d’une carte (`.card-title`) peut être un lien, vers là où mène sa photo : il garde l’allure du titre, sans couleur ni soulignement de lien.
- La vitrine suit : plus de prix ni de section des prix sur ses pages du site, l’accompagnant dans la réservation, les titres des cartes d’événement en liens.

## 5.21.0 · 25 novembre 2026

- Un film à la place de la photo d’une couverture : `<video class="hero-img" autoplay muted loop playsinline>`, sa source donnée pour un ordinateur seulement (`media="(min-width: 769px) and (prefers-reduced-motion: no-preference)"`). Un téléphone, et qui demande moins de mouvement, ne chargent rien et gardent la photo de la page (`--hero-photo`) ; le film est caché pour eux.
- Un film dans une page, cadré comme ses photos : `.video-frame`, son image d’attente jusqu’à ce qu’on le lance, ses propres commandes, rien de chargé avant (`preload="none"`). La page d’événement de la vitrine le montre.

## 5.20.0 · 25 novembre 2026

- Un mois entre ses flèches (le mois d’avant, le mois d’après) au bout du titre d’une carte : `.periodnav.is-step`, dans `src/period.css`. Sur un ordinateur, il reste à droite du titre, sur sa ligne. Sur un téléphone, où un long titre et le mois ne tiennent pas côte à côte, il passe sur sa propre ligne sous le titre, les flèches aux deux bords et le mois étiré entre elles, au lieu de descendre à moitié collé à droite. Les dépenses par catégorie et le compte facture de Bank s’en servent. La vitrine le montre ; `node checks/showcase.js` vérifie sa place sur ordinateur et sur téléphone.
- La fenêtre qui demande avant d’agir (`.dialog`, `ds.confirm`) prend sa largeur d’un jeton, `--dialog-w` : 420px, comme avant, et 640px en Vitrine, où les lettres des titres sont plus larges. Dans Selecta, « Retirer la couverture de cette galerie ? » ou « Supprimer les 12 photos cochées ? » tiennent sur une ligne, et « Annuler » et la réponse côte à côte, au lieu de passer sur deux lignes. Sur un téléphone, la fenêtre garde toute la largeur de l’écran.
- La liste des événements du site peut présenter ses organisateurs sous ses cartes, dans le cadre d’une page d’événement (`.elegant-box`, `.organizer-intro`) : à la largeur de la grille, aussi loin des témoignages que la grille l’est du cadre. Une présentation seule dans son cadre, sans portfolio dessous, ne garde plus sa place (`.organizer-intro:last-child`). La vitrine le montre.

## 5.19.2 · 25 novembre 2026

- Une page qui porte le pied de page du site (`.site-footer`, directement dans `<body>`) fait au moins la hauteur de l’écran, et son pied de page reste en bas de l’écran quand elle est courte (la page de la newsletter sur un grand écran) au lieu de remonter à mi-hauteur. Une page longue ne change pas. `node checks/site.js` le vérifie.
- Le titre d’une carte qui se plie (`.ct.fold`, Studio) : ses outils, comme le choix de période, se rangent à droite contre la flèche au lieu de se mettre au milieu, et se centrent sur la ligne du titre sans la grandir. Le titre est donc toujours au même endroit, avec ou sans outils, avec autant de place au-dessus qu’à gauche, sa flèche sur sa ligne. Sur un téléphone, les outils passent sous le titre.

## 5.19.1 · 24 novembre 2026

- Le lien retour de la barre (`.topbar-back`) prend le cadre de celui de la photo d’en-tête (`.back-link.on-photo`) : blanc, un fin bord doré et une ombre douce, doré au survol. Le retour aux événements a la même allure en haut de la page et dans la barre.

## 5.19.0 · 24 novembre 2026

- Le lien retour d’une page d’événement revient dans la barre qui apparaît en descendant, pour qu’on puisse revenir aux événements sans remonter tout en haut. Sur un ordinateur, « ← Events » se tient tout à gauche de la barre blanche, au bord de l’écran, quand il y a la place, le reste de la barre gardant sa place au-dessus de la page ; sur un écran plus étroit, il vient juste avant le nom de l’événement (`.topbar.has-back`, `.back-link.topbar-back`, dans `src/topbar.css`). Sur un téléphone, il est en tête du menu, « ← All events », plus discret que les parties de la page (`.mobile-menu-link.is-back`). `ds-site.js` les écrit tous deux depuis `<div id="back-button">`, les mots du menu venant de `data-menu-label`. La vitrine les montre ; `node checks/site.js` vérifie sa place à 1720, 1280, 1024 et 800px.

## 5.18.0 · 24 novembre 2026

- Sur un téléphone, debout ou couché, le texte courant du site qui se lit depuis la gauche est justifié, sans jamais couper un mot en fin de ligne (`src/sitetext.css`, à la fin du kit du site) : les paragraphes d’une page d’événement, le programme, la FAQ, le paiement, la note sur le transport, la liste de ce qui est compris, les cartes et les témoignages de la liste des événements, la phrase des bandeaux d’inscription, et les pages légales (`body.doc`). La présentation des organisateurs passe de centrée à justifiée. Ce qui est centré le reste (une couverture, la ligne sous un titre, les mots d’un modèle). Rien ne change sur un ordinateur.

## 5.17.2 · 24 novembre 2026

- Sur un téléphone, dans l’encadré « Getting there » d’une page d’événement, la carte de l’aéroport ou de la gare (`.location-map-destinations`) prend toute la largeur de l’encadré, comme la note sur le transport en dessous, au lieu de se resserrer au milieu.

## 5.17.1 · 24 novembre 2026

- Les liens du photographe (`.portfolio-links`) passent au-dessus du portfolio, sous son titre, pour qu’on les voie avant les photos plutôt qu’après la grille.

## 5.17.0 · 24 novembre 2026

- Sous le portfolio d’une page d’événement, les liens du photographe (son site, son Patreon) se centrent sous la grille (`.portfolio-links`) : quand deux personnes organisent, leurs liens communs restent à côté d’eux (`.organizer-links`), ceux du photographe vont avec ses photos. La vitrine le montre.

## 5.16.0 · 24 novembre 2026

- Un nouveau rôle de texte, le prix (`--type-price-*`) : en Vitrine, la police des titres à 70px (40px sur un téléphone, debout ou couché), entre le titre de couverture (84px) et le grand titre (56px) ; en Atelier, 56px. Le prix d’une page d’événement (`.price-display .big-fig-value`) le prend au lieu du titre de couverture. Le texte a seize rôles ; `node checks/roles.js` les vérifie, la vitrine les montre.
- La vitrine écrit « Bring a companion » comme le site, en minuscules après la première lettre, comme « Payment terms ».

## 5.15.0 · 24 novembre 2026

- Le prix d’une page d’événement (`.price-display .big-fig-value`) prend le titre de couverture, 84px (48px sur un téléphone) au lieu de 56px : la taille du titre de la couverture, la plus grande du site.
- La date sous le titre d’une couverture d’événement (`.hero.is-full .hero-meta`) prend le sous-titre, en capitales espacées, en blanc sous le lieu doré : le titre, le lieu et la date se lisent comme un seul bloc.
- Le chapô (`--type-lead-*`) est retiré : il ne servait plus qu’à cette date. Le texte a quinze rôles ; `node checks/roles.js` les vérifie, la vitrine les montre.
- La case « Bring a Companion » d’une page d’événement (`.companion-info`) prend celle des conditions de paiement (`.payment-info`) : un trait fin autour d’un titre doré et de mots alignés à gauche, sans fond beige.
- La vitrine montre le titre de couverture avant le grand titre, le plus grand en premier.

## 5.14.1 · 24 novembre 2026

- La couverture d’une galerie de Selecta (`.hero.gallery-cover`) aligne ses mots sur la colonne de la page (`main.page` : `--page-max`, la même marge de chaque côté), comme le lien « Mes galeries » et les cartes en dessous, et donne à son titre toute la largeur de cette colonne : il partait 90px plus à gauche sur un grand écran et passait à la ligne à 720px.

## 5.14.0 · 24 novembre 2026

- La phrase d’un bandeau photo (`.hero.is-band .hero-meta`) prend le sous-titre doré, en capitales espacées comme le lieu d’une couverture, en lignes de même longueur. Il lui faut quelques mots : sur le site, les six bandeaux de Lyon et du Sénégal ont désormais une phrase courte (« Three models · Three styles »), chaque groupe de mots soudé par des espaces insécables.
- Le chapô ne sert plus qu’à la date sous le titre d’une couverture.

## 5.13.0 · 24 novembre 2026

- En Vitrine, le chapô (`--type-lead-*`) prend la police des titres, droite, sans espace entre les lettres, en graisse normale (20px, 16px sur un téléphone) : la phrase d’un bandeau photo (« Three exceptional artists… ») et la date d’une couverture d’événement. La phrase d’un bandeau n’est plus en italique et ses lignes ont la même longueur ; `node checks/roles.js` ne la compte plus parmi les italiques permis.

## 5.12.0 · 24 novembre 2026

- Dans la visionneuse, la position (« 2 / 9 », `.viewer-count`) quitte le bas de la photo pour le coin en bas à droite, sous la flèche suivante, dans la même pastille.
- Une appli qui a sa barre d’outils sous la photo (Selecta) met la position dans ses outils, à côté du cœur : la même pastille, à un autre endroit (`.viewer-tools .viewer-count`). La vitrine le montre.

## 5.11.0 · 24 novembre 2026

- Les modèles d’une page d’événement alternent : un sur deux a son portrait à droite, son nom, sa description, ses liens et ses vignettes à gauche. Sur un téléphone, rien ne change.

## 5.10.0 · 24 novembre 2026

- Le bloc d’un modèle sur la page d’un événement se dessine comme la présentation de l’organisateur : sa première photo en grand portrait à gauche, son nom, sa description et ses liens en haut à droite, alignés à gauche, ses trois autres photos en vignettes en bas à droite. Le bloc est un peu moins haut qu’avant et la description ne s’étire plus sur toute la largeur de la page. Sur un téléphone, il reste empilé, avec une description d’au plus 640px en lignes de même longueur.
- Le nom d’un modèle (`.model-name`) passe en or, comme celui de l’organisateur.

## 5.9.1 · 24 novembre 2026

- Le nom d’un modèle sur la page d’un événement (`.model-name`, « Katline Roddes ») est un titre 1 et non plus un grand titre : 28px en Vitrine, 24px sur un téléphone (56px et 31px avant ; le site d’origine l’écrivait à 42px).

## 5.9.0 · 24 novembre 2026

- Cinq écarts entre les lettres et aucun autre (`--track-0`, `--track-s`, `--track-m`, `--track-l`, `--track-xl` : 0, 0,04, 0,10, 0,15 et 0,18 em) ; chaque rôle en prend un dans chaque thème, et `node checks/roles.js` refuse toute autre valeur.
  - Vitrine : titres, titre de couverture, chiffre et chapô à 0,10 em ; boutons, capitales et petites capitales à 0,15 em (0,18 et 0,15 avant) ; sous-titre et ligne de couverture à 0,18 em (0,17 et 0,19) ; petit texte à 0,04 em (0,07) ; légende et texte sans écart (0,07 et 0).
  - Atelier : les titres sans écart (−0,015 em avant), les capitales et petites capitales à 0,10 em (0,12), le sous-titre et la ligne de couverture à 0,18 em (0,19).

## 5.8.1 · 24 novembre 2026

- Dans un tableau serré (`.tbl.is-dense`, les personnes de Studio), une cellule qui dit quelque chose reprend sa couleur : vert, rouge ou orange (`.is-good`, `.is-bad`, `.is-mid`), or (`.tone.is-gold`, un jour prévu), encre (`.tone.is-ink`). Le gris de ses cellules les couvrait depuis 4.14.0.
- La ligne sous un chiffre (`small.cell-note`, « prévu 28 nov. ») prend dans un tableau serré le même mono que son chiffre.

## 5.8.0 · 24 novembre 2026

- Une phrase grise sous un titre redevient du texte, comme le site l’écrivait (sans capitales ni espacement) : sous « What Photographers Say » (`.testimonials-banner-subtitle`), « Portfolio Highlights » (`.portfolio-subtitle`) et « Explore the Venue » (`.gallery-subtitle`). Le sous-titre reste la ligne dorée en capitales (un lieu).
- En Vitrine, les lettres s’espacent comme sur le site d’origine : 0,1 em pour le grand titre, les titres 1 et 2, le titre de couverture et le chapô (0,08 em et 0 avant), 0,18 em pour un bouton (0,12), 0,15 em pour les capitales et les petites capitales (0,12), 0,17 em pour le sous-titre (0,19), 0,07 em pour le petit texte et la légende (0,04 et 0). Atelier ne change pas.
- Une marge de côté pour tous les blocs d’une page du site (`--site-gutter` : 40px, 24px sur une tablette ou un téléphone couché, 16px sur un téléphone) : le bandeau de la newsletter, les cartes d’événement, les témoignages, les réseaux et les sections d’une page d’événement s’alignent sur les mêmes bords (1120px dans les 1200px de la page ; le bandeau de la newsletter allait à 1200px, les sections d’un événement à 1104px).
- Une page de texte (`body.doc` : des conditions, une autorisation, une politique de confidentialité) a une colonne de 720px (608px avant).

## 5.7.0 · 24 novembre 2026

- L’italique a un sens, jamais un rôle de décor : une citation (`.testimonial-text`), une note (`.row-note`), la phrase d’un bandeau photo (`.hero.is-band .hero-meta`) et le titre d’une œuvre (`.gallery-publication cite`). Les autres textes se redressent : la phrase sous « Getting there » (`.location-subtitle`), le lieu sous la carte (`.location-map-detail`), la remarque d’un jour du programme (`.day-note`), les sous-titres de galerie et de portfolio (`.gallery-subtitle`, `.portfolio-subtitle`, qui étaient en capitales et en italique), la publication d’une série (seul le nom du magazine reste en italique) et la ligne d’une galerie sans client de Selecta (`.pending-gallery-clients--empty`). `node checks/roles.js` le vérifie.
- En Vitrine, un bouton doré qui a fini (désactivé, comme « Subscribed » après une inscription) garde son or, pâli : ses lettres blanches restaient sur du blanc.
- Un téléphone tenu à l’horizontale (jusqu’à 956px de large) garde, dans le kit du site, la taille de téléphone du titre de couverture (48px) et du chapô (16px), comme celles du grand titre et du titre 1 : la couverture d’une page d’événement tient dans sa hauteur, son bouton ne sort plus de l’écran.
- L’icône de Bluesky (`#i-bsky`) est le papillon officiel, pris chez Simple Icons comme ceux de X et de Patreon : celui dessiné à la main était trop plat (18 de large pour 12 de haut, le vrai fait 600 sur 530).

## 5.6.0 · 24 novembre 2026

- Plus aucun multiplicateur : `--photo-scale` (5.4.0, 5.5.0) disparaît, et les tailles qu’il donnait deviennent trois rôles nommés, montrés sur la vitrine et vérifiés comme les autres. Le texte a seize rôles :
  - le titre de couverture (`--type-cover-*`) : le titre d’une couverture plein écran, la page d’un événement (84px en Vitrine, 48px sur un téléphone) ;
  - la ligne de couverture (`--type-cover-line-*`) : son lieu, en capitales espacées (24px) ;
  - le chapô (`--type-lead-*`) : une phrase courte sous un grand titre, la date d’une couverture et la phrase d’un bandeau photo, en italique (20px, 16px sur un téléphone).
- Le titre d’un bandeau photo redevient un grand titre (56px).

## 5.5.0 · 24 novembre 2026

- Sur une couverture aussi haute que l’écran (`.hero.is-full`, la page d’un événement), les mots grandissent comme sur un bandeau : le titre et le lieu ×1,5 (84px et 24px), la date, en texte tel qu’il est écrit, ×1,25 (20px ; 16px sur un téléphone). Le bouton garde la taille des boutons du site.

## 5.4.0 · 24 novembre 2026

- Un mot sur une photo aussi large que l’écran grandit : il garde la police, la graisse, la casse et l’espacement de son rôle, et sa taille est multipliée par `--photo-scale`. Sur un bandeau photo du site (`.hero.is-band`), le titre ×1,15 (64px, comme avant la 5.0.0) et la phrase dessous, en texte italique, ×1,25 (20px ; 16px sur un téléphone). `node checks/roles.js` lit le rôle d’un tel mot à sa taille d’origine. `.hero-meta.is-text` (5.2.0) n’existe plus : toute phrase d’un bandeau est un texte.
- Les points forts d’une page d’événement (`.highlight-text`, `.highlight-list`) s’écrivent en capitales (14px), et tiennent sur une ligne sur un ordinateur.
- La phrase du transport sous « Getting there » (`.location-transport-note`) est un texte (16px), comme le site l’écrivait.

## 5.3.0 · 24 novembre 2026

- Une ligne qui passe sur deux sur un téléphone, à l’endroit choisi (`.phone-break`) : ce qui suit commence une ligne à soi, et le séparateur juste avant (`.sep`, un « · ») disparaît ; plus large, tout reste sur une ligne. Bank s’en sert sous le nom d’un voyage : les dates et le nombre de jours, puis la dépense par jour et le nombre d’opérations.

## 5.2.0 · 24 novembre 2026

Après l’étude du texte de Bank, de Studio et du site, page par page :

- Le mono ne sert plus qu’aux chiffres (montants, dates, nombres) et à ce qui se copie tel quel (le libellé brut d’une banque, une commande à taper dans la recherche, un journal, une erreur technique). Les mots prennent la police de leur rôle : une étiquette (`.tag`, `.late-tag`), la fréquence d’une source (`.status-every`), la note d’une case (`.tile .tile-note`, comme dans une liste de cases), les mots d’un graphique (`.chart-now-l`, `.chart-ref-l`, les mois et les jours du calendrier), l’unité d’un réglage (`.field .unit`), la mémoire du serveur (`.mem`) et le chargement (`header.top .busy`, ses chiffres restent en mono).
- Un nom dans une légende de graphique s’écrit en légende (12px), partout : le camembert (`.chart-donut-l`) comme la barre et les colonnes, au lieu du petit texte demi-gras.
- Une tête de groupe s’écrit pareil dans une liste et dans un tableau : petit texte demi-gras, tel qu’il est écrit (`ul.rows > li.rows-head`, avant en petites capitales), comme les jours du tableau des opérations.
- Le site : la phrase du bandeau d’inscription (`.signup-banner-subtitle`) est un texte, comme sur la page de la newsletter ; la phrase sous « Getting there » (`.location-subtitle`) aussi, toujours en italique ; une ligne de couverture qui est une phrase entière prend `.hero-meta.is-text` ; « Sold out » (`.sold-out-label`) s’écrit en petites capitales, comme l’étiquette de la carte.

## 5.1.0 · 23 novembre 2026

- Un titre coupé sur deux lignes se lit comme un seul titre : en Vitrine, ses lignes sont espacées de 1,3 au lieu de 1,8, et l’écart rendu au-dessus et au-dessous, si bien qu’un titre d’une ligne garde exactement sa place (`.title-1`, `.title-2`, `.title-3`, `.card-title`). Deux jetons le disent, `--title-wrap-lh` et `--title-wrap-pad` ; en Atelier, rien ne change.
- Le kit galerie, après l’étude du texte de Selecta page par page :
  - un nom de fichier s’écrit partout en légende, sans mono : la liste « Ma sélection » (`.selection-panel-name`, 16px avant), les notes photo par photo (`.photo-note-name`) et la visionneuse (`.viewer-name`, 13px avant). Le mono reste à ce qu’on copie : l’identifiant d’une galerie (`.slug-value`, dans un tableau aussi) ;
  - le compte d’une sélection (`.export-count`) passe des petites capitales au petit texte, comme partout ailleurs ;
  - les détails et l’heure d’une ligne de la cloche (`.bell-item-detail`, `.bell-item-time`) passent de la légende au petit texte, comme sur la page des notifications ;
  - le nombre de notes d’un tableau (`.notes-count`) n’est plus en gras : une valeur du tableau comme les autres.
- `.metric-inline` et `.settings-fact` n’existent plus : Selecta montre ces valeurs par la liste de faits (`.facts`), comme ses réglages de sécurité.

## 5.0.1 · 23 novembre 2026

- La petite étiquette rouge (`.late-tag`, « lecture en échec ») ne se coupe plus sur plusieurs lignes ; sur une ligne de carte trop étroite (`.sum-line`), elle passe sous le nom au lieu de le recouvrir, et un chiffre au bout de la ligne reste à droite. Dans Bank, sur un téléphone, « Compte facture » n’est plus caché sous l’étiquette, et « Compte courant » tient sur une ligne.
- Ménage : les règles laissées vides par la 5.0.0 et les commentaires qui donnaient encore une taille de texte d’avant les rôles. `.site-footer.is-spaced` n’existe plus (il ne faisait plus rien).

## 5.0.0 · 23 novembre 2026

Le texte n’a plus que treize rôles. Avant, ds offrait 25 tailles et une quarantaine d’espacements de lettres, et chaque composant choisissait les siens : la vitrine dessinait 129 styles de texte en Vitrine et 60 en Atelier. Désormais, chaque thème donne à treize rôles une police, une taille, une graisse, un espacement et une casse, et rien d’autre n’existe.

- Les rôles (`--type-<rôle>-font`, `-size`, `-weight`, `-ls`, `-case`) : `display` (le grand titre : une couverture, un très grand chiffre ; 36px sur un téléphone), `title-1` (une page, les grandes cartes du site ; un cran de moins sur un téléphone), `title-2` (une section, une fenêtre), `title-3` (un bloc, le titre d’une carte de Bank, d’un pli, d’une petite case), `figure` (le chiffre d’une case, un prix, une année), `subtitle` (la ligne espacée sous un grand titre), `text`, `strong` (un nom, le titre d’une ligne, les mots d’une case à cocher), `small` (la ligne sous un champ, un lieu, une note, une puce), `caption` (un calendrier, un graphique, l’unité d’une case), `caps` (un menu, les détails d’une carte du site), `smallcaps` (l’étiquette d’un champ, l’en-tête d’une section, d’une carte ou d’un tableau, un onglet, un badge) et `button`.
- En Vitrine : Gilda Display pour les titres et les chiffres (56, 28, 24, 20 et 28px, espacés de .08em, les deux premiers en capitales), Urbanist pour le reste (texte 16px léger, texte fort 16px moyen, petit texte 13px moyen, légende 12px, capitales 14px, petites capitales 12px, bouton 14px en capitales). En Atelier : Archivo pour les titres, les chiffres et les petites capitales (50, 28, 22, 17, 28 et 11px), IBM Plex Sans pour le reste (texte 15px, texte fort 15px gras, petit texte 13px, légende 12px, capitales 13px, bouton 13px).
- Ce qui se voit : les couvertures du site prennent une seule taille de grand titre (56px, 36px sur un téléphone) au lieu de quatre, le titre d’une galerie, le nom d’un modèle et le très grand chiffre aussi ; la date et le lieu sous une couverture deviennent un sous-titre ; les tableaux et les valeurs de Selecta passent en texte de 16px léger ; l’étiquette d’un champ en petites capitales de 12px ; le gros bouton du site prend l’espacement de tous les boutons ; le titre d’une ligne de liste prend le texte fort ; les petites capitales passent toutes à 12px en Vitrine et 11px en Atelier (l’en-tête d’une carte de Bank, à 13px, aussi).
- Un mot mis en avant (`b`, `strong`) prend la graisse du texte fort, jamais le gras du navigateur.
- `node checks/roles.js` vérifie que chaque taille, graisse, espacement, casse et police des sources vient d’un rôle, et qu’à l’écran chaque texte de la vitrine, dans les deux thèmes, sur un ordinateur et un téléphone, porte l’un des treize rôles. La vitrine montre les rôles à la place de l’ancienne échelle de tailles.
- Pour les applis : les jetons `--fs-*`, `--ls-*`, `--text-md`, `--text-lg`, `--text-xl`, `--text-2xl`, `--text-size`, `--text-weight` et ceux des composants (`--btn-size`, `--label-weight`, `--title-1-size`, `--field-note-size`…) n’existent plus : une appli prend `var(--type-…)`. `--text-lh` reste (une interligne). `ds.fitTitles` et les classes `.ct-fit-*` disparaissent (un titre de carte a une seule taille), comme `.title-3.is-caps` (un titre suit son rôle).

## 4.27.1 · 23 novembre 2026

- Pour toutes les applis : le texte garde sa taille quand un téléphone se tourne (`text-size-adjust`), et une image, une vidéo ou un canevas ne dépasse jamais sa place. Studio et Selecta l’écrivaient eux-mêmes.
- Une page peut régler la taille et l’interligne de son texte par deux jetons, `--text-size` et `--text-lh`, que le `body` de ds lit (Selecta : 15px puis 16px sur un ordinateur, interligne 1,8).
- La page vitrine reprend toute la largeur : la règle de la page d’une galerie (4.26.0) ne vise plus que `main.page`, la balise de Selecta, et plus le `div.page` de la vitrine.
- La cloche de Selecta : ses lignes ne sont plus soulignées, leur titre devient doré au survol, comme une ligne de liste.
- En Vitrine, tout ce qui appartient à un formulaire est en moyen (500) : l’aide sous une case à cocher (`.check-hint`) est dessinée comme la ligne sous un champ, et les mots de la case passent en moyen ; seul le texte autour reste léger.

## 4.27.0 · 23 novembre 2026

- Un message durable d’erreur (`.msg.is-bad`) s’écrit en rouge, dans tous les thèmes, et plus seulement dans son cadre rosé : ce que Selecta faisait seul devient la règle (Bank, Studio et le site aussi).
- Selecta prend les boutons, les messages et la ligne sous un champ tels que le site les dessine : ses messages en 16px au lieu de 14, la ligne sous un champ en 13px, ses boutons inchangés (déjà de la hauteur d’un champ).

## 4.26.1 · 23 novembre 2026

Les derniers ajustements que les applis faisaient sur les pièces de ds passent dans ds, et une erreur de 4.25.0 est réparée.

- 4.25.0 avait appelé `.row-note` la courte ligne d’une ligne de liste, alors que ds avait déjà ce nom pour la note d’une opération (en or et en italique) : les notes de Bank étaient passées à 12px. Elle s’appelle `.row-line`, et les notes sont revenues comme avant.
- `.tbl td.is-quiet` (une cellule plus discrète), `small.cell-note` et `.is-inline` (la petite ligne d’une cellule, en or), la case d’un tableau en cartes alignée sur la première ligne du texte, `.flag` (un drapeau dans la police du texte), une étiquette droite dans un classement (`.rank-t .tag`), `.row-break` (un retour à la ligne dans une ligne de liste, sur un téléphone).
- `.topbar.is-compact` (une barre plus serrée, son nom en encre : celle de Selecta), `.site-footer.is-spaced` (ses mots un peu espacés), le pied de page tient compte de l’encoche et de la barre d’accueil d’un iPhone, et la couverture d’une galerie a sa taille sur un ordinateur (`.hero.gallery-cover`).
- Bank et Studio n’ajustent plus rien eux-mêmes ; Selecta ne garde que ce que ses consignes lui donnent : la hauteur de ses contrôles et le ton de ses messages.

## 4.26.0 · 23 novembre 2026

Ce que Bank et Selecta dessinaient encore eux-mêmes passe dans ds : les trois applis ne dessinent plus rien à elles (Bank 0, Studio 1, Selecta 0, au lieu de 34 et 26, 19, 135).

- Les réglages de Bank : `.pair` (une règle : ce qu’elle reconnaît, où elle range, sa note dessous ; `.is-off` barrée quand elle est gardée sans servir), `.fold-t` et `.fold-d` (le titre en or d’un groupe qui se plie et sa phrase), `.groups` (des blocs l’un sous l’autre, séparés d’un filet), `.apart` (un bloc à part sous un filet), et dans un tableau `tr.is-cont` (une ligne qui continue celle du dessus).
- Le kit galerie (`src/gallery.css`) : ce qu’une appli qui montre les galeries d’un photographe à ses clients dessine, repris de Selecta tel qu’il le dessinait (rien ne bouge sur ses pages, captures avant et après) : sa page (`.page`) et sa page de connexion (`.auth-page`), les galeries en attente, l’erreur d’une ligne, l’adresse d’une galerie, un chiffre dans une ligne, les boutons d’une couverture, l’icône discrète d’une barre d’outils, les tuiles à choisir et leur cœur (`.like-btn`, son battement), les photos choisies, l’export d’une sélection, la note d’une cliente et les notes sur les photos, les notifications de la cloche, un curseur entre deux icônes, le pied de page et ses liens de contact, la couverture d’une galerie sans photo. Le cœur prend les tailles des pictogrammes de ds (24 et 32px, au lieu de 26 et 32), et les photos choisies passent en colonne à 1024px comme le reste de ds.
- La vitrine montre le kit galerie : une copie de chaque page de Selecta dessinée par `dist/` (`gallery-*.html`, faites par `scripts/gallery-pages.py`, ses photos remplacées par un fond doré) et une carte « Kit galerie » pour les états que ses données de démonstration n’ont pas. `checks/coverage.js` les parcourt.

## 4.25.0 · 23 novembre 2026

La fenêtre, le choix dans une liste et les réglages passent dans les fichiers communs, et ds reprend ce que Bank et Studio dessinaient encore eux-mêmes.

- `ds.sheet`, `ds.picker` et `ds.pills` (avec leurs pilules), `ds.switch`, `ds.conn`, `ds.conns` et `ds.fields` passent de `ds-tools.js` à `ds.js` (`src/settings.js`), et leurs feuilles (`sheet.css`, `pick.css`, `settings.css`) de `ds-tools.css` à `ds.css` : Selecta et le site les ont aussi. `ds.jobs` (les synchros et leur journal) reste dans les outils. Aucune page ne bouge (captures des quatre applis avant et après). `checks/bundles.js` vérifie la nouvelle répartition, et lit désormais la feuille elle-même : une page ne peut pas lire les règles d’une feuille venue d’une autre adresse, et le contrôle d’avant ne vérifiait rien.
- Les tons d’un mot : `.tone.is-gold` (« en attente », un jour prévu, un cadeau), `.tone.is-ink` (un chiffre parmi d’autres plus discrets), `.tone.is-strong` (le même en gras).
- `a.big-fig-link` : un lien à part sous un grand chiffre (« Ce mois-ci : +2 100 € · −1 830 € »).
- `a.sum-note` : une note sous la ligne d’une carte, lien vers son détail (« fin du mois estimée 412 € → »), `.is-bad` quand il faut verser.
- `h4.sect > .sect-note` : une courte note après un titre de section, dans le texte courant (« +1,2 % à 17h »).
- `.figline` : une ligne de petits chiffres en mono (l’heure dorée).
- `a.link > small` : la seconde ligne d’un lien ; `a.icon-link` : un lien discret d’une seule icône (les profils d’une personne).
- `.row-note` : une courte ligne à part dans une ligne de liste, en petit, avec son ton (« Remboursé 120 € »).
- `.parts` : ce dont un total est fait (l’argent d’un voyage, sorte par sorte), `.is-head`, `.is-sub`, `.is-good`, `.is-ruled`.
- Bank et Studio passent dessus : la page de Bank ne dessine plus qu’une déclaration à elle (34 avant), celle de Studio une (19 avant).

## 4.24.0 · 23 novembre 2026

- Un tap sur la vue déjà ouverte dans la barre des vues d’une appli (`.tabs.is-bar`, l’onglet `aria-selected`) remonte en haut de la page, en douceur sauf si le mouvement est réduit, comme dans les applis d’un téléphone. Rien à faire dans les applis : `ds.js` l’écoute pour toute la page, avant que la page ne redessine ses onglets ; un tap sur une autre vue reste à l’appli. `checks/behaviours.js` le vérifie.

## 4.23.0 · 23 novembre 2026

- `ds.verdict(holder, null, {words: true, text, note, title})` : un verdict encore à venir (un post prévu, pas encore sorti). Son mot en or à la place du chiffre (« Prévu »), sa petite ligne dessous (« dans 5j »), son bord en pointillé pour ne pas le prendre pour un verdict moyen, aussi large que les autres pour que la colonne reste alignée (`.verdict.is-soon`). Studio s’en sert pour la ligne d’un post prévu en haut de la liste d’une modèle, au lieu d’une quatrième case qui passait sur deux lignes sur un téléphone. La vitrine en montre un dans sa fenêtre de liste (X), et `checks/studio.js` le vérifie.

## 4.22.2 · 23 novembre 2026

- Sous un titre souligné (`h4.sect.is-ruled`), juste après lui ou en haut de la liste d’une fenêtre dont le haut finit par lui, la première ligne de `ul.rows` garde sa place au-dessus, comme les suivantes sous leur filet : elle touchait presque le trait (les posts d’une modèle dans Studio). `checks/showcase.js` le mesure.

## 4.22.1 · 23 novembre 2026

Un tableau trié garde sa place, et la vitrine montre tout ce que ds dessine.

- `ds.sortable` : un tableau redessiné après un tri (`onSort`) reste là où on l’avait fait défiler de côté, et le titre de sa colonne garde le focus ; avant, il revenait à gauche (le tableau des modèles de Studio sur un téléphone).
- La vitrine montre chaque pièce de ds : la page de réglages (`settings.html`, ses synchros, ses réglages, ses connexions), une copie de chaque sorte de page du site dessinée par `dist/` (`site-home.html`, `site-event.html`, `site-senegal.html`, `site-events.html`, `site-newsletter.html`, `site-doc.html`, faites par `scripts/site-render.js` et `scripts/site-pages.py`, ses photos remplacées par un fond doré), et une carte « Le reste » pour ce qui n’avait pas encore sa place (l’ancien en-tête, le chargement, les lignes, le dépôt compact, la confirmation, le choix dans une liste…). Le calendrier montre un jour trop plein (« +N ») et une ligne qui compte, l’anneau une catégorie qui dit comment elle bouge et s’ouvre.
- `checks/coverage.js` vérifie que la vitrine montre chaque classe et se sert de chaque fonction de ds.
- `header.top .gear`, que plus aucune appli n’emploie, s’en va : un bouton d’icône garde la hauteur des autres sur un téléphone.

## 4.22.0 · 23 novembre 2026

Le kit mail : un client mail ne lit ni feuille de style ni variable CSS, alors ds écrit ses valeurs en clair.

- `ds-mail.json` : les couleurs de ds pour un mail (la page beige, la carte blanche, son filet doré, l’or, l’encre, le texte, le détail, le pied), ses polices (Georgia et Helvetica, à la place de Gilda et Urbanist qu’un client mail n’a pas), sa largeur (560 px), ses tailles, ses interlignes et ses marges.
- `ds-mail.html` : les morceaux d’un mail à recopier, faits de ces valeurs : la page et sa carte au filet doré, le nom, le titre, un paragraphe, un détail, une étiquette sur une liste, le bouton dessiné par une cellule de tableau pour qu’Outlook lui donne sa couleur et sa place, le pied avec les réseaux et le désabonnement. `checks/mail.js` vérifie qu’ils n’écrivent que les valeurs du kit.
- Selecta reçoit le kit avec ses autres fichiers (`ds-mail-X.json`) : ses deux mails en prennent le bouton, et `MailKitTest` vérifie qu’ils n’écrivent que ses couleurs, à sa largeur.
- Les 23 mails de la newsletter du site gardent leur allure pour l’instant : les passer sur le kit les changerait, à revoir un par un.

## 4.21.0 · 23 novembre 2026

Le kit photo : ce qu’une appli qui reçoit et montre des photos dessine autour d’elles (les galeries de Selecta).

- `.dropzone` et `ds.dropzone` : le cadre en pointillé qui prend les fichiers glissés ou ouvre le choix, doré pendant le glisser (`.is-over`), son bouton d’abord et en travers sur un téléphone ; `.is-compact` pour un petit cadre à côté d’une photo.
- `ds.upload` : une ligne par fichier (`li.upload-row`) avec sa jauge et « Réessayer », trois envois à la fois, la jauge du lot et « 3 sur 12 » (`.upload-total`), la ligne qui s’en va une fois le fichier envoyé.
- Sur une tuile de `.photogrid` : ses boutons sur le voile au survol ou au focus, en barre au pied de la photo sur un écran tactile (`.tile-acts`) ; une case claire dans son coin (`button.box.on-photo`) ; l’anneau doré d’une photo choisie (`.is-pickable.is-picked`) ; la roue au milieu pendant le travail (`.is-busy`) ; une légende au pied (`.tile-caption`). Une photo seule dans son cadre (`.photo-frame`, une couverture).
- `ds.selection` passe dans `ds.js` et choisit aussi des tuiles : une case à cocher ou un bouton `box`, Maj pour toute une plage, la classe de ce qui est choisi au choix (`cls`).
- `ds.photogrid({layoutKey, layouts})` retient la disposition (grille ou mosaïque) sur l’appareil et tient son interrupteur à jour.
- `ds.images.renew()` : une image signée qui a expiré redemande son adresse, avec toutes celles du même moment, et la remet en place sans recharger la page ; deux essais au plus.
- `.thumb-x` : la croix qui retire une vignette, dans son coin et de la taille du doigt sur un téléphone ou une tablette, un petit rond à côté sur un ordinateur, avec la croix du sprite.
- La barre de la visionneuse avec ses outils (`.viewer-bar.is-tools`, `.viewer-tools`, `.viewer-name`, `.viewer-hint`).
- Selecta passe ses deux dépôts, ses envois, ses tuiles, ses cases, son anneau, sa couverture, sa croix, la barre de sa visionneuse, sa disposition retenue et ses adresses d’images dessus : sa feuille de style dessine 130 déclarations elle-même au lieu de 240.

## 4.20.0 · 23 novembre 2026

Les gestes que chaque appli écrivait pour elle : annuler, chercher, filtrer, cocher, copier, ouvrir, une fenêtre sous un bouton, arriver et partir.

- `ds.toast({key})` : une bulle par sujet ; la suivante avec la même clé change celle qui est là (l’attente devient sa réponse) au lieu de s’empiler.
- `ds.undo({undo, redo, run, key})` : annuler et rétablir les changements de la page. Ctrl+Z (⌘Z), Ctrl+Maj+Z ou Ctrl+Y, sauf dans un champ ; les deux boutons, grisés quand ils n’ont rien à faire, disent ce qu’ils feraient ; « Annuler » puis « Rétablir » dans la bulle. L’appli ne fait que l’appel au serveur.
- `ds.optimistic(id, {change, save, revert})` : une case cochée à l’instant, enregistrée ensuite, qui revient si le serveur refuse ; une à la fois par élément.
- `ds.copy(texte)` et les boutons `[data-copy]` : copié dans le presse-papiers, « Copié » dans la bulle.
- `ds.openAll(adresses, {ask})` : chaque lien dans son onglet ; au-delà de dix la page demande d’abord, et les onglets que le navigateur bloque sont comptés et dits.
- `ds.pop(bouton, panneau)`, `.pop`, `.pop-panel`, `.pop-head`, `.pop-foot` et `.pop-count` : une fenêtre sous un bouton de la barre du haut, fermée par un clic ailleurs ou Échap (le focus revient au bouton), son chiffre « 99+ » au plus (`ds.pop.count`).
- `ds.enter` et `ds.leave` : un élément qui arrive d’un peu plus haut ou une tuile qui s’efface en rétrécissant, à la durée du thème ; rien ne bouge quand l’appareil demande moins de mouvement.
- `ds.redraw(holder, signature, build)` : redessiner seulement si ce qu’on montre a changé, en gardant le défilement et le focus.
- `ds.highlight` (les mots cherchés allumés, `mark.hit`), `ds.suggest` (« Vouliez-vous dire… », le mot le plus proche) et `ds.text.exact`.
- `ds.query` : le langage de recherche de Bank, pour toute liste (mots, « phrases », -sans, OU, parenthèses, champ:, montants, dates) ; Bank lui donne ses champs, et ses cas de test vérifient toujours qu’il dit la même chose que le serveur.
- `ds.filters` (le panneau de filtres : « Tout », l’œil « Seulement », retenu sur l’appareil, et ses lignes en HTML) et `ds.filterChips` (les filtres en cours en pastilles dorées, « Tout effacer », `.filter-chips`).
- Bank passe son annulation, sa bulle, sa recherche, son surlignage, son « vouliez-vous dire », son panneau de filtres et ses filtres en cours dessus ; Studio ses cases, ses onglets ouverts d’un coup, sa fenêtre des posts et ses filtres ; Selecta sa cloche, sa copie et ses tuiles qui partent : sa feuille de style dessine 240 déclarations elle-même au lieu de 267.
- Page vitrine : « Gestes ».

## 4.19.0 · 23 novembre 2026

Les titres, la tête d’une page, les listes et les champs que chaque appli dessinait pour elle.

- Les titres : `.title-1` (le titre d’une page), `.title-2` (une section), `.title-3` (un bloc), dans la police, la graisse et l’espacement des titres du thème, et `.is-caps` pour l’un d’eux en capitales. La tête d’une page (`.page-head`) : son petit mot doré au-dessus (`.eyebrow`), son titre, ce qu’elle fait à droite sur un ordinateur ; une phrase dessous à la largeur de lecture (`.lede`). Les trois espaces qui grandissent d’un cran sur un ordinateur (`--space-md`, `--space-lg`, `--space-xl`) sont ceux de ds.
- Les champs hors d’une page de réglages : `.field-group` (le libellé, le champ sur toute la largeur, la ligne dessous), `.card.is-form` (un formulaire à la largeur de lecture), `.field-row` (un champ et ses boutons sur une ligne, en colonne sur un téléphone), `.check` et `.check-hint` (une case et ses mots, à hauteur de doigt), `fieldset.checks`, `.field-pair` (« du … au … »), `.pager` (les pages plus récentes et plus anciennes).
- Un bouton qui reste enfoncé (`.btn[aria-pressed="true"]`, un filtre) : plein d’or, par-dessus `is-act`. Un champ qu’on ne peut pas changer est grisé ; une zone de texte ne grandit que vers le bas. Un champ dans la barre de la visionneuse s’écrit clair sur le voile sombre.
- `ds.rows` : des lignes qu’on ouvre d’un clic n’importe où (sauf sur ce qu’elles contiennent d’autre à cliquer), d’Entrée ou d’Espace. `ds.password` : « Afficher » et « Générer » pour un mot de passe. `ds.autosave` : un champ qui s’enregistre quand on le quitte, s’il a changé, sa ligne dessous en rouge si ça n’a pas marché ; il envoie tout de suite ce que le champ contient, même si la page y montre aussitôt autre chose, et jamais deux fois le même texte.
- Les totaux d’une carte (`.sum-head`, `.sum-line`, `.sum-link`, une banque et ses comptes), le total d’une section (`h4.sect > .sect-sum`), une carte en barre (`.card.is-bar`), un pli en tête de section (`details.fold.is-lead`).
- Un tableau groupé par jour : `tr.tbl-group`, sa tête (`.tbl-group-head`) et son total (`.tbl-group-sum`), en cartes aussi. Les lignes : le libellé de la banque (`.row-label`), une note (`.row-note`), une vignette (`.row-thumb`), une liste dans une liste (`ul.rows.is-tree`).
- Bank passe ses cartes de banques, ses jours d’opérations, ses libellés, ses notes et ses dates dessus ; Studio ses lignes de mois (`ds.rows`) et ses réglages (`ds.switch`, `ds.conns`, `ds.fields`) ; Selecta ses titres, ses formulaires, ses cases, ses plis, ses notes (`ds.autosave`) et ses mots de passe (`ds.password`) : sa feuille de style dessine 267 déclarations elle-même au lieu de 370.
- Page vitrine : « Titres, listes et champs ».

## 4.18.0 · 23 novembre 2026

Les constructeurs : ce que ds dessine mais que chaque appli écrivait à la main, balisage compris.

- `ds.card` : une carte, son icône, son titre, ses outils à droite (un choix de période, des onglets) qui ne la plient jamais, pliée et retenue sous une clé ; une carte pliée cache ses outils.
- `ds.tile`, `ds.tiles` et `ds.tile.html` : une tuile complète, son libellé et sa pastille, son chiffre, sa variation dans son ton, ce qui se dessine dessous, sa note ou son lien.
- `ds.tabs` : des onglets, ceux de la barre d’une appli (une icône, son mot) ou ceux qui défilent de côté et gardent leur place ; les flèches, Début et Fin vont de l’un à l’autre.
- `ds.meter` et `ds.legend` (et leurs `.html`) : une jauge et la légende dessous.
- `.stats` et `.stat` : quelques chiffres en ligne, sans boîte (la sélection de Selecta) ; `.tile-list` : une petite liste dans une tuile (les paliers de Studio).
- `ds.median`, `ds.mean`, `ds.verdict.level` (les seuils du verdict, 1,2 et 0,8), `ds.ico.html`, `ds.busy.expect` et `ds.busy.remember` (le travail qu’a pris le dernier chargement).
- `ds.seek` prend aussi un élément et `{block: "center"}` ; `ds.route.go(…, {push: true})` fait un pas d’historique que la page suit.
- Le retour après la connexion ouvre aussi une autre page de l’appli (les réglages de Studio).
- Les tons d’un tableau : `.is-mid` et `.is-faint` (« jamais ») ; `.tone.is-faint` ; `.pip.is-ringed` sur une photo.
- Page vitrine : « Constructeurs ».

## 4.17.0 · 23 novembre 2026

Les petits outils que chaque appli avait écrits pour elle (l’audit du 23 novembre) : une seule copie, dans `ds.js`.

- `ds.text` : `fold` (accents et majuscules à part), `matches` (tous les mots d’une recherche), `compare` (l’ordre de la langue de la page, « Élodie » avec les E, « 10 » après « 9 »), `slug`. Le sélecteur et le tri des tableaux s’en servent.
- Les mots : `ds.plural`, `ds.count` (« 3 opérations »), `ds.list` (« Léa, Irina et Zoé »), `ds.duration` (« 1 an et 3 mois »), `ds.every` (« toutes les 2h »), `ds.since` (« 2h05 »), et deux styles pour `ds.date` : `"relative"` (« dans 3 jours », « hier ») et `"heading"` (« Vendredi 6 novembre » au-dessus de ses lignes).
- Les jours : `ds.day.addMonths`, `ds.day.monthEnd`, `ds.day.diff`, que le choix de dates utilise aussi.
- La mémoire de l’appareil : `ds.store.get` et `ds.store.set` (en JSON, sans jamais casser dans une fenêtre privée) ; `ds.periodPick` retient son choix avec `key` et le relit avec `ds.periodPick.stored`.
- `ds.poll` relit tant que la page est vue (jamais deux fois en même temps, de nouveau dès qu’on revient) ; `ds.onSeen` quand on revient sur la page.
- `ds.boot` pilote l’écran du premier chargement : ce qu’il lit, son fondu, son échec et son « Réessayer ».
- `ds.ext` : un lien vers un autre site, seulement en https ; `ds.h` laisse tomber une adresse qui lancerait un script.
- Les tons hors des tableaux et des tuiles (`.tone.is-good`, `is-bad`, `is-mid`) et une variation signée dans son ton (`.delta`, `ds.delta`), « ±0 » sans ton.
- `.note` suit la taille de son thème (14 px en Vitrine) ; `.note.is-faint` est plus discrète encore. Les petites phrases grises de Selecta passent dessus.
- Page vitrine : « Petits outils ».

## 4.16.0 · 23 novembre 2026

Les dernières pièces génériques que les applis dessinaient encore elles-mêmes.

- Un tableau peut avoir une ligne de groupes de colonnes au-dessus de ses titres (`.tbl thead tr.is-group`) : plus discrète, un trait continu dessous sur toutes les colonnes sauf la première, les titres un peu plus bas. Le tableau des modèles de Studio l’utilise ; son tri passe entièrement par celui du design system (la flèche garde sa place, son anneau de focus est celui de partout).
- Nouveau `.field-label` : le libellé au-dessus d’un champ, dans les petites capitales du thème (`--field-label-size`, 14 px en Vitrine). La connexion de Selecta l’utilise.
- Les notes d’un client sur une photo et les photos en cours d’envoi de Selecta sont des lignes-cartes du design system (`ul.rows.is-cards`).
- Une ligne-carte qui s’ouvre et dont le titre est un lien s’ouvre d’un clic n’importe où sur la carte (`ul.rows.is-cards > li.is-link`, `.row-title > a`) ; ce qu’elle contient d’autre qu’on clique (un pli, un autre lien) reste au-dessus. La page des notifications de Selecta passe sur ces lignes : un point doré pour ce qui n’est pas lu, le détail et l’heure sous le titre, comme l’activité d’une galerie.
- Page vitrine : la ligne de groupes dans le tableau serré, un libellé de champ, une ligne-carte qui s’ouvre.

## 4.15.0 · 23 novembre 2026

Les pièces génériques qu’une seule appli dessinait passent dans le design system, pour que les outils à venir les reprennent (la règle a changé : une pièce générique y va même si une seule appli s’en sert).

- Nouveau `.big-fig` : un grand chiffre mis en avant, seul sur sa ligne et centré, sa petite étiquette au-dessus (`.big-fig-label`), le chiffre en or (`.big-fig-value`), ce qu’il représente dessous (`.big-fig-note`). En Atelier en Archivo gras (le total de tous les comptes de Bank), en Vitrine en Gilda fin et très grand (le prix d’un workshop sur le site, dont les classes `.price-amount` et `.price-period` disparaissent).
- L’aide d’une recherche : un « i » à côté de la croix (`.search-field.has-help`, `.search-info`, `.search-help`), qui montre au survol ce que la recherche comprend et reste ouvert sur un clic ; `ds.js` l’ouvre, la ferme d’un clic ailleurs ou par Échap. C’était celle de Bank.
- Nouveau `.topbar.is-solid` : la barre du haut sur le fond de la page plutôt que sur une photo, pleine, sans le verre (Selecta).
- Nouveau `.card.is-raised` : une carte parmi d’autres côte à côte, sur le fond plus clair, un peu plus serrée (les banques de Bank).
- Page vitrine : « Pièces génériques ».

## 4.14.0 · 23 novembre 2026

Ce que Bank, Studio et Selecta dessinaient chacun à leur façon est maintenant une seule pièce du design system (le tour des différences du 23 novembre).

- Les lignes de liste : un titre de ligne peut être un lien, gris dans la ligne et doré sous le pointeur (`.row-title > a`) ; les chiffres derrière leur petite icône (likes, réponses, vues) sont une pièce (`.figs`, `.fig`), la même dans une liste, un jour de l’agenda et une fenêtre. Une ligne non lue a son point doré et son titre en gras (`li.is-unread`), une ligne en cours son point qui respire (`li.is-live`) ; une ligne-carte qui s’ouvre s’éclaire sous le pointeur (`ul.rows.is-cards > li.is-link`). Le montant d’une ligne-carte passe en chiffres à chasse fixe, comme celui des autres lignes.
- Les lignes et les paires clé/valeur (`.facts`) passent de `ds-tools.css` à `ds.css` : Selecta les a aussi.
- Nouveau `.go-link` : le lien « vers », jumeau du lien retour, ses mots puis une flèche qui avance (« Tout Patreon Alexis → », « Voir la commande ↗ », « Tout l’historique »).
- Nouveau `a.link` : un lien dans le texte (une personne, un jour, une opération liée), dans la couleur de ses mots, doré sous le pointeur.
- Nouveau `button.box` : la case qu’un clic enregistre (le Planning de Studio), dessinée comme les cases à cocher, dorée une fois cochée (`aria-pressed`).
- Nouveau `.tbl.is-dense` : un tableau serré de chiffres (les modèles de Studio, ses mois), ses cellules en chiffres discrets, sa colonne de noms (`.tbl-name`) dans la police du texte.
- `ds.date(jour, "row")` : la date d’une ligne, « 9 nov. » cette année et « 9 nov. 2025 » sinon, dans toutes les listes de Bank et de Studio.
- Page vitrine : « Lignes, liens et cases », toutes ces pièces ensemble.

## 4.13.0 · 23 novembre 2026

Des pièces que Bank et Studio dessinaient eux-mêmes passent dans le design system, et la ligne au-dessus d’une liste est la même partout.

- Nouveau `h4.sect.is-ruled` : le petit titre de section, juste au-dessus d’une liste, avec un trait dessous et son action à sa droite. Studio l’avait recopié sous un autre nom (« Du plus récent au plus ancien », « Derniers posts ») ; le nouveau voyage de Bank y met ses opérations cochées et leur total, à la place d’une petite phrase. Les autres petits titres de Studio (« Payants par palier ») sont le `h4.sect` du design system, identique.
- En Atelier, une carte a un peu moins de place à l’intérieur sur un téléphone : 14 px au lieu de 16 (`--card-pad`), comme Bank le faisait sur son accueil. Les cartes de Studio et des réglages de Bank y passent aussi.
- Le titre d’une carte qui se plie (`.ct.fold`) garde la hauteur d’un contrôle (`--control-h`), qu’il porte un choix de période ou non : l’écart jusqu’au contenu est le même dans chaque carte, et la plier ne fait rien bouger. Pliée (`.card.is-folded`), elle garde 14 px sous son titre. C’était dans Studio, qui ne change pas.
- Nouveau `.acts` : une rangée d’actions sous un bloc, sur une ligne tant qu’elles tiennent ; sur un petit téléphone (480 px), ses boutons se partagent la rangée, aussi larges les uns que les autres. Les liens d’un voyage de Bank l’utilisent, sans changer.
- Page vitrine : la liste dans sa fenêtre a son titre de liste.

## 4.12.0 · 23 novembre 2026

Toutes les fenêtres ont la même taille, et des onglets qui défilent sur le côté sont les mêmes partout.

- Toute fiche (`.sheet`) fait 720 × 640 px sur un ordinateur (nouveaux jetons `--sheet-w` et `--sheet-h`, qui remplacent `--sheet-list-h`), 86 % de la hauteur de l’écran au plus, et 88 % de sa hauteur sur un téléphone, quoi qu’elle montre : choisir des dates, un onglet ou une liste plus courte ne la fait plus bouger, elle défile à l’intérieur. Avant, une fiche faisait 560 px de large et la hauteur de ce qu’elle montrait. La petite fenêtre qui pose une question (`ds.confirm`) ne change pas.
- Une fiche qui montre une liste (`.sheet.is-list`) garde ses actions (`.sheet-acts`) en bas, toujours en vue, après sa liste qui défile : le nouveau voyage de Bank, son bouton « Enregistrer ».
- Nouveau `.tabs.is-scroll` : des onglets qui restent sur une ligne et défilent sur le côté quand ils ne tiennent pas (un téléphone), un peu plus serrés à partir d’un portable (1280 px). Ce sont ceux que Studio dessinait lui-même en haut de l’analyse.
- `ds.periodPick` prend l’option `tabs` (`.periodpick.is-tabs`) : sur un téléphone, il garde ses onglets, ceux qui défilent, au lieu du menu, et amène le choisi en vue. Sans elle rien ne change : les périodes de Bank gardent leur menu sur un téléphone.
- Page vitrine : la liste dans sa fenêtre a ses quatre réseaux en onglets qui défilent ; `checks/showcase.js` vérifie, sur un téléphone, les onglets à la place du menu, sur une ligne dans la fenêtre, et le dernier choisi en vue.

## 4.11.1 · 22 novembre 2026

Une fenêtre qui montre une liste est moins haute sur un ordinateur.

- `.sheet.is-list` fait 640 px de haut au plus (nouveau jeton `--sheet-list-h`), au lieu de 86 % de l’écran : sur un écran de 900 px, 640 au lieu de 774, la place de six posts sous le haut de la fenêtre dans Studio. Un écran plus petit garde 86 % de sa hauteur au plus ; un téléphone ne change pas (88 %).
- `checks/showcase.js` vérifie les 640 px sur un ordinateur.

## 4.11.0 · 22 novembre 2026

Une fenêtre qui montre une liste garde sa taille : changer d’onglet ne la fait plus grandir ni rétrécir.

- Nouveau `.sheet.is-list` : une fiche (`ds.sheet`) qui montre une liste, comme les posts d’une personne réseau par réseau dans Studio. Sur un ordinateur, elle fait 720 px de large (`--read-l`) au lieu de 560, et toute sa hauteur (86 % de l’écran) dès qu’elle s’ouvre ; sur un téléphone, toute la largeur et 88 % de la hauteur. Son haut (`.sheet-head` : la ligne, le titre, les onglets, les chiffres) reste en place, seule sa liste (`.sheet-list`) défile dessous, jusqu’aux bords de la fenêtre ; la croix reste dans son coin.
- La fiche d’une opération de Bank, un formulaire, ne change pas : 560 px, et la hauteur de ce qu’elle montre.
- `ds.sheet` dit ce qu’il rend aussi : `el` (le voile) et `panel` (sa `.sheet-panel`).
- Page vitrine : « Une liste dans sa fenêtre », 24 posts, 3 ou 1 selon le réseau ; `checks/showcase.js` vérifie, sur un ordinateur et un téléphone, que la hauteur ne bouge pas et que le haut reste quand la liste défile.

## 4.10.0 · 22 novembre 2026

Les pictogrammes du site en trois tailles, comme les icônes en quatre : 24, 32 et 48 px.

- Nouveaux jetons `--picto-s` (24 px), `--picto-m` (32 px) et `--picto-l` (48 px), pour ce qui est plus grand qu’une icône.
- 48 px : un point fort et le contact d’un événement, l’épingle d’un lieu (40 avant), l’icône du bandeau d’inscription (40 avant ; 32 px sous 1024 px, comme avant).
- 32 px : la destination d’un lieu ; les réseaux de l’accueil (34 avant, 30 sur tablette).
- 24 px : le transport et ce qu’un voyage comprend ; les réseaux de l’accueil sur un téléphone (28 avant) et couché (24).
- Seul le téléphone couché (80 px, l’avertissement du mode paysage) reste une illustration à part ; `checks/bundles.js` le nomme et refuse tout autre pictogramme en pixels.

## 4.9.1 · 22 novembre 2026

Les icônes du kit du site que 4.9.0 n’avait pas vues (leur taille était écrite sur une classe à elles, pas sur `.ico`), et les dernières icônes à 1 px de leurs mots.

- Sur l’échelle : la flèche « défiler » de l’accueil (20 et 16 px, déjà sur l’échelle, maintenant par ses jetons), l’icône d’un grand bouton de l’accueil (20 px, 18 → 16 px sur tablette), celle d’un bandeau des réseaux et celle du lien d’un organisateur ou d’un modèle (18 → 16 px), celle d’un point fort d’une carte d’événement (14 px).
- Les grands pictogrammes du site (24 à 80 px : un point fort, un lieu, un contact, les réseaux de l’accueil, le téléphone couché) restent à leur taille en attendant une décision ; le contrôle les nomme un par un.
- `checks/bundles.js` voit aussi une icône nommée par sa classe (`-icon`, `-arrow`), plus seulement `.ico` et `svg`.
- En Vitrine, l’icône d’une méta de carte (`.card-meta svg`) monte de 0,06em, sur le milieu de ses capitales (elle était 0,6 à 1 px trop bas, sur un téléphone surtout).
- La coche du bandeau, une fois les sources lues (`.busy-ok`), monte de 0,1em, sur le milieu des capitales du nom de l’appli (1,1 px trop bas).
- En Atelier, l’icône d’un message durable (`.msg .ico`) est au milieu de sa première ligne (`--msg-icon-top` la calcule), plus 2 px sous son haut : elle était 0,6 à 0,9 px trop haut.
- Page vitrine : les flèches des périodes et les marques des messages sont celles de la planche, plus des caractères tapés ; la grille des icônes les montre à 20 px.

## 4.9.0 · 22 novembre 2026

Les icônes en quatre tailles, et aucune autre, dans ds comme dans les applis : 12, 14, 16 et 20 px. Jusqu’ici, ds n’en nommait que deux (12 et 16) et ses composants en écrivaient neuf autres en pixels (de 11 à 20).

- Nouveau jeton `--ico-l` (20 px) : les onglets de la barre, les icônes de la barre du haut, les infos d’un événement. Avec `--ico-s` (12 px), `--ico-sm` (14 px, depuis 4.8.0) et `--ico-m` (16 px).
- Chaque icône de ds passe sur la taille la plus proche : la coche du bandeau de 11 à 12, l’action d’un message, l’état des sources et le bouton « plus » des filtres de 13 à 14, le bouton « seulement » des filtres de 15 à 16, la poignée pour déplacer et l’icône d’une méta de carte de 18 à 16, les onglets de la barre de 19 à 20, les icônes de la barre du haut de 18 à 20.
- L’icône d’un message durable (`--msg-icon`) prend la même échelle : 14 px en Atelier, 20 px en Vitrine (24 avant).
- `checks/bundles.js` le vérifie : quatre tailles et pas une de plus, aucune icône en pixels.

## 4.8.0 · 22 novembre 2026

Ce que deux applis dessinaient chacune de leur côté, ou ce qui manquait à une pièce déjà là.

- Ce qu’on enregistre ou qu’on travaille (`.is-busy`) passe en retrait avec un nouveau jeton, `--o-busy` (0,5) : la ligne d’un tableau (`.tbl tr.is-busy`) ou d’une liste (`ul.rows > li.is-busy`) en entier, la photo d’une tuile ou d’une couverture (`.is-busy > img`). Bank l’utilise pour la ligne qu’il enregistre, Selecta pour la photo qu’il envoie.
- Le lien d’une ligne (`a.row-link`) garde le texte de sa ligne partout, plus seulement dans une tuile : dans un tableau, dans une liste.
- Nouveau `.tbl-wrap.is-card` : un tableau dans une carte à lui (les listes de Selecta), avec le cadre et l’ombre d’une carte, ses titres sur le bandeau (`--band`), des cases plus aérées et sans trait sous la dernière ligne. Sur un téléphone, ses lignes deviennent des cartes posées sur la page, sans le cadre.
- La ligne d’un tableau sous le pointeur prend `--row-lit` : la touche d’encre d’avant en Atelier, le bandeau en Vitrine. En Vitrine, le nom d’une ligne (`.tbl-main`) garde le poids de son texte.
- Un titre qui trie garde la place de sa flèche, même quand ce n’est pas lui qui trie : les colonnes ne bougent plus quand on change de tri. Au-dessus de chiffres (`th.is-num`), la flèche passe devant le titre, qui reste aligné sur eux.
- Nouveau `ul.rows.is-sub` : des lignes sous une ligne (les cours d’une personne dans Studio), séparées par un trait pointillé, plus serrées, leur titre plus petit et plus discret.
- Une ligne vide dans une liste (`li.empty-note`) a la hauteur des lignes.
- Nouveau `.folds` : des sections pliantes (`details.fold`) l’une sous l’autre, un trait entre elles et de la place autour de chaque titre (les règles de Bank, par qui les a faites).
- Réglages : la ligne d’une connexion en échec (`.conn .det.is-bad`) est en rouge, comme le résumé d’une synchro.
- Nouveau jeton d’icône `--ico-sm` (14 px), entre `--ico-s` (12 px) et `--ico-m` (16 px) : à côté d’une ligne de petit texte.

## 4.7.0 · 22 novembre 2026

Un seul style pour toute liste qui s’ouvre : le cadre et le fond d’un champ, le chevron fin du sprite à droite.

- Un menu (`select`) perd la flèche que chaque navigateur dessine à sa façon : il prend le chevron du sprite (`--chev-faint`, dans le gris discret de chaque thème).
- La pastille (`.pill`) prend le cadre et le fond d’un champ, son texte en encre, et le même chevron à la place du « ▾ » écrit ; allumée (`.is-on`), son chevron est doré.
- Nouveau `.combo` : une liste dont on cherche les choix (`ds.picker` dessous, ouvert par lui), qui dit son choix, du même style. `.is-empty` quand rien n’est choisi (le « À classer » de Bank, en tirets dorés), `.is-compact` dans les lignes d’une liste serrée. Bank y passe sa catégorie et son voyage.
- Le chevron du titre de période passe de 12 à 16 px : à côté d’un titre de 28 px, il se voyait à peine.
- `--chev` : le chevron du sprite en masque, pour qui veut dessiner une liste qui s’ouvre.

## 4.6.0 · 22 novembre 2026

Les icônes au milieu de leurs mots, partout où l’audit du 22 novembre en a trouvé de travers (mesuré dans Chromium, à 375 et 1280 px, avant et après).

- En Vitrine, l’icône d’un bouton est montée sur le milieu de ses capitales (elle était 0,9 px trop bas), et la roue d’un bouton qui travaille monte de 0,06em au lieu de 0,1em (4.5.1 la mettait 0,5 px trop haut).
- En Atelier, l’icône et la pastille d’un titre de carte (`.ct`) sont sur le milieu de ses capitales (0,9 px trop bas), sauf sur un titre rapetissé pour tenir (`ct-fit-2`, `ct-fit-3`).
- Le chevron d’une section pliante ouverte (`details.fold`, `.ct.fold`) est sur le milieu de son titre : son V était 2 à 3 px trop bas.
- Le titre d’une période (`.periodtitle`) prend le chevron du sprite (`<svg class="ico caret"><use href="#i-chevron-down"/></svg>`), petit et au milieu du titre (monté de 0,075em en Vitrine, de 0,06em sur un téléphone en Atelier) ; `ds.calendar` le dessine. Un « ▾ » en texte, qu’aucune police de ds ne dessine, reste possible et se met lui aussi au milieu.
- Tableaux : en Atelier, la flèche de tri est sur le milieu des capitales ; la case de l’en-tête est au milieu des titres (elle était en bas), celle d’une ligne au milieu de la ligne sur un ordinateur (les cartes d’un téléphone l’avaient déjà).
- En Vitrine, le chevron du titre du calendrier (`.dp-title.is-zoom`) est sur le milieu de ses capitales.
- La pastille d’une légende (`.chart-split-legend`, `.chart-bars-legend`) est au milieu des mots, plus sur leur ligne de base.
- Le nom d’une fiche (`.sheet-t`) passe de 22 à 28 px, la taille de son montant : à côté de lui, ses boutons carrés (renommer, voir) paraissaient plus gros que lui.
- `ds.picker` : une recherche qui s’ouvre par son bouton (`opener`) ferme celle qui était ouverte, une seule à la fois (dans la fiche de Bank, la catégorie et le voyage).
- Pages d’événement : l’icône d’une ligne d’infos (`.info-list`) est au milieu de sa première ligne, et le point entre deux capitales (`.highlight-separator`) au milieu d’elles.

## 4.5.1 · 22 novembre 2026

- En Vitrine, la roue d’un bouton qui travaille (`.btn.is-busy`) est centrée sur ses capitales : elle était 1,4 px trop bas, parce que des mots en capitales n’ont rien sous leur ligne de base. Rien ne change en Atelier.

## 4.5.0 · 21 novembre 2026

Une liste vide, pour toutes les applis.

- `.empty-note` passe des outils (`ds-tools.css`) au socle (`ds.css`) : Selecta et le site peuvent s’en servir.
- `.empty-note.is-box`, une case vide encadrée de tirets, quand elle tient la place de tout un bloc (aucune galerie pour l’instant, une carte qui se charge) : Studio et Selecta dessinaient chacun la leur.
- La vitrine montre une liste vide, simple et encadrée.

## 4.4.0 · 21 novembre 2026

D’autres pièces que Bank et Studio dessinaient eux-mêmes.

- `.note`, une courte phrase sous un bloc, plus discrète que le texte : ce qu’un chiffre veut dire, d’où il vient. La vitrine l’employait déjà sans qu’elle soit dessinée.
- Des lignes en petites cartes, `ul.rows.is-cards` (un voyage et ce qu’il contient) : chacune sur le fond plus clair, à part de la suivante, son nom et son chiffre d’un cran plus grands.
- Un titre au-dessus d’un groupe de lignes, dans la liste, `li.rows-head` (une année au-dessus de ses voyages) : en petites capitales, sans le trait des lignes, ce que le groupe fait à sa droite.
- La vitrine montre des lignes en cartes sous leur titre.

## 4.3.0 · 21 novembre 2026

Des pièces que Bank et Studio dessinaient chacune de leur côté, maintenant dans le design system. Rien ne change dans Selecta ni sur le site.

- La page d’une appli (Atelier) laisse elle-même la place de l’encoche et de la barre du bas d’un téléphone, et un saut vers une ancre s’arrête sous l’encoche : Bank et Studio l’écrivaient sur leur racine. Les sites publics (Vitrine) gardent leur barre du haut et leur pied de page.
- Une icône avant le titre d’une carte ou d’une section (`.ct > .ico`, `h4.sect > .ico`) : en or, de la taille de ses capitales.
- Ce qui agit sur la ligne d’un titre (un bouton, les flèches d’un mois, des onglets), `.ct-tools` : à droite, dans les mots d’un contrôle plutôt que dans les capitales du titre.
- Les lignes : la deuxième ligne sous le titre d’une ligne (`.row-title small`), petite et pâle ; une ligne faite (`li.is-done`, une tâche cochée, une facture payée), pâlie comme une ligne faite de l’agenda ; une ligne qui ouvre quelque chose (`li.is-link`, ou un titre `a.row-title`), son titre en or sous le pointeur.
- Une ligne de tableau atteinte avec Tab (`tabindex="0"`) a l’anneau de focus en dedans, le long des lignes du tableau.
- La vitrine montre l’icône d’un titre, le bouton sur la ligne d’un titre, la deuxième ligne, la ligne faite et la ligne qui s’ouvre.

## 4.2.1 · 21 novembre 2026

Des listes qui s'ouvrent plus vite, sur téléphone surtout.

- Une date ou un chiffre écrits par `ds.date`, `ds.money`, `ds.number`, `ds.when`, `ds.day`, les graphiques et les journaux prennent un outil de mise en forme fait une fois pour leur langue et leur style, puis gardé : en faire un coûte bien plus que s'en servir, sur Safari surtout. L'onglet Opérations de Bank en faisait 386 à chaque ouverture, il en fait quelques-uns une fois pour toutes. Les modules s'en servent par `ds._.intl(type, langue, options)`.
- Les cases dont le chiffre rapetisse (`.tiles.is-shrink`) : quand une page redessine les siennes, seules celles-là sont mesurées de nouveau, plus toutes celles de la page ; des cases cachées (une autre vue, une carte pliée) attendent de se montrer. Toutes les largeurs se lisent d'un coup avant de rien changer, et la bonne taille se trouve en quelques essais au lieu d'un essai par pixel. Le résultat est le même qu'avant, au pixel près.
- `checks/behaviours.js` vérifie que 300 dates et montants ne font que quelques outils, et que redessiner des cases laisse les autres telles quelles.

## 4.2.0 · 19 novembre 2026

Un jour loin en arrière, en quelques touches.

- `ds.datePick` : le mois écrit entre les flèches est un bouton. Il recule d'un cran : les douze mois de l'année, puis les années. Une année puis un mois choisis là ramènent aux jours : un jour de 2023 est à quatre touches au lieu de trente-six flèches. Les mois (l'onglet « Mois », le saut de mois du calendrier) reculent de même vers les années. La grille qui remplace l'autre grandit ou rétrécit un court instant (`--t-fast`, rien quand le système demande moins de mouvement).
- Au clavier, Échap revient aux jours avant de fermer le choix.

## 4.1.0 · 18 novembre 2026

Choisir d'un clic toutes les lignes d'un groupe.

- `ds.selection` : la ligne d'en-tête d'un groupe (un jour, dans une liste par jour) peut porter une case `.sel-group`. Elle choisit, ou laisse, toutes les lignes qui la suivent jusqu'à l'en-tête suivant, et se montre à moitié cochée quand une partie seulement l'est.

## 4.0.1 · 18 novembre 2026

Le battement d'une chose en cours, pour toutes les applis.

- `@keyframes pulse` passe des outils (`ds-tools.css`) au socle (`ds.css`), que toutes les applis chargent : le point « en direct » d'une galerie de Selecta, qui ne charge pas les outils, n'avait aucun battement.

## 4.0.0 · 18 novembre 2026

Une seule taille de bouton, partout.

- `.btn.is-small` disparaît, avec ses jetons `--btn-s-h`, `--btn-s-px`, `--btn-s-size` et `--btn-s-ls` : chaque bouton d’un thème a la hauteur d’un champ et une seule taille de texte (Atelier : 34px, 13px en 600 ; Vitrine : 45px, 14px). La barre de sélection, les flèches du calendrier et du choix de dates prennent ces boutons-là. Seuls le grand bouton du site (`.is-large`) et le bouton de sa barre du haut gardent leur taille d’appel.
- Un bouton d’icône (`.is-icon`) est un carré aussi haut que les autres boutons : 34px en Atelier au lieu de 32. La pastille d’un menu (`.pill`) a la hauteur et le texte d’un bouton.
- La croix d’un champ de recherche garde sa petite taille, qui fait partie du champ : `--field-btn-h`.
- Une icône posée avant les mots se rapproche du bord de ce qu’elle a de vide dans son dessin : l’écart paraît le même à gauche et à droite (« × Proxi »).
- La vitrine vérifie que champs, menus et boutons ont une seule hauteur, que boutons et menus ont une seule taille de texte et qu’un bouton d’icône est carré, dans les deux thèmes, sur ordinateur et sur téléphone.

## 3.7.0 · 18 novembre 2026

Des pastilles aux coins de tous les boutons.

- `.btn.is-pill` et les actions de `.selbar` gardent leur fond or léger et leur icône, mais prennent les coins de tous les boutons (`--r-m`) au lieu d’être toutes rondes : rien d’autre n’est rond dans les applis. Le jeton `--r-pill` disparaît.
- `.selbar` sur un téléphone : plus rien n’est coupé net. Quand la place manque vraiment, le mot d’une liste finit par « … ». La vitrine donne à ses cartes, sur téléphone, la largeur qu’elles ont dans une appli : « Renommer » y était coupé depuis 3.6.0, la barre posée dans un cadre de plus que dans Bank.
- La pastille sert aussi aux actions d’un compte dans les Réglages (Renommer, Masquer, Supprimer), à celles de la fiche d’une opération (Retirer, Délier, Lier) et aux filtres posés au-dessus d’une liste, et les liens « Aller à » des Réglages (`.jump`) la prennent avec une icône chacun.

## 3.6.0 · 18 novembre 2026

Une barre de sélection plus lisible, des boutons en pastilles et des sous-lignes qu’on déplie dans les filtres.

- `.selbar` : les actions deviennent des pastilles dorées (le fond or léger de `--accent-soft`, le texte et l’icône en or), toutes du même rang, et gardent leur icône sur un petit téléphone. Après le nombre de lignes choisies, leur total (`.selbar-sum`), que la page donne à `ds.selection` par `sum(keys)` (« −128,40 € ») ; vide, il ne prend pas de place.
- `.btn.is-pill` : le même bouton en pastille, pour une rangée d’actions du même rang hors de la barre (les boutons d’un voyage ouvert : Opérations, Modifier, Supprimer) ; `.is-pill.is-danger` sur le fond rouge léger. Ronds dans l’Atelier (`--r-pill`), carrés dans la Vitrine comme ses autres coins.
- Le panneau des filtres (`.side`) : une ligne qui a des lignes sous elle (une catégorie et ses sous-catégories) prend un chevron après son nom (`.filter-more`, `aria-expanded`), qui montre ou cache le `.fsub` qui la suit, en retrait, en plus petit. Fermé par défaut, pour que le panneau reste court ; `ds.js` l’ouvre et le ferme, la page garde l’état quand elle redessine le panneau.
- La vitrine montre la barre avec son total, les pastilles d’un voyage et une catégorie dépliée.

## 3.5.0 · 18 novembre 2026

Un champ de recherche qui s’efface d’un geste.

- `.search-field` : un champ de recherche et sa croix (`<span class="search-field"><input type="search" placeholder="…"><button type="button" class="search-clear" aria-label="Effacer"><svg class="ico"><use href="#i-close"/></svg></button></span>`). La croix n’apparaît que quand le champ n’est pas vide, sur téléphone aussi, où le navigateur n’en dessinait pas ; elle suit le champ même quand la page le vide elle-même (le champ doit avoir un texte d’exemple). Un appui le vide, prévient la page comme une frappe (un évènement `input`) et lui rend le focus. La croix du navigateur, qui n’apparaissait que sur ordinateur, disparaît.
- `ds.picker` : son champ a la même croix ; un appui rend toute la liste.
- La vitrine montre le champ avec sa croix, sous les autres champs.

## 3.4.0 · 14 novembre 2026

La barre de choix de plusieurs lignes, plus claire sur téléphone.

- `.selbar` : le nombre de lignes choisies et une croix pour tout lâcher (`.selbar-x`, `data-sel-clear`) sur la première ligne, puis les actions dans `.selbar-acts`, toutes du même rang, aucune en or (Bank avait son « Renommer » doré à côté du menu des catégories : on croyait devoir le toucher pour changer la catégorie). Sur téléphone, les actions partagent la deuxième ligne, aussi larges ; sur ordinateur, tout tient sur une ligne. « Annuler » en toutes lettres laisse la place à la croix.
- `.btn.is-select` : un bouton qui ouvre une liste (une catégorie, un voyage), `<label class="btn is-select">` avec ses mots, son icône et le `<select>` natif posé dessus, invisible, qui s’ouvre où l’on touche (la roue d’un iPhone) ; le menu porte le nom lu à voix haute.
- La vitrine montre la nouvelle barre (catégorie, nom, voyage) ; `checks/bank.js` vérifie sa mise en page à 390 et à 1280px, et que chaque menu couvre tout son bouton.

## 3.3.1 · 13 novembre 2026

Un seul survol pour tous les boutons de l’Atelier, et des boutons d’en-tête qui se grisent.

- Au survol et à l’appui (`:active`, sur téléphone aussi pendant qu’on touche), chaque bouton de l’Atelier a son icône ou son texte et son bord en or, comme `.btn` : les boutons carrés de l’en-tête, dont le bord restait gris, le bouton d’un message (`.msg .act`, qui passait au gris), les boutons du choix de période (`.periodpop`), la croix de la fiche, la ligne « plus tôt » de l’agenda et l’onglet du tiroir. La croix et l’action d’une bulle et la croix du tiroir, qui n’ont pas de bord, prennent un bord doré tracé à l’intérieur. `is-act`, `is-save` et `is-danger` gardent leur ton, à l’appui comme au survol. La Vitrine ne change pas.
- Un bouton carré de l’en-tête qui n’a rien à faire (`disabled`, comme l’annulation et le rétablissement de Bank quand il n’y a rien à annuler ou à rétablir) reste à sa place mais se grise nettement (`--o-off`), au lieu d’avoir l’air d’un bouton actif, et ne s’allume pas. La vitrine en montre un dans l’en-tête de démonstration.
- `checks/behaviours.js` vérifie, à la souris et au clavier, l’or du survol et de l’appui sur chacun, et le bouton d’en-tête grisé qui ne bouge pas.

## 3.3.0 · 13 novembre 2026

- Kit du site : le nom d’un lieu trop long pour une ligne de téléphone à côté de son code (« Dakar-Blaise Diagne Airport DSS ») se donne en deux formes dans `.location-dest-name` : `.is-long`, le nom entier, à partir de 481px, et `.is-short` (« Dakar Airport ») sur un téléphone ; le code reste sur la même ligne. `checks/site.js` le vérifie à 390 et à 1280px.

## 3.2.0 · 13 novembre 2026

Les boutons faits d’une seule icône, carrés partout, et une case pour dire à quoi sert un choix.

- Un bouton fait d’une seule icône (`.btn.is-icon`) est carré, toujours : sa hauteur suit sa largeur, en petit (`.is-small`) aussi, où il était plus large que haut (34 × 28 pour le crayon de Bank). Une seule taille en Atelier, `--btn-icon-h` (32px), sur téléphone comme sur ordinateur : l’en-tête passait de 32 à 34 sur ordinateur, il reste à 32. En Vitrine, il garde la hauteur des boutons. Les flèches de l’agenda sont aussi hautes que la ligne et aussi larges, au lieu d’être plus hautes que larges.
- Les croix sont celles des icônes, au milieu de leur carré : la fiche (`.sheet-close`), le tiroir des filtres (`.sidehead`) et la bulle (`ds.toast`, qui la dessine elle-même) ne portent plus la lettre « × », qui tombait à côté du milieu. Une page écrit `<svg class="ico"><use href="#i-close"/></svg>` dans le bouton. La croix de la fiche prend la taille d’un bouton icône.
- `ds.confirm({…, check: {label, checked}})` : une case sous le champ ou le texte ; la réponse devient `{value, checked}`, toujours `false` quand on annule.
- `ds.picker(holder, items, {…, check: {label, checked}})` : une case au pied de la liste, toujours visible sous une longue liste ; `onPick(item, {checked})` reçoit son état, `checked()` le lit.
- La vitrine montre le crayon carré de la fiche, la case dans la fenêtre du nom et au pied de la liste des catégories. `checks/behaviours.js` vérifie que chaque bouton icône est carré dans les deux thèmes, son icône au milieu à moins d’un demi-pixel, et les deux cases.

## 3.1.0 · 12 novembre 2026

Les derniers points de l’étude (52, 53 et 54) : des vérifications au clavier et sur téléphone, une page vitrine qui montre tout ce que ds sait faire, des graphiques, un agenda et des synchros lisibles sans la couleur. Rien ne change à l’écran dans les applis.

- Au clavier : `checks/access.js` passe par chaque fenêtre et chaque menu avec Tab, Maj+Tab, Entrée, Espace, Échap et les flèches, le focus revenant où il était : `ds.confirm`, la fiche, la visionneuse, le tiroir du téléphone, le choix de dates, le choix de période, le sélecteur, l’action d’une bulle, le menu du site et ses galeries.
- Sur téléphone : `checks/showcase.js` vérifie qu’à 375px ni `index.html` ni `site.html` ne débordent, dans les deux thèmes, et qu’aucun bouton, champ ou menu n’est coupé. La vitrine débordait de 8px : l’en-tête de démonstration y garde la barre des vues (posée dans l’en-tête au lieu du bas de l’écran) à côté de ses deux boutons, qui sortaient de la colonne ; sur un petit téléphone, la barre y passe désormais sur sa propre ligne, et les bulles prennent la largeur de la colonne.
- La vitrine montre, chacun avec sa vérification : le tiroir des filtres (`ds.drawer`, les filtres déjà là devenus un vrai tiroir), l’état des sources (`ds.status`), les synchros et leur journal (`ds.jobs`), l’adresse après # (`ds.route`, `ds.route.go`, `ds.seek`), le direct du serveur (`ds.stream`), la tête de période stable (`.periodhead.is-steady`), les formats (`ds.date`, `ds.time`, `ds.when`, `ds.ago`, `ds.soon`, `ds.number`, `ds.money`, `ds.percent`, `ds.compact`, `ds.today`) et les avatars (`ds.avatar`) ; la pilule (`ds.pills`) est vérifiée.
- Lisible sans la couleur : chaque graphique (la courbe, les barres, les barres en paires, la carte de chaleur, les petites barres, le donut) dit à un lecteur d’écran ses chiffres en une phrase (le plus haut, le plus bas, le premier, le dernier, le total, les parts), sans rien changer à l’écran ; `summary` la remplace par les mots de la page. Une synchro dit son état en mots (« dernier passage réussi », « en erreur », « en cours », « pas encore passé »), plus seulement par la couleur de sa pastille. Les vues de l’agenda (Mois, Semaine, Liste) suivent ← → Début Fin comme les onglets du choix de dates, en un seul arrêt de Tab.
- La page de réglages est rangée sous `.settings` plutôt que `body.settings` (sans poids ajouté, comme avant), pour que la vitrine puisse y montrer ses synchros.
- `ds.chart.line` prend `floor` : l’échelle descend jusqu’à cette valeur (0 pour un solde), et le niveau `ref` (la marge de Bank) se pose à sa vraie hauteur au-dessus, au lieu d’être le bas de la courbe.
- Sur iPhone et iPad, toucher un champ ne zoome plus la page : le noyau commun ajoute `maximum-scale=1` à la balise viewport, sur iOS seulement (iOS laisse toujours zoomer en pinçant ; Android, lui, ne le laisserait plus). Vérifié pour une page d’appli et pour le site.

## 3.0.0 · 12 novembre 2026

Les noms et les appels, une seule façon partout (points 48 à 51 de l’étude). Rien ne change à l’écran : la page vitrine est la même au pixel près. Pas d’alias : chaque appli renomme ses classes et ses appels dans le commit où elle prend 3.0.0, avec `MIGRATION-3.md`.

- Les états en `is-…`, ou l’attribut aria quand il existe : `.on` des onglets, du choix de dates et de l’onglet du tiroir laisse la place à `aria-pressed`, `aria-selected`, `aria-current` ou `aria-expanded` ; `.active` devient `is-open` (le menu du site) ou `is-on` (ses points de défilement) ; `.open` du tiroir `is-open` ; `.is-active` d’une option du sélecteur `is-focused` ; `.is-sel` du calendrier `is-selected` ; `.visible`, `.hidden`, `.loading`, `.loading-done`, `.gone`, `.failed`, `.off`, `.out` deviennent `is-visible`, `is-hidden`, `is-loading`, `is-loaded`, `is-gone`, `is-failed`, `is-off`, `is-leaving` ; une source en retard est `li.is-late` ; une synchro qui tourne `is-running` ; un champ modifié `is-changed`, un champ refusé `aria-invalid="true"`.
- Les tons en `is-good`, `is-bad`, `is-mid` : le message (`.msg.good`, `.bad`), la case (`.tile.up`, `.down`), son écart (`.d`, `.neg`, `.n` : l’écart sans ton est désormais gris, `is-good` le met en vert), le verdict faible (`is-weak`), le point des sources (`warn`), les points des synchros (`ok`, `bad`, `run`), les lignes du journal (`lwarn`, `lbad`). `ds.minitiles` prend un ton par case (`tone`).
- Des noms longs et uniques : les lignes (`.t`, `.v`, `.v .x`, `.pl`, `.ttl` deviennent `row-date`, `row-value`, `row-sub`, `row-place`, `row-title`), le badge de retard (`late-tag`), une liste vide (`empty-note`), les paires de mots (`.kv` devient `facts`), les cases (`.u`, `.h`, `.d` deviennent `tile-unit`, `tile-note`, `tile-delta`), les trois `.dot` (`status-dot`, `sync-dot`, `scroll-dot`), l’état des sources (`status-name`, `status-state`, `status-every`, `status-detail`, `status-link`), la roue de l’en-tête (`busy-ok`, `busy-share`, `busy-text`), le premier chargement (`boot-title`, `boot-text`, `boot-progress`, `boot-retry`), les croix et les textes en `-x` (`sheet-close`, `toast-close`, `dialog-text`), le journal (`log-line`, `log-time`, `log-text`, `log-empty`), la pilule (`pill-value`), un onglet (`tab-label`), l’onglet du tiroir (`edgetab-label`), l’année d’une période (`periodtitle-year`), les filtres (`filter-pip`, `filter-all`, `filter-only`), l’interrupteur des réglages (`.sw` devient `switch`), le carré d’un filtre (`.sq` devient `.swatch`, sa couleur en `--n`).
- Une seule convention pour les fonctions : `ds.chose(holder, données, options)`. `ds.rank(holder, rows, options)`, `ds.minitiles(holder, items)`, `ds.verdict(holder, ratio, options)`, `ds.avatar(holder, {name, src}, {cls})` dessinent dans holder, ou rendent seulement leur élément sans lui ; `ds.periodPick(holder, options, {value, onPick, label})` ; `ds.picker(holder, items, options)` ; `ds.viewer(holder, items, options)` (holder : la `.viewer` de la page, ou null) ; `ds.drawer(holder, options)` (holder : la mise en page `[data-drawer]`). Les options : `value` pour le choix et `onPick` quand on choisit (`ds.chart.bars` et `ds.chart.donut` quittent `selected` et `pick`, `ds.selection` quitte `onChange`, `ds.calendar` quitte `day`, son `state()` et son `set()` aussi), `format` pour écrire un chiffre (`ds.chart.line` quitte `value` ; `label` y devient `formatDay`), `tip` pour les mots au survol (`ds.chart.heat` et `ds.chart.spark` quittent `title`). Les graphiques prennent aussi un sélecteur pour holder.
- Un deuxième appel sur le même holder rend le même composant, sans en ajouter un second ni rouvrir et refermer aussitôt : `ds.datePick` (à la valeur donnée), `ds.calendar`, `ds.picker`, `ds.periodPick`, `ds.status`, `ds.drawer`, `ds.version`, `ds.newsletter`, en plus de ceux qui le faisaient. Sans holder, rien ne plante.
- `ds.today()` donne le jour de Paris ; `ds.datePick.today` est retiré.
- Les réglages : les anciennes règles des boutons (`.back`, `.reload`, `.jump a`, `button.jl`, `.go`, `button.save`) sont retirées ; `ds.jobs` dessine des boutons de ds (`.btn`, `.is-act` pour « Lancer » et un « Journal » ouvert, trouvés par `[data-job="run"]` et `[data-job="journal"]`) et rend son holder.
- `ds.picker` : `set(items, options)` prend aussi les options avec la liste lue plus tard (`first`, `empty`…) ; avant, elles étaient ignorées, et les banques que la plupart ont n’apparaissaient pas en premier dans les réglages de Bank.
- Nouvelle vérification (`checks/names.js`) : aucun ancien nom dans `dist`, le même composant au deuxième appel, rien ne plante sans holder, `ds.today()`, les nouvelles options, les états dessinés par ds.

## 2.40.0 · 12 novembre 2026

Ce que les migrations des applis vont prendre (points 35 à 47 de l’étude), pour qu’elles se fassent sans toucher ds. Rien ne change dans Bank, Studio et Selecta tant qu’elles ne s’en servent pas ; sur le site, le bouton de la newsletter tourne pendant l’envoi au lieu de pâlir.

- `ds.api` couvre ce que les applis écrivaient à la main : un objet part en JSON, un formulaire (`FormData`, `URLSearchParams`) ou un fichier tels quels, avec le jeton CSRF d’une page Spring (les envois de photos de Selecta) ; `{progress}` suit un envoi, `{keepalive}` le fait survivre à la page, `{headers}` en ajoute. Seule la page de la plateforme pendant un déploiement (502, 503 ou 504 qui n’est pas du JSON) ou l’absence de réponse est prise pour un redémarrage et réessayée : l’erreur JSON d’une appli (le 502 « tool_error » de Studio) est la sienne, tout de suite. Quand les essais s’épuisent, `err.code` dit `restart` ou `offline`, avec des mots. Une erreur garde aussi `err.body`, et son `reason` comme code (Selecta). `{cache}` donne le mode de cache de la lecture (`no-store` par défaut) : avec `default`, une base que le serveur sert avec son ETag et `no-cache` revient en 304 de quelques octets quand elle n’a pas changé (Studio).
- Les chiffres : `ds.number` et `ds.money` prennent `{decimals}`, `{min, max}` (« 12,5 », les prix unitaires de Bank de 2 à 4 décimales) et `{signed}` (« + », et le vrai signe moins) ; `ds.percent(part, {decimals, signed})` écrit « 12 % » ; `ds.time(t, {pad})` l’heure de Paris, « 9h05 » ou « 09h05 » ; `ds.day.hour()` l’heure qu’il est à Paris.
- L’étiquette, `.tag` : un mot court dans un petit cadre, dans sa couleur (`--a`, l’or par défaut) ou un ton (`is-good`, `is-bad`, `is-mid`), pour les sept étiquettes refaites dans Bank et Studio. Selecta prendra `.badge`.
- Les boutons carrés de l’en-tête : `.btn.is-icon` dans `header.top` a l’allure du `.gear` de Bank et Studio (le fond du panneau, une icône discrète qui passe à l’or), 32px sur un petit téléphone ; une nouvelle version (`.newver.is-on`) garde son or.
- Les cases : un nombre de colonnes fixe (`.tiles.is-cols`, `--tile-cols`, `--tile-cols-phone`), une case qui s’ouvre (`.tile.is-link` et son `a.row-link`, comme une ligne), des chiffres qui rapetissent pour se lire en entier jusqu’à 11px, jamais en dessous (`.tiles.is-shrink`, `ds.fitFigures`).
- `ds.foldCard(card, key, {open})` : le titre d’une carte la plie (au clic, à Entrée ou Espace), sans que ce qu’il contient qui agit n’y touche ; l’appareil s’en souvient sous `ds-fold:<key>`, comme d’un `details.fold` ; `ds.seek` rouvre une carte pliée.
- Les onglets prennent aussi des liens (`aria-current`, la langue de Selecta), des boutons radio dans un `<label>` (un réglage) et des icônes seules (`.tabs.is-icons`), pour les deux contrôles segmentés de Selecta.
- Les tableaux reviennent dans `ds.css`, pour les listes de Selecta ; le menu de tri reste caché sur un ordinateur, la règle qui le cache pesant plus que celle des pilules. Leurs comportements (`ds.sortable`, `ds.selection`) restent dans `ds-tools.js`.
- Le site : `ds.newsletter(form, {url, fields, check, sending, done})` dans le kit, une seule façon pour le bandeau des événements et la page newsletter : l’adresse vérifiée, le bouton occupé (`.btn.is-busy`) qui tourne pendant l’envoi, les mots du serveur sous le champ.
- La page vitrine montre l’étiquette, les cases (colonnes, case qui s’ouvre, chiffre qui rapetisse), les onglets en liens, en boutons radio et en icônes, la carte qui se plie par son titre et les boutons carrés de l’en-tête.
- Nouvelles vérifications : `ds.api` (l’erreur JSON d’une appli n’est pas un redémarrage, un formulaire et un fichier tels quels, l’envoi suivi, le refus gardé entier, une lecture inchangée en 304 avec `{cache: "default"}`), les nouveaux formats, `ds.foldCard`, les cases, l’étiquette, les boutons de l’en-tête, les onglets, le menu de tri caché, les tableaux dans `ds.css`, et `ds.newsletter`.

## 2.39.0 · 12 novembre 2026

Des fichiers par appli, et les derniers réglages d’aspect de l’étude (26, 27, 32, 33 et 34). À l’écran : les flèches du calendrier et du choix de dates, quelques grands titres du site, l’espacement des titres réduits sur téléphone, l’accueil sur un écran de 1300px.

- Un fichier « outils » : ce que seuls Bank et Studio dessinent part dans `dist/ds-tools.css` (la pilule et le sélecteur, les périodes, le choix de dates, la poignée, la nouvelle version, la fiche, le panneau de filtres, les lignes, l’état des sources, les classements, les graphiques, le tableau, le calendrier, les réglages) et `dist/ds-tools.js` (ces composants, et `ds.drawer`, `ds.status`, `ds.jobs`, `ds.busy`, `ds.trouble`, désormais dans `src/tools.js`), liés après `ds.css` et `ds.js`. `ds-tools.js` n’a pas de noyau à lui : il prend celui de `ds.js`. L’or d’un choix (`chosen.css`) ferme les deux feuilles. La visionneuse et la grille de photos ne sont plus que dans `ds-photo.js`. Une page de Selecta télécharge 140 Ko au lieu de 445, une page du site 190 au lieu de 270 ; Bank et Studio, 425 au lieu de 445. L’API ne change pas.
- Les icônes, toutes les 214, dans un fichier à elles : `dist/ds-icons.js` met la planche en haut de la page, comme le faisait `ds.js`, au même moment (avant `DOMContentLoaded`), et le navigateur la garde d’une visite à l’autre. Bank et Studio le lient après `ds.js` ; Selecta et le site visent `icons.svg`, sans script. Les flèches ‹ › du calendrier et du choix de dates deviennent les chevrons de la planche. La visionneuse garde ses propres signes : elle tourne aussi sur le site, où la planche n’est pas dans la page.
- Les largeurs d’écran : 480, 768 et 1024px, 769 pour « plus large qu’un téléphone », 1280 pour un très grand écran ; le kit du site seul ajoute le téléphone tenu couché, 956px. La règle de l’accueil à 1376px est ramenée à 1280px.
- Les tailles de texte : les paires presque égales du site fusionnent (40 et 42 en 42, 48 et 52 en 48, 80 et 84 en 80) ; `--fs-40`, `--fs-52` et `--fs-84` sont retirés. Quatre tailles par rôle qui grandissent d’un cran sur ordinateur, venues de Selecta : `--text-md`, `--text-lg`, `--text-xl`, `--text-2xl`. Selecta les prend de ds ; le site s’en sert pour le texte et les titres d’encadré de ses pages d’événement, un téléphone tenu couché gardant le cran du téléphone ; les chiffres des petites cartes de Vitrine aussi.
- Les espacements de lettres en em partout : ceux du site et de Vitrine (`--ls-0-5` à `--ls-8`, en pixels, retirés) deviennent `--ls-031` à `--ls-214`, nommés en millièmes de la taille du texte, chacun donnant à la taille d’ordinateur les pixels d’avant. Sur téléphone, un titre qui rapetisse se resserre avec lui ; un réglage écrit exprès pour le téléphone garde ses pixels.
- Nouvelles vérifications (`checks/bundles.js`) : une page de Selecta (ds.css et ds.js seuls) a la bulle, la fenêtre et le formulaire qui demande, et rien des outils ; une page de Bank a les outils et les 214 icônes, dessinées ; `icons.svg` dessine ses icônes sans script ; les flèches du calendrier et du choix de dates sont les chevrons ; chaque fichier de `src` est dans le bon fichier de `dist` ; les largeurs d’écran de toutes les feuilles.

## 2.38.0 · 12 novembre 2026

Le ménage de l’intérieur : le même code écrit plusieurs fois devient une seule pièce. À l’écran, seulement ce que l’étude annonçait : les roues, les petits carrés, l’espacement des libellés, quelques teintes, la source en retard en jaune, l’onglet choisi en Vitrine.

- Un noyau JavaScript commun, `src/core.js`, en tête de `ds.js`, `ds-photo.js` et `ds-site.js`, chargé une seule fois quand une page en lie plusieurs : la langue et les mots communs, la fabrique d’éléments, le stockage de l’appareil, « moins d’animations », les durées des jetons, la couleur d’un jeton, `ds.h`, `ds.esc`, `ds.ico`, et `ds.day` (les jours de Paris, que le calendrier, les graphiques et le choix de dates partagent ; `ds.datePick.today` reste). Une quarantaine de petites fonctions en double sont retirées des modules ; l’API publique ne change pas.
- Les couches : la fenêtre de `ds.confirm`, la fiche, la visionneuse, le tiroir sur téléphone, le choix de dates ouvert et le menu du site s’empilent dans le noyau. Échap ferme celle du dessus seulement ; Tab tourne dans la fenêtre, la fiche, la visionneuse et le tiroir (qui ne gardait pas le clavier).
- Une seule roue de chargement : les six (le bouton occupé, l’action d’un message, l’en-tête, le premier chargement, la bulle, `.spinner`) sont dessinées par la même règle (`--spin-size`, `--spin-ring`, `--spin-top`) et tournent à la même vitesse dans les deux thèmes, 0,8 s.
- Un seul état « choisi » doré, `src/chosen.css` (la pilule en service, une période du choix de dates, le bouton doré, le jour choisi du calendrier), ses couleurs en jetons ; les onglets dans le choix de dates sont de vrais onglets, un peu plus serrés (`--tab-py`, `--tab-px`).
- Un seul petit carré de couleur, `.swatch` (`--swatch-size`, `.is-open`), et les carrés des filtres, du calendrier, des graphiques, des tuiles et du sélecteur sont celui-là, 10 px partout ; le filtre lit encore `--a`, pour une version. Le sélecteur passe sa couleur par le même `tone()` que les graphiques.
- Un seul point d’or, `.pip` (`--pip-size`), pour le filtre en service, la nouvelle version, la vue qui attend, le rechargement des réglages.
- Les mini-tuiles sont les petites cases : `ds.minitiles` dessine `.tiles.is-compact.is-fit` (la classe `.minitiles` reste pour les règles d’une appli), et les règles à part des mini-tuiles disparaissent.
- Les libellés en capitales prennent tous le même espacement (`--label-ls`) ; un titre de carte trop long se resserre (1 px) puis rapetisse. Les lignes séparées d’un trait (`ul.rows`, un classement, les paires d’une fiche, les tâches, connexions et champs des réglages) sont une seule règle (`--row-py`). La carte et toute sa famille sont dans `card.css`. Le voile (`--veil`) et le verre sur photo (`--glass-blur`) sont des jetons. Le kit du site partage ses deux bandeaux, le champ et le pot de miel de la newsletter, et la tuile photo de ses trois galeries.
- Les teintes calculées une seule fois : `--good-soft`, `--good-line`, `--mid-soft`, `--mid-line` à côté de `--bad-soft` et `--bad-line`, à la même part dans chaque thème (`--soft-mix`, `--line-mix`) ; la teinte d’une couleur d’élément, `--tint-soft` (14 %) ; toutes les couleurs transparentes partent de leur couleur de base (`color-mix`), plus aucun RVB recopié.
- Les jetons qui manquaient : `--s-18`, `--s-28`, `--s-36` (au lieu des calculs), `--page-site` au lieu des six 1200px, les largeurs de lecture (`--read-s`, `--read-m`, `--read-l`, `--read-xl`), les couches `--z-scrim` et `--z-dialog` (une fenêtre passe au-dessus d’une fiche ou de la visionneuse), les flous, `--o-off` et `--o-muted`, `--ico-s` et `--ico-m`, `--touch-target`, `--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left`, `--r-xs`.
- Les choix de Vitrine rangés dans les jetons : les règles Vitrine qui ne posaient que des variables (la fiche, la fenêtre, le tableau, la barre de sélection, le lien retour, le curseur de zoom) sont devenues des jetons des deux thèmes ; les arrondis, durées et ombres sont déclarés dans le bloc Atelier aussi, et les quatre jetons qui n’existaient qu’en Vitrine ont leur valeur Atelier.
- « Attention » en jaune partout : dans l’état des sources, le point et la ligne d’une source en retard prennent `--mid`, et non plus l’or.
- Vitrine : l’onglet choisi a un fond à 18 % d’or (`--tab-on-bg`) ; un choix encadré (« Ce mois ») garde ses 5 %.
- Supprimées, une fois montrées et validées : `.errs`, `.msg .txt small.again`, `.event-card-cta`, et trois règles `[hidden]` en double.
- Les fichiers rangés par rôle : `scripts/build.sh` assemble fondations, marques, contrôles, surfaces, données, pièces publiques, pages, puis l’état choisi ; `shell.css` est découpé (`page.css`, `card.css`, `rows.css`, `msg.css`, `status.css`, `tabs.css`, `avatar.css`), la visionneuse tient dans `viewer.css`, `site.css` devient `public.css`. Les fichiers de `dist` gardent leurs noms et leur contenu.
- Corrigé : depuis 2.37.0, un titre de carte dessiné dans une vue cachée n’était plus ajusté quand la vue s’affichait (le compte facture de Bank pouvait passer sur deux lignes) ; un titre l’est de nouveau dès que sa largeur change.
- Nouvelles vérifications : une seule roue à la même vitesse dans les deux thèmes, les six carrés pareils, les couches (Échap ferme la fenêtre puis la fiche, Tab reste dans chacune), un titre ajusté quand sa vue s’affiche, les mini-tuiles qui sont des petites cases.

## 2.37.0 · 12 novembre 2026

Des corrections, sans rien changer à l’aspect des applis.

- `ds.confirm` garde le clavier : Tab tourne à l’intérieur de la fenêtre, la page derrière ne répond plus tant qu’elle est ouverte (`inert`, les bulles exceptées), son titre la nomme et son texte la décrit pour les lecteurs d’écran, avec des noms propres à chaque fenêtre ; son champ porte le titre comme nom.
- Le kit du site au clavier : la barre cachée et le menu fermé ne se laissent plus atteindre avec Tab (ils passent en `visibility: hidden` une fois partis), ils ne sont plus cachés en permanence aux lecteurs d’écran ; le bouton du menu dit s’il est ouvert (`aria-expanded`, `aria-controls`), l’ouvrir mène le clavier au premier lien, Échap ou le voile le ramènent au bouton.
- Les galeries d’une page d’événement s’ouvrent au clavier : chaque photo se laisse atteindre avec Tab et s’ouvre avec Entrée ou Espace, et se nomme (« Open … »).
- L’ajustement des titres de carte ne mesure plus à chaque changement de la page : seulement quand un titre arrive ou que ce qu’il porte change. Le pourcentage du chargement, la bulle d’une courbe sous la souris ou un journal ouvert ne le déclenchent plus.
- Les bulles : ôtées une fois leur fondu fini (il durait 0,3 s en Vitrine, la bulle partait à 0,2 s), leur compte à rebours attend aussi quand le clavier est dessus, et elles sont lues à voix haute par deux lignes qui restent dans la page dès son chargement.
- « Moins d’animations » respecté partout, par une seule règle dans `tokens.css` : plus aucune durée, ni montée ni zoom au survol, et toutes les animations s’arrêtent, les roues et les pulsations du site comprises ; le site va d’un coup à une partie de la page au lieu d’y glisser.
- Le chargement n’est plus lu en boucle par les lecteurs d’écran : la part qui monte (`.pc`, et `#boot-pc` du premier chargement) reste affichée mais n’est plus lue ; ils entendent les mots de `ds.busy.start` une fois, puis « Chargement terminé » (« Loading done » en anglais).
- `ds.esc(text)` écrit un texte sans danger dans du HTML, et le kit du site reçoit `ds.h` et `ds.esc`, les mêmes que `ds.js`, pour une page qui ne charge que lui : le site s’en sert pour ce qui vient de ses Gists.
- Les quatre jetons que personne n’utilisait sont retirés : `--z-veil`, `--overlay-black-light`, `--overlay-black-lighter`, `--viewer-hover`.
- La règle du pied de page ne vise plus que celui d’une appli (`.wrap > footer`), sur une ligne qui se resserre au lieu de passer à la ligne : Selecta n’a plus à l’annuler, Bank et Studio retirent leurs corrections.
- Quelques plantages évités : `ds.date`, `ds.when`, `ds.ago` et `ds.soon` écrivent « — » pour une date illisible ; un lien du site vers un id comme `#2026` fonctionne ; une photo de galerie sans image n’empêche plus les autres galeries de s’ouvrir ; la visionneuse et la grille de photos chargées deux fois (`ds.js` et `ds-photo.js`) ne s’installent qu’une fois.
- README et CHANGELOG remis d’accord avec le code : signatures (`ds.periodPick`, `ds.calendar`, `ds.picker`, `ds.toast`, `ds.viewer`, `ds.confirm`), noms des paramètres tels qu’ils sont, taille de `ds.js`, test de chaque appli, largeurs 956 et 1376px du site, date de 2.11.0.
- Nouvelles vérifications : un chargement de 3 s entendu au début et à la fin seulement, `ds.h` et `ds.esc` du kit du site, Tab dans `ds.confirm`, le menu du site au clavier, une galerie ouverte avec Entrée, l’ajustement des titres qui ne mesure rien sur un changement de texte, la pause d’une bulle sous le clavier, les roues arrêtées quand l’appareil demande moins d’animations.

## 2.36.0 · 12 novembre 2026

- `ds.chart.donut` : avec `open(key, holder)`, la part choisie ouvre son détail juste sous sa ligne de la légende (holder, vide, que la page remplit tout de suite ou plus tard), et le referme quand on la laisse ou qu’on en choisit une autre. Bank y ouvre les sous-catégories et les opérations d’une catégorie, sous la catégorie elle-même.

## 2.35.1 · 12 novembre 2026

- Sur téléphone, sous un en-tête de période stable, le choix des dates avait la largeur du titre (« Toutes les dates », 180 px environ) : ses boutons se serraient sur trois lignes et ses onglets se chevauchaient. Il reprend la largeur de la carte (jusqu’à 480 px).

## 2.35.0 · 11 novembre 2026

- L’en-tête de période peut rester stable (`.periodhead.is-steady`) : ses flèches gardent leur place quand elles ne mènent nulle part, si bien que choisir une période qui en a ne fait plus descendre le titre ni ce qui suit ; sur téléphone, elles restent sur la ligne du titre. Dans les opérations de Bank, choisir un mois faisait sauter la page de quelques pixels.
- Kit du site : le « Book Now » de la barre du haut s’espace comme les autres boutons du site (2,5 px entre les lettres), et non comme un bouton d’appli (1,68 px).

## 2.34.0 · 11 novembre 2026

- `ds.chart.line` sait dire ce qui est prévu : avec `now` (le jour d’aujourd’hui), la courbe reste pleine jusqu’à lui puis passe en pointillé, sur un fond plus pâle, et un trait fin le marque, son nom au-dessus (`nowLabel`, « aujourd’hui »). Bank y dessine le solde de son compte facture au fil du mois : tel qu’il a été, puis tel qu’il devrait aller, chaque dépense à venir un point à son jour, la marge en pointillé. La vitrine le montre.

## 2.33.0 · 11 novembre 2026

Les petites cases de chiffres avaient deux apparences : chacune dans sa boîte (`.tiles.is-compact`, l’accueil et le compte facture de Bank, Selecta), ou toutes jointes dans une grille au libellé doré (`.minitiles`, les variations d’un cours dans Bank, les moyennes de Studio). Il n’en reste qu’une, celle du reste des pages.

- `.minitiles` : chaque mini-tuile dans sa propre boîte, comme une tuile compacte (même fond, même trait, même arrondi, 8 px entre elles), son libellé en capitales grises au lieu de dorées. Les grandes tuiles (`.tiles`), dont la couleur dit la série, restent jointes.

## 2.32.0 · 11 novembre 2026

- Un titre de carte qui porte quelque chose sur sa ligne (un menu, une période, un bouton, l’heure de lecture) le garde sur cette ligne quand il le peut : ses lettres se resserrent, puis rapetissent (12 px, puis 11 px au plus petit), seulement autant qu’il le faut ; au-delà, ce qu’il porte passe en dessous, comme avant. `ds.js` le refait au chargement, quand la fenêtre change de taille et quand une page redessine ses cartes (`ds.fitTitles()` le demande aussi).
- `ds.calendar` : ce qui dure plusieurs jours (un séjour, un voyage ; `span: {from, to}` sur l’élément de chacun de ses jours) devient dans le mois une seule barre à sa couleur, d’un jour à l’autre, à la même hauteur dans chaque case qu’elle traverse, son titre à son début et au lundi où elle continue, comme dans l’agenda de Google. Sur téléphone, un trait fin sous le numéro du jour.
- `ds.chart.donut` : une ligne de la légende peut porter un mot sous son nom (`note`), en rouge (`tone: "bad"`) ou en vert (`"good"`). Bank y dit ce qui a augmenté par rapport à d’habitude, à la place de sa carte « Ce qui augmente ».
- Les 39 premières icônes, dessinées à la main pour Bank et Studio, prennent le dessin de Lucide sous le même nom (35 ; `list` garde ses coches avec `list-checks`, `sliders` ses deux curseurs avec `settings-2`), comme toutes les autres. Seuls les trois logos de marque (Instagram, Bluesky, X) restent dessinés à la main : Lucide ne dessine plus de marques. Bank et Studio retirent leur propre copie de ces icônes : celles du design system suffisent.
- La visionneuse : ses trois boutons deviennent carrés, dans le verre sombre de son compteur, avec la croix et les flèches des icônes (celles de « ← Home » sur le site), et se remplissent d’or au survol comme les autres boutons du site ; ils restaient ronds, transparents et à peine teintés.
- L’icône de l’avion (`i-plane`, l’onglet Voyages de Bank, la destination des pages d’événement du site) était dessinée de travers : sa queue sortait de l’axe de l’avion. Elle prend le dessin de Lucide, symétrique.

## 2.31.0 · 11 novembre 2026

Bank et Studio choisissaient leurs périodes avec deux composants différents du design system : la pilule venue de Bank (« 12 mois ▾ ») et le choix de période venu de Studio (des onglets, et sur téléphone une liste dorée à sa propre flèche). Il n’en reste qu’un.

- `ds.periodPick` garde ses onglets sur ordinateur et prend la pilule sur téléphone (`label.pill.periodpick-list`), la même que pour un mois ou un tri : « 1 an ▾ » dans Studio comme « 12 mois ▾ » dans Bank. La liste dorée et sa flèche dessinée disparaissent. Dans un titre de carte (`.ct`), il se range à droite comme la pilule.
- Un titre de carte qui replie sa carte lui-même (`.ct.fold[aria-expanded]`, Studio) prend le chevron des sections repliables, au lieu d’un « ▾ » qui se lisait comme une deuxième flèche de menu à côté de la période.
- La vitrine montre une période avec `ds.periodPick` et garde la pilule pour un mois ou un sens.

## 2.30.0 · 11 novembre 2026

- Kit du site, `ds-site.js` : ce que les scripts du site faisaient chacun de leur côté. `ds.json(url)` lit un fichier JSON (les Gists du site), redemandé à chaque visite et une seule fois par page, quel que soit le nombre de scripts qui le demandent : la page Events le lisait deux fois. `ds.ready(...attentes)` ôte l’écran de chargement une fois ces attentes et la photo d’en-tête de la page arrivées, ou en échec ; `ds.photo(src)` et `ds.images(racine)` attendent une photo, ou toutes celles d’une partie de la page. `ds.screens()` fait défiler une page écran par écran (l’accueil) : un point par écran, celui de l’écran affiché allumé, l’invite à descendre, le saut vers un écran nommé dans l’adresse.
- `site.html`, la page du kit dans la vitrine, montre aussi une carte de la liste des événements, deux prix côte à côte, les témoignages et la carte de la newsletter.

## 2.29.0 · 11 novembre 2026

Tout ce qu’alexispaoleschi.com dessinait encore lui-même rejoint le kit du site : le site n’a plus de feuille de style à lui.

- Kit du site : l’accueil (`<body class="home">`, `src/home.css`), la liste des événements (`src/eventslist.css`), la page de la newsletter (`src/newsletter.css`) et le bandeau des témoignages (`src/testimonials.css`), tels quels. Les pièces de la page du Sénégal deviennent des variantes qu’une page d’événement peut prendre : deux prix côte à côte (`.price-display.is-pair`), un second titre de section (`.section-subtitle`, `.session-title`), un encadré lu depuis la gauche (`.info-box.is-left`), deux photos larges (`.gallery-grid-duo`).
- Bandeau photo : la page peut donner sa photo, `style="--hero-photo: url('/chemin/depuis/la/racine.jpg')"` ; les photos du site quittent ainsi ses feuilles de style pour ses pages, où est leur place. Le chemin part de la racine : c’est le fichier du design system qui le lit.

## 2.28.0 · 11 novembre 2026

Ce que les pages d’alexispaoleschi.com partagent entre elles monte ici, dans un kit à part que les applis ne chargent pas, et le site prend les pièces du design system qu’il redessinait encore.

- Le kit du site, `dist/ds-site.css` (40 Ko) et `dist/ds-site.js` (9 Ko) : la base d’une page du site, l’écran de chargement, l’invite à redresser un téléphone couché, le sous-titre et le filet d’or, les pastilles de lien dorées, le lien retour sur la photo d’en-tête, la barre qui apparaît une fois l’en-tête passé et son menu de téléphone, les bandeaux des réseaux et de la newsletter, et les blocs d’une page d’événement (sections, modèles, lieu, accès, programme, tarifs, réservation, FAQ, organisateur, galeries). Le script construit la barre et le lien retour depuis leurs attributs (`<div id="nav">`, `<div id="back-button">`), ouvre et ferme le menu, descend en douceur vers une partie de la page sous la barre, ôte l’écran de chargement (`window.hideLoader()`) et ouvre les galeries dans la visionneuse. Les règles sont celles du site, au pixel près ; les applis n’en voient rien. Les noms qu’une page seule du site utilise autrement changent : le titre d’une galerie d’événement devient `.gallery-heading`, l’animation du plan `map-pulse`.
- Les icônes dans un fichier à part, `dist/icons.svg`, pour une page sans `ds.js` : `<svg class="ico"><use href="ds/icons-2.28.0.svg#i-mail"/></svg>`, sans script, gardé en cache. `ds.icon(nom, classe)` (dans `ds-site.js`) écrit la même chose. Deux icônes de plus, celles du site : `i-users` et `i-leaf`.
- Page document : la page légale d’un site (`body.doc.is-legal`) avec son en-tête centré, ses parties, un mot à retenir (`.doc-notice`), le bloc à signer des deux parties (`.doc-sign` et ses champs) et son pied ; sur papier, chaque page garde 20 mm en haut et en bas.
- `scripts/sync.sh <version> <site> site` copie le kit, la visionneuse seule, les icônes et les polices dans le dossier `ds/` du site.
- `node checks/site.js` vérifie le kit dans un navigateur : la barre et son menu, les liens, le lien retour et son icône, l’écran de chargement, la visionneuse, les icônes du fichier.

## 2.27.0 · 10 novembre 2026

Ce que le site a demandé pour n’écrire plus aucune valeur à la main.

- Bandeau photo entre deux sections (`.hero.is-band`) : 60 % de la hauteur de l’écran (50 % sur téléphone), titre de 64px espacé de 6px (36px sur tablette), une ligne en italique fin dessous ; les bandeaux intermédiaires des pages d’événements du site le prennent. Sur un téléphone, son titre se réduit avec l’écran (de 24 à 36px, lettres espacées de 4px) : son mot le plus long (« PHOTOGRAPHERS ») y tient, alors qu’il débordait de l’écran.
- Tailles de texte du site : `--fs-26`, `--fs-32`, `--fs-40`, `--fs-42`, `--fs-48`, `--fs-52`, `--fs-64`, `--fs-80`, `--fs-104` (ses titres de galerie et d’encadré, son nom sur l’accueil, ses prix).
- Interlignes : `--lh-relaxed` (1,6, les notes du site) et `--lh-airy` (2, son texte courant ; `--text-lh` de Vitrine le prend).
- Espacement de lettres `--ls-5`.
- Durées : `--t-slow` (0,4 s en Atelier, 0,5 s en Vitrine) et `--t-loop` (2 s, un tour d’une animation qui boucle : une pastille qui rebondit, une flèche qui invite à défiler).

## 2.26.0 · 10 novembre 2026

Ce que la migration d’alexispaoleschi.com a demandé.

- `dist/ds-photo.js` : la visionneuse et la grille de photos seules (25 Ko), pour une page publique qui n’a pas besoin du reste de `ds.js` (245 Ko). Les pages d’événements du site ouvrent leurs galeries avec.
- Barre d’onglets sur téléphone : la place qu’elle garde au pied de la page (90px) n’est plus réservée que sur une page qui en a une (`.tabs.is-bar`). Le site et Selecta n’ont plus à la rendre.
- Lien retour sur une photo (`.back-link.on-photo`) : le bouton flottant du site tel qu’il est, un filet d’or doux (20 %) au lieu de l’or plein, son ombre légère qui grandit quand il monte (`--photo-shadow`, `--photo-shadow-up`), sa flèche un peu plus épaisse ; il ne bouge plus quand on appuie.
- Vitrine : le gris discret (`--faint`) revient à 60 % d’encre, celui du site, comme décidé ; la 2.24.0 l’avait passé à 62 %. Il fait 4,3 à 4,5:1 sur le beige, un choix que la vérification de la vitrine laisse de côté, comme l’or du site.
- Bandeau photo (`.hero`) : il prend les valeurs exactes des deux bandeaux du site. Sans variante, c’est celui des pages Events et newsletter : 420px de haut (360px sur tablette, 300px sur téléphone), titre de 56px espacé de 6px (36px sur téléphone) au-dessus d’un trait d’or, capitales d’or de 16px. `.is-full` est celui d’une page d’événement : la hauteur de l’écran, nom en 84px espacé de 8px (56px sur tablette et téléphone), lieu en capitales d’or de 28px, date de 20px, puis le bouton. Les titres gardent l’interligne de 1,8 des titres du site, et un mot trop long reste entier. Chaque taille et chaque écart est un jeton `--hero-*` qu’une page peut changer (le site le fait pour un téléphone tenu en largeur). `.is-short` et `.is-bottom` (la couverture de Selecta) ne changent pas.
- Page document (`body.doc`) : sur papier, chaque mot s’imprime en noir plein et un peu plus gras (400, le gras en 600), pour qu’une page à signer se lise bien. Les pages légales du site (conditions, autorisation de modèle) passent sur ce modèle.
- Jetons : `--fs-84`, `--ls-6`, `--ls-8`, et dans l’échelle des espaces `--s-40`, `--s-56`, `--s-60`, `--s-80`, des valeurs du site.
- Carte à couverture (`.card-cover`) : la photo garde son 16:9 et le trait d’or passe dessous, même sur une page qui compte les bordures dans les tailles (`box-sizing: border-box`, le site) ; elle y perdait 3px.

## 2.25.0 · 10 novembre 2026

- Courbe (`ds.chart.line`) : une forme haute, pour le cours d’une ligne de bourse (Bank, le PEA). `tall` la grandit (180px, 150px sur téléphone) et écrit aussi son jour du milieu sous elle ; `area` remplit son fond de la couleur de la série ; `ref: {v, label}` trace un niveau en pointillé avec son nom (un prix de revient), compris dans l’échelle ; `marks: [{x, label}]` pose un point sur chaque jour donné (des achats), son nom au survol ; `hover` montre, sous le pointeur ou le doigt, un curseur, un point et une bulle avec le jour et la valeur, qui reste dans la courbe. Sans ces options, la courbe ne change pas.
- La vitrine montre le cours d’une ligne sur un an, son prix de revient et ses achats.

## 2.24.1 · 10 novembre 2026

- Barre d’onglets sur téléphone : à cinq vues ou plus (Bank et ses Placements), elle prend la largeur de l’écran moins 8px de chaque côté, et les bulles au-dessus d’elle aussi (`--tabbar-w`), ses boutons se serrent un peu : chaque nom tient en entier. Sur les plus petits téléphones, un nom trop long finit par « … » au lieu de sortir de la barre.

## 2.24.0 · 10 novembre 2026

Ce que l’étude de la page vitrine a trouvé, dans les deux thèmes, sur ordinateur et sur téléphone.

- Barre du site (`.topbar.is-site`) : centrée tant qu’elle tient, elle ne pousse plus jamais ses liens sur le nom (`justify-content: safe center`). Sur téléphone, les liens marqués `.is-wide` la quittent, comme prévu ; la vitrine les marque.
- Boutons en Vitrine : 45px de haut (`--control-h`, la hauteur de Selecta), 28px de côté (20px sur téléphone), capitales espacées de 0,12em. Les 63px du site deviennent le gros bouton, `.btn.is-large` (`--btn-l-h`, `--btn-l-px`, `--btn-l-ls`), que prennent d’eux-mêmes les boutons d’un bandeau photo (`.hero-acts`). En Atelier, `.is-large` est le bouton habituel.
- Champs et menus : aussi hauts qu’un bouton à côté d’eux (`--control-h` : 34px en Atelier, 45px en Vitrine), leur texte centré dans cette hauteur ; seule une zone de texte garde de la place au-dessus et au-dessous de ses lignes (`--field-py`). Dans la barre d’une sélection (`.selbar`), les menus prennent la hauteur des petits boutons.
- Fenêtre (`.dialog`) : ses deux boutons gardent leur hauteur (ils s’étiraient à 62px quand la fenêtre était plus haute que son contenu) et passent l’un sous l’autre quand la ligne ne suffit pas ; sur téléphone ils se partagent la ligne, et Vitrine y laisse 20px de marge comme dans une fiche.
- Fiche (`.sheet-acts`) : ses boutons passent sur deux lignes quand ils ne tiennent pas sur une, au lieu d’être coupés (« ENOMMEI », « NREGISTRE »).
- Titre de carte (`.ct`) : 13px au lieu de 12px ; l’action à côté de lui passe dessous quand les deux ne tiennent pas sur la ligne, au lieu d’un titre écrasé sur quatre lignes.
- Plus aucun texte sous 11px : les libellés, les en-têtes de filtres et de tableaux, les onglets du bas sur téléphone, les codes de l’agenda, les axes des graphiques et les pastilles passent de 9 ou 10px à 11px. Les jetons `--fs-9` et `--fs-10` disparaissent.
- Mots en couleur de la palette (le nom d’une banque, un code de réseau) : `--tint-ink` dit ce qu’ils gardent de leur couleur, le reste étant l’encre : tout en Atelier, 55 % en Vitrine, pour se lire sur blanc et sur le beige. `.tint` écrit un mot ainsi (`<span class="tint" style="--n: var(--c-ciel)">`) ; les codes et les noms posés sur une teinte de leur couleur en gardent un peu moins (`--tint-ink-on-tint`), et cette teinte passe de 18 à 12 %.
- `--accent-text`, l’or d’un mot : le même or que les traits dans les deux thèmes, pour qu’un thème puisse un jour l’assombrir seul. Le blanc reste sur l’or.
- Vitrine : « ce qui demande un coup d’œil » (`--mid`, « À classer ») est une rouille lisible (`--rust-600`) ; le gris discret (`--faint`) passe de 60 à 62 % d’encre, et en Atelier `--mist-500` s’éclaircit un peu (#8892a0), pour se lire sur une ligne choisie.
- Pastille « bientôt » (`.badge.is-soft`) : un mot gris sur un or pâle, dans un filet d’or ; elle était illisible dans les deux thèmes. Sur le rouge, une pastille écrit dans la couleur du panneau.
- Plage de dates (`ds.datePick`) en Vitrine : les jours entre les deux bornes prennent un or à 20 %, celui à 5 % ne se voyait pas.
- Zones de clic d’au moins 24px : la croix et l’œil des filtres, le titre d’une période, les onglets, l’action et la croix d’une bulle, le titre d’un pli, les titres de colonne qui trient (leur zone dépasse la ligne de capitales). Sous un doigt, les cases à cocher font 20px.
- Les petits carrés de couleur (filtres, tuiles) suivent les angles du thème : carrés en Vitrine.
- La vitrine : la photo de la carte à couverture, un logo d’exemple qui ne se casse plus, « Annoncer une nouvelle version », un exemple de gros bouton, les mots en couleur écrits avec `.tint`.
- Un contrôle de plus, `node checks/showcase.js` : sur la vitrine, dans les deux thèmes, sur ordinateur et sur téléphone, chaque mot se lit sur ce qui est dessous (sauf l’or du site, et le blanc sur lui, gardés exprès), aucun texte n’a moins de 11px, champs, menus et boutons ont la même hauteur, la barre du site garde son nom à part, aucun bouton de fiche ou de fenêtre n’est coupé.

## 2.23.2 · 10 novembre 2026

- Bouton occupé (`.btn.is-busy`, le bouton d’un formulaire envoyé) : il garde ses couleurs et sa roue tourne. Le style d’un bouton indisponible ne s’applique plus à lui. En Vitrine, le texte d’un bouton « enregistrer » occupé disparaissait : blanc sur le fond blanc d’un bouton désactivé (« Se connecter » de Selecta).
- Roues : celle de l’en-tête (le chargement et son pourcentage), celle de l’écran de chargement et celle d’une bulle « occupé » montrent toutes leur quart doré qui tourne, sur un anneau plus clair (`--spin-ring`). Celle de l’en-tête restait un anneau uni dans les deux thèmes : sa couleur de quart était écrasée. En Vitrine, l’anneau des deux autres prenait l’or plein du trait fort : on ne la voyait pas tourner.
- Page de réglages : le message de la barre du bas (« 1 réglage modifié, pas encore enregistré. ») est une simple ligne de texte. Il prenait aussi le cadre d’un message durable (`.msg`) : vide, un petit carré restait visible ; écrit, la barre grandissait.
- Les contrôles du comportement attendent que le cadre caché qui reçoit un formulaire de démonstration ait fini de charger : il effaçait parfois l’adresse que le contrôle suivant attend après une reconnexion.

## 2.23.1 · 10 novembre 2026

- Deux jetons : `--lh-loose` (1,8), l’interligne aéré des sites publics, celui des titres de Vitrine et du texte de Selecta ; `--ls-loose` (0,07em), le peu d’air entre les lettres des titres et du pied de page de Selecta. Les titres de Vitrine prennent `--lh-loose`, à la même valeur qu’avant.
- Vitrine : `--shadow-soft`, l’ombre la plus légère du site (2px sous l’objet, 8px de flou), pour une barre ou un tableau, sous `--shadow-card`. Une carte la prend avec `--card-shadow: var(--shadow-soft)` ; une ligne de liste se passe d’ombre avec `--card-shadow: none`.

## 2.23.0 · 10 novembre 2026

- Zoom (`.zoom-slider`) : il reprend la barre de Selecta en ligne. Un rail de 6px aux bouts ronds, sur un fond d’or très pâle, presque blanc, avec un bord doux (le trait doux en Vitrine, le trait fort en Atelier), sous un curseur or de 18px cerclé de la couleur de la page. L’or ne remplit plus le rail jusqu’au curseur : `ds.photogrid` ne pose plus `--zoom-at`.
- Tuiles compactes (`.tiles.is-compact`) en Vitrine : ce sont les petites cartes du tableau de bord de Selecta. Séparées (20px, 16px sur téléphone), d’au moins 200px de large pour qu’un montant tienne (150px sur téléphone, où deux se tiennent côte à côte s’il y a la place), blanches, avec le bord et l’ombre douce des cartes du site, le chiffre or en Gilda (28px, 22px sur téléphone) au-dessus de son libellé en petites capitales. Une tuile qui monte ou qui descend garde son vert ou son rouge. En Atelier, rien ne change : les tuiles de Bank restent les mêmes.
- Les contrôles des feuilles de style acceptent la moitié d’un jeton (`calc(var(--s-6) / 2)`), comme le font déjà les graphiques.

## 2.22.0 · 9 novembre 2026

- Synchros (`ds.jobs`) : `ds.jobs.open(clé)` ouvre le journal d’une tâche comme son bouton « Journal », pour une adresse qui le demande (`/settings#patreon/journal`, les liens du brief du matin de Studio). Le bloc d’une tâche a l’identifiant `job-<clé>`.
- Page de réglages : la barre de liens vers les cartes (`.jump`) s’affiche d’elle-même sur téléphone. Bank et Studio l’y montraient chacun avec la même règle.

## 2.21.1 · 9 novembre 2026

- Classement (`ds.rank`) : un nom donné comme un élément (le lien d’une personne, un nom suivi de son étiquette) garde la couleur des noms, sans soulignement, et passe en or au survol, comme un nom donné en texte avec son adresse.
- Classement : le nom et sa ligne grise reprennent l’interligne du texte (1,5), celui des classements de Studio, au lieu de 1,3 : les lignes respirent comme dans Studio en ligne.
- Petites tuiles (`ds.minitiles`) sur téléphone : le titre ne passe sur deux lignes que pour quatre tuiles rangées deux par deux. Deux ou trois tuiles gardent leur titre sur une ligne, comme dans Studio, pour que leurs chiffres restent alignés.

## 2.21.0 · 9 novembre 2026

- Année de jours (`ds.chart.heat`) : ce qu’une semaine a gagné, écrit sous elle (`below`), peut dire plus au survol : `below(lundi)` rend un chiffre, ou `{text, title}` (« semaine du 2 nov. · +12 abonnés · 3 posts », comme dans Studio).
- Choix de période (`ds.periodPick`) : sur téléphone, la liste s’écrit dans la petite taille des onglets qu’elle remplace (13px), comme dans Studio, pour tenir à côté du titre d’une carte.

## 2.20.1 · 9 novembre 2026

- Calendrier : un mois qui a besoin d’une sixième semaine (novembre 2026, du lundi 26 octobre au lundi 30 novembre) la montre entière, jusqu’au dimanche, avec les premiers jours du mois suivant estompés comme sur les lignes du dessus. Elle s’arrêtait au dernier jour du mois.

## 2.20.0 · 9 novembre 2026

- Calendrier (`ds.calendar`) : `ready(state)` permet à une appli de dire qu’elle n’a pas encore lu les jours demandés. Tant qu’elle répond non, le calendrier garde à l’écran ce qu’il montrait (redessiné avec ce que l’appli a déjà), puis passe au nouveau mois au `draw()` suivant, une fois les jours lus. C’est ce que faisait l’agenda de Studio : un mois s’affiche une fois, avec tout ce qu’il montre, plutôt que vide puis rempli. Sans `ready`, rien ne change : il bouge tout de suite.
- Calendrier : un élément qui a un compte (`count`, « 2/4 » : un même titre sur plusieurs réseaux) donne dans sa case son titre d’abord, puis son compte, puis ses codes, que les cases étroites (1024px et moins) laissent tomber. Sinon, dans une case étroite, les codes cachaient le titre. Les autres éléments gardent leurs codes avant le titre.

## 2.19.6 · 9 novembre 2026

- La roue de l’en-tête : le pourcentage monte à vitesse régulière, de façon à arriver à 99 % à la fin prévue, la durée qu’a prise ce chargement la dernière fois. Il ne part plus vite pour ralentir ensuite, et ne compte plus par bonds. La toute première fois, sans durée connue, la part du travail que l’appli donne (`pct`, les lignes lues de Studio) guide la fin prévue, et la vitesse s’y plie en douceur ; ensuite elle ne compte plus pour la vitesse : les lignes de Studio ne prennent pas toutes le même temps à lire, et la faisaient ralentir. Il attend à 99 % un chargement plus long que prévu ; à la fin, il va à 100 % en un quart de seconde, puis la coche.

## 2.19.5 · 9 novembre 2026

- La roue de l’en-tête : `ds.busy.say(mot)` affiche un mot à la place du pourcentage jusqu’à la fin (le « calcul… » de Studio, une fois tout lu, pendant que la page se dessine). Pour qui demande moins d’animations, la roue ne tourne plus et la coche s’affiche d’un coup, comme Studio le faisait de son côté.

## 2.19.4 · 9 novembre 2026

- Choix de la période (`ds.datePick`) : au-dessus des mois, l’année est écrite simplement entre les deux flèches, comme dans Bank, et non plus dans un menu (venu du « aller à un mois » de Studio). Le choix du mois du calendrier aussi.

## 2.19.3 · 9 novembre 2026

- Tiroir de filtres : le mot « seul », qui garde une source seule dans son groupe, devient un œil (`#i-eye`, « ne voir que celle-ci »), nommé « Seulement … » pour les lecteurs d’écran et dans l’infobulle. Toujours caché sur ordinateur jusqu’au survol de la ligne, toujours visible sur téléphone.
- Tableau en cartes sur téléphone : dans une carte (`.card`), la ligne choisie est dorée d’un bord à l’autre de la carte, par-dessus sa marge intérieure (`--card-pad`), et non plus seulement sous son contenu.

## 2.19.2 · 9 novembre 2026

- La fiche (`.sheet`) s’ouvre au milieu de l’écran sur ordinateur, comme celle de Bank l’a toujours été : une fenêtre de 560px au plus, qui défile à l’intérieur quand elle est plus longue que l’écran. 2.18.0 l’avait mise en panneau à droite par erreur : aucune appli ne s’en servait encore. Sur téléphone, elle monte toujours du bas.

## 2.19.1 · 9 novembre 2026

- Atelier : le vert des entrées et le rouge des sorties reprennent les couleurs vives qu’ont Bank et Studio en ligne (`#4ec98a`, `#e8686b`), à la place de celles réglées sur la clarté de l’or en 2.14. Dans Atelier, plus aucune couleur ne suit l’or : l’or reste tel qu’il est, les couleurs qui ont un sens (vert, rouge, jaune) et la palette sont vives et lisibles sur le fond sombre. Le rouge de « Loisirs » (`--c-corail`) redevient le même que celui des sorties.
- Page vitrine : chaque partie d’Atelier est à la hauteur de la même partie de Vitrine. Les deux colonnes partagent les mêmes lignes ; la plus courte garde de la place en dessous.

## 2.19.0 · 9 novembre 2026

Ce qu’au moins deux des quatre projets (Bank, Studio, Selecta, le site) écrivaient chacun de leur côté, d’après l’étude des quatre.

- `ds.api` : un appel qui tombe sur le serveur en train de redémarrer (502, 503, 504, ou pas de réponse) réessaie toutes les 3 s pendant une minute, comme dure une mise en ligne (`{retry: false}` pour s’en passer) ; une page Spring envoie son jeton CSRF (`<meta name="_csrf">`, `<meta name="_csrf_header">`) avec tout ce qui n’est pas une lecture ; une erreur porte `err.status` et `err.code` (le code du serveur) ; une session finie (401, ou une requête renvoyée vers la page de connexion, comme le fait Spring) mène à la connexion, et la page rouvre ensuite à l’adresse où on l’avait laissée.
- `ds.confirm` : un champ pour un code reçu par SMS (`inputmode`, `autocomplete`, `maxlength`) : le clavier de chiffres, et le téléphone qui propose le code.
- Nouveau : `ds.h(tag, attrs, kids)` et `ds.ico(name)` pour construire une page sans gabarit de texte, comme le fait Studio ; `ds.compact(n)` pour un chiffre court (« 57,9k », « 1,2M ») ; `ds.avatar(nom, image)`, un logo avec son initiale dessous (`.avatar`).
- Nouveau : les sections repliables qui restent comme on les a laissées (`<details class="fold" data-fold="clé">`, `ds.fold(holder)`), dans une carte aussi (`details.card.fold`).
- Nouveau : les lignes qui s’ouvrent d’un clic (`tr.is-link` ou `[data-row-link]` avec un lien `.row-link` ou un `data-href`), sauf sur leurs boutons, à la fin d’une sélection de texte, et dans un nouvel onglet avec Ctrl ou ⌘ ; sur iPhone aussi.
- Nouveau : l’adresse après # comme état de la page (`ds.route(onRoute)`, `ds.route.go(parts, query)`) et `ds.seek(ancre)`, qui amène à `[data-anchor]`, ouvre les sections autour et l’éclaire un moment (`.is-lit`).
- Nouveau : un formulaire qui supprime demande d’abord, dans la fenêtre de ds (`data-confirm`, `data-confirm-ok`) ; tout formulaire envoyé montre son bouton occupé (`.btn.is-busy`) ; les messages qu’un serveur laisse après une redirection (`<template data-toast>`) passent dans la bulle à l’arrivée.
- Nouveau : `.visually-hidden`, et la grille de cartes qui s’adapte à la largeur (`.grid-cards`, `--grid-min`).
- Nouveau : la visionneuse prend vie, `ds.viewer(items, {start, onChange, onClose, label})` : la croix, le voile, Échap ou le doigt tiré vers le bas la ferment ; les flèches, ← → et le doigt tournent les photos ; « 3 / 24 » ; les deux voisines chargées d’avance ; la roue sur la photo tant qu’elle charge ; le curseur y entre et revient à ce qui l’a ouverte ; la page derrière ne défile plus. Une photo peut être donnée par une fonction, appelée quand on en a besoin (les liens signés de Selecta).
- Nouveau : `ds.viewer.bind(grille, {item})` et, sans une ligne de code, `<div data-viewer>` : une grille de liens ouvre ses photos dans la visionneuse, même sous `script-src 'self'` (le site).
- Nouveau : la grille de photos en colonnes de même hauteur (`.photogrid`, `ds.photogrid(grille, {sizes, size, key, slider})`), venue de Selecta, et son zoom (`.photogrid-zoom`, `.zoom-slider`) : il n’offre que les tailles qui changent la grille, l’appareil s’en souvient, les photos glissent à leur place.
- Nouveau : le bandeau photo (`.hero`, `.hero-img`, `.hero-t`, `.hero-sub`, `.hero-meta`, `.hero-acts`), venu des événements du site et de la couverture de Selecta : `.is-full`, `.is-short`, `.is-bottom`, `.is-parallax`.
- Nouveau : le lien retour (`.back-link`) ; sur une photo, le bouton du site (`.on-photo`).
- Nouveau : le choix de date et de période, venu des opérations de Bank (`ds.datePick`, `.datepick`) : des périodes rapides (« Ce mois-ci », « Le mois dernier », « Cette année »…), puis un jour, un mois, une année ou deux dates en onglets ; les jours depuis le lundi, aujourd’hui cerclé d’or, rien au-delà de `min` et `max` ; deux dates en deux touches ; ‹ › font défiler les mois ou les années, et `step(±1)` avance la période de sa propre longueur ; tout au clavier aussi ; les jours sont ceux de Paris. Le choix du mois du calendrier passe par lui.
- Nouveau : le donut des dépenses (`ds.chart.donut`), une part par ligne aux couleurs de la palette, le total au centre, la légende à côté ; une part choisie sort, et le centre dit son montant.
- Nouveau : les barres en paires (`ds.chart.bars(…, {pairs})`), les entrées et sorties côte à côte chaque mois, avec la légende qui additionne chaque série. Les barres simples ne changent pas.
- `node checks/behaviours.js` (33 vérifications), `node checks/photo.js` (43) et `node checks/date.js` (23) les vérifient dans un vrai navigateur.

## 2.18.0 · 9 novembre 2026

Ce que Bank et Studio avaient chacun et qu’une autre appli peut reprendre ; ce qui est leur métier (les voyages et les règles de Bank, la fiche d’une personne et les chiffres des posts de Studio) reste chez eux.

- Nouveau : la fiche (`.sheet`, `.sheet-panel`, `.sheet-x`, `.sheet-sub`, `.sheet-t`, `.sheet-fig`, `.sheet-acts`), venue de Bank : un panneau à droite sur ordinateur, qui monte du bas sur téléphone. `ds.sheet(el, {onOpen, onClose})` l’ouvre et la ferme : le curseur y entre et y reste, revient à ce qui l’a ouverte ; Échap, le voile ou la croix la ferment, une fenêtre de `ds.confirm` posée dessus d’abord ; sur téléphone la page derrière ne défile plus. Et les lignes clé et valeur (`<dl class="kv">`).
- Nouveau : le tableau (`table.tbl`, `.tbl-wrap`), venu de Bank pour ses opérations et prêt pour les personnes de Studio : les titres de colonne trient (`ds.sortable(table, {by, up, key, menu, onSort})`), la colonne en service montre son sens ; sur téléphone (`.is-cards`) chaque ligne devient une petite carte, et un menu (`.tbl-sortmenu`) remplace les titres.
- Nouveau : le choix de plusieurs lignes et sa barre (`.sel-box`, `.sel-all`, `.selbar`), `ds.selection(holder, {bar, count, onChange})` : Maj-clic pour une suite de lignes, le choix gardé quand la liste se redessine.
- Nouveau : la pilule (`.pill`, `.pv`, `.pills`) : un menu court qui dit son choix, le vrai menu posé dessus pour que le téléphone ouvre le sien ; `ds.pills`.
- Nouveau : le sélecteur avec recherche (`ds.picker(holder, {items, value, first, onPick, opener})`) : sans accents, au clavier, par groupes (une catégorie, puis ses sous-catégories) ; et le bouton pointillé qui ajoute (`.add-btn`).
- Nouveau : déplacer à la poignée (`.grip`, `ds.reorder(list, {item, handle, onEnd})`), à la souris, au doigt ou au clavier ; il remplacera Sortable.js dans les réglages de Bank.
- Nouveau : la carte au filet de sa couleur (`.card.is-ruled.is-tinted`, `--n`) et une barre par catégorie (`.meter`).
- Nouveau : le calendrier, venu de l’agenda de Studio (`ds.calendar`) : le mois en cases, chaque élément une ligne à sa marque de couleur (carré plein ou vide, point, barre fine ou épaisse), « +N » au-delà de huit, aujourd’hui en or et le jour choisi ouvert dessous ; la semaine en sept colonnes ; la liste des jours, la semaine d’avant dépliable ; le titre ouvre le choix du mois. Sur téléphone, une case ne garde que trois points de couleur, puis « +N ».
- Nouveau : les graphiques de Studio (`ds.chart`) : la courbe et son échelle (`line`), les barres sur une échelle ronde avec la moyenne et le mois en cours hachuré (`bars`), l’année de publications en cases (`heat`), les petites barres des stories (`spark`), la barre partagée et sa légende (`split`). La couleur d’une série vient d’un jeton de la palette.
- Nouveau : les classements (`.ranks`, `ds.rank`), la place, les trois premiers en or, une barre de part en option ; les mini-tuiles des chiffres de référence (`.minitiles`, `ds.minitiles`) ; le verdict d’un chiffre (`.verdict`, `ds.verdict`), avec « fort », « moyen » ou « faible ».
- Nouveau : le choix de période (`ds.periodPick`) : des boutons sur ordinateur, une liste sur téléphone.
- Nouveau : le témoin « nouvelle version » sur le bouton de rechargement (`.newver`, `ds.version`), le direct du serveur avec sa reconnexion (`ds.stream`), et la copie sur l’appareil qui ouvre la page tout de suite (`ds.keep`), sans rien casser là où l’appareil ne garde rien.
- La page vitrine tient dans un téléphone : la démo du panneau de filtres, forcée côte à côte, élargissait toute la colonne ; elle s’empile sur téléphone. Les cartes de la colonne Atelier n’ont plus d’espace vide en bas.
- `node checks/bank.js` (38 vérifications) et `node checks/studio.js` (31) vérifient ces composants dans un vrai navigateur.

## 2.17.0 · 9 novembre 2026

Ce que Bank et Studio écrivaient encore chacun de leur côté, autour de l’en-tête :

- La barre des vues sur téléphone : `<div class="tabs is-bar">`, dans l’en-tête sur ordinateur, en bas de l’écran sur téléphone, à portée du pouce, l’icône au-dessus du nom ; le point d’or `<i class="tabn">` sur le coin de l’icône quand quelque chose attend dans une vue. Bank (`#views`) et Studio (`#tabs`) avaient les mêmes règles sous deux noms.
- `ds.busy` : la roue de chargement de l’en-tête. `start(text, {key})` l’affiche à 0 % ; le pourcentage monte seul, au rythme qu’a pris la dernière fois ce chargement (`key`), sans jamais reculer ; `pct(p)` le pousse quand une étape est finie ; `done()` montre 100 % puis la coche verte qui s’efface. Le pourcentage du premier chargement, au milieu de la page, suit le même. La classe de l’en-tête est `loading` partout (Studio disait `loading-on`).
- `ds.trouble(key, {name, text, retry, check})` : une source qui n’a pas pu être lue le dit une fois par visite, dans la bulle d’erreur, avec « Réessayer » ; la même bulle dit ensuite « nouvel essai… », puis « à jour » ou « toujours impossible ». `ds.trouble.ok(key)` quand elle remarche : sa prochaine panne sera redite.
- `ds.drawer(…).mark(on)` : le point d’or sur l’onglet du tiroir quand un filtre cache quelque chose.
- `.boot` : la place du premier chargement, au milieu de la page, que les deux applis écrivaient pareil.
- Les outils gardent la place de la barre de défilement (`scrollbar-gutter: stable`), pour que la page ne bouge pas de côté quand une liste s’allonge ; les sites publics (Vitrine), qui ne l’ont pas, non.
- La page vitrine montre l’en-tête avec sa roue et ses vues, et deux boutons pour essayer la roue et une source en panne. `checks/behaviours.js` vérifie ces quatre comportements (24 vérifications).

## 2.16.0 · 9 novembre 2026

Ce que Bank et Studio écrivaient chacun de leur côté, dans `ds.js` :

- `ds.drawer(name, {onChange})` : le tiroir de filtres. L’onglet du bord, le voile et la croix l’ouvrent et le ferment, l’appareil se souvient s’il était ouvert ; nouveau : sur téléphone, Échap le ferme, le curseur y entre quand il s’ouvre et revient à l’onglet quand il se ferme, et l’onglet dit s’il ouvre ou ferme (`aria-expanded`). Le balisage porte `data-drawer`, `data-drawer-toggle` et `data-drawer-close` ; une page qui se redessine (Studio) lit `.open` dans `onChange`.
- `ds.status(holder, {summary, late, rows, link})` : la liste des sources en bas de page, le même balisage partout ; chaque appli ne donne que ses lignes. Ouverte, elle le reste d’une visite à l’autre.
- `ds.when(t)`, `ds.ago(t)`, `ds.soon(t)` : « aujourd’hui à 6h00 », « hier à 21h04 », « le 1er nov. à 9h00 », « il y a 3 min », « dans 12 min », à l’heure de Paris quel que soit l’appareil, en français ou en anglais selon la page. `ds.date(t, style)` écrit une date : « 9 novembre 2026 », « dimanche 1er novembre », « novembre 2026 », « 09/11/26 », « 9 nov. ».
- `ds.number(n, décimales)` et `ds.money(n, {currency, signed, decimals})` : « 1 061 499,82 », « −1 234,50€ », « +12€ », avec une espace que les polices dessinent (le français en met une fine qu’Archivo et IBM Plex Mono ne dessinent pas).
- `ds.api(method, url, body)` : l’appel au serveur de l’appli, avec l’en-tête que nomme sa balise `<html data-api="X-Bank">` ; une session finie renvoie vers `/login`, une erreur dit les mots du serveur (ceux de Bank comme ceux de Studio).
- `ds.jobs(holder, jobs, {logsLink, reload})` : la section Synchros des réglages. Une tâche par bloc (son état, son dernier et son prochain passage, ce qu’elle a trouvé, ses interrupteurs), « Lancer maintenant », et le journal en direct, relu toutes les 2 s, qui suit la fin tant qu’on ne remonte pas.
- `checks/behaviours.js` les vérifie dans un vrai navigateur : `node checks/behaviours.js`.

Et la palette vive de 2.10.4 remplace celle, plus douce, de 2.14.0 : les couleurs d’avant le design system, accordées.

## 2.15.0 · 9 novembre 2026

- Nouveau : les polices des deux thèmes viennent avec le design system (`dist/fonts`, `src/fonts.css`, faits par `scripts/fonts.py` depuis Google Fonts) : plus aucune page ne demande rien à Google. Ce sont les mêmes fichiers qu’avant, en alphabets latin et latin étendu ; Archivo, IBM Plex Sans et Urbanist sont des polices variables, un fichier pour toutes leurs graisses. Une appli copie `dist/fonts` dans `static/ds/fonts`, à côté de sa copie (`scripts/sync.sh` le fait), et retire ses liens vers Google Fonts.
- Nouveau : une seule planche d’icônes pour toutes les applis (`src/icons.js`), que `ds.js` met en haut de la page : 212 icônes. Les 39 de Bank et de Studio, dont les 10 qu’elles avaient en double, à l’identique (« retry » prend le dessin de « reload ») ; 156 de Lucide (licence ISC, quelques-unes de Feather, MIT), au même trait, pour l’interface, les états, les personnes, la photo et la galerie, l’agenda et les ateliers, l’argent, les catégories de dépenses et les réglages ; 17 logos de Simple Icons (CC0) : Patreon, YouTube, Facebook, TikTok, Threads, WhatsApp, Pinterest, Vimeo, Behance, Flickr, PayPal, Notion, Google, Gmail, Spotify, Mastodon, Telegram. Une page garde `<use href="#i-nom">` et peut retirer sa propre copie ; la page vitrine les montre toutes, par groupe.

## 2.14.0 · 9 novembre 2026

- Atelier : quatre teintes de plus dans la palette, à la même force que l’or : `--c-rouge`, `--c-vert`, `--c-jaune`, `--c-vert-eau`. Elles rendent aux catégories et aux voyages de Bank la famille de couleur qu’ils avaient avant la palette ; une banque n’en prend jamais une rouge, verte ou jaune, couleurs des entrées, des sorties et des alertes.

## 2.13.0 · 9 novembre 2026

Les largeurs du site partout, un message sous les champs, l’avant / après, et les couleurs à la force de l’or.

- Les largeurs d’écran deviennent celles du site, trois au lieu de quatre : 480, 768 et 1024px (au lieu de 420, 640, 980 et 1280). Dans les composants, 640 devient 768 et 420 devient 480. Une appli les reprend avec son avant/après.
- Nouveau : la ligne sous un champ (`.field-note`), la même pour le site et Selecta : or foncé pour un succès, rouge pour un refus (le champ prend alors un bord rouge), et sa place gardée même vide (`is-reserved`).
- Nouveau : `scripts/compare.js`, l’avant / après d’une appli, page par page, sur ordinateur et sur téléphone, avec ce qui a changé en rouge ; il peut montrer une appli avec une version candidate du design system.
- Atelier : les huit couleurs de la palette prennent la clarté et la vivacité de l’or (elles étaient un tiers plus vives, et quatre un peu plus sombres) ; le vert des entrées et le rouge des sorties prennent la clarté de l’or en restant un peu plus vifs que la palette ; le jaune des alertes ne change pas, pour qu’on le distingue toujours de l’or.

## 2.12.0 · 9 novembre 2026

Le thème Vitrine pris sur alexispaoleschi.com, et les pièces que le site et Selecta partagent.

- Les composants ne décident plus eux-mêmes de leur caractère : ils lisent des rôles que chaque thème remplit, pour les titres (`--title-*`, `--head-*`), les étiquettes en capitales (`--label-*`), le texte courant (`--text-*`), les boutons (`--btn-*`), les champs (`--field-*`), les cartes (`--card-*`) et le contour du clavier (`--focus`). Atelier y garde ses valeurs : rien ne change à l’écran.
- Vitrine prend les valeurs d’alexispaoleschi.com : page crème, cartes et champs blancs, traits or à 20%, deux gris (85% et 60%), titres en Gilda Display jamais grasse, en capitales espacées, interligne 1,8 ; texte de 16px léger à interligne 2 ; boutons de 14px en capitales espacées de 2,5px, 63px de haut, qui se remplissent d’or et montent au survol ; champs de 16px (le moins qui évite le zoom de l’iPhone) avec un halo or ; paragraphes à 85% et liens or soulignés ; un message pris sur les notes du site (texte de 16px léger, icône or de 24px) ; une bulle plus aérée ; une fenêtre dont la question est en Gilda de 24px ; ombres douces ; mouvements de 0,3 et 0,4s. Un succès s’écrit en or foncé. Le contour du clavier reste celui du navigateur.
- Nouveau : la barre du haut (`.topbar`), prise sur le site, et une deuxième largeur de page, 1200px pour un site (`--page-site`), à côté des 1500px d’un outil.
- Nouveau : la visionneuse de photos (`.viewer`), prise sur le site, avec la place sous la photo pour la barre de Selecta.
- Nouveau : les voiles et les ombres de texte sur photo (`--overlay-*`, `--text-shadow-*`), une seule roue de chargement (`.spinner`, `is-medium`, `is-large`, `on-photo`), la page document complète (titres, listes, impression), et les mots de `ds.js` en anglais pour une page en anglais.
- Nouveau : la pastille (`.badge`, `is-bad`, `is-soft`), le petit bouton (`.btn.is-small`), la carte au filet or (`.card.is-ruled`), son titre (`.card-title`) et ses lignes de détails (`.card-meta`), la carte avec photo de couverture (`.card.has-cover`, `.card-cover`, `.card-body`), en grand ou en petit (`.card.is-small`) et la carte qui se clique (`.card.is-link`), l’en-tête de section (`.section-head`, son sous-titre `.section-sub`) et le pied de page d’un site (`.site-footer`), dans `src/site.css`.

## 2.11.0 · 9 novembre 2026

Le thème Vitrine retrouve l’or et les angles d’alexispaoleschi.com.

- Vitrine : l’or est celui du site, `#c9a961`, la référence sur laquelle toutes les couleurs sont accordées ; l’or foncé `#b39654` reste pour ce qui demande plus de poids (`--accent-strong`).
- Vitrine : angles carrés, `--r-s`, `--r-m` et `--r-l` à 0, comme sur le site. Atelier garde 4, 6 et 8px.
- Le contour du focus prend l’arrondi `--r-s` au lieu de 3px : carré dans Vitrine, 4px dans Atelier.

## 2.10.4 · 9 novembre 2026

- Atelier : la palette reprend les couleurs vives qu’avaient les applis avant le design system, à la place des huit couleurs douces. Quatorze jetons : `--c-rouge`, `--c-corail`, `--c-orange`, `--c-ambre`, `--c-jaune`, `--c-vert`, `--c-emeraude`, `--c-turquoise`, `--c-ciel`, `--c-bleu`, `--c-violet`, `--c-mauve`, `--c-rose`, `--c-ardoise`. Les plus sombres d’avant sont éclaircies pour se lire sur le fond nuit (MAIF, Boursorama, Instagram, Katline) ; celles qui se confondaient dans un même graphique sont écartées (Déplacements et Administratif, Shopping, Abonnements et « À classer », Courses et Soins). L’or, le vert des entrées, le rouge des sorties et le jaune des alertes ne changent pas.

## 2.10.3 · 9 novembre 2026

- Correction : sur téléphone, la liste des sources en bas de page prend toute la largeur, même quand ses lignes sont courtes (Studio).
- Correction : sur téléphone, ce qui n’a pas marché pour une source passe sous toute sa ligne, aligné sur son nom, au lieu d’élargir la colonne de droite et de couper le nom en deux.
- Correction : une source en retard dans cette liste garde l’allure d’une ligne, en or, au lieu de prendre celle de la pastille rouge `.late`, qui porte le même nom de classe.

## 2.10.2 · 9 novembre 2026

- Correction : sur téléphone, le tiroir de filtres et son voile passent au-dessus de la barre d’onglets du bas, qui cachait ses dernières lignes et prenait le doigt à leur place. Nouvelle couche `--z-drawer`, entre la barre et les fenêtres.
- Correction : sur téléphone, tant que le tiroir de filtres est ouvert, le doigt fait défiler les filtres et la page derrière ne bouge plus ; une fois le tiroir fermé, la page défile de nouveau.

## 2.10.1 · 8 novembre 2026

- Correction : sur téléphone, la bulle (`ds.toast`) prend la largeur de la barre d’onglets du bas, centrée comme elle, au lieu de toute la largeur de l’écran. Les deux lisent le nouveau jeton `--tabbar-w` ; Bank l’utilise pour sa barre.
- `scripts/sync.sh` copie aussi `ds.js`.

## 2.10.0 · 8 novembre 2026

Plus de boîtes du navigateur.

- Nouveau : la fenêtre de confirmation (`dialog.css`, `ds.confirm`) : une question, « Annuler » et la réponse, rouge pour une suppression (le curseur part alors sur « Annuler »), ou un champ pour un court texte. Échap ou un clic à côté annulent.
- Bank et Studio n’ont plus d’`alert()`, de `confirm()` ni de `prompt()` : les erreurs passent dans la bulle, les questions dans la fenêtre.

## 2.9.2 · 8 novembre 2026

- Sélecteur de période : ses onglets se partagent sa largeur en quatre parts égales, sur une seule ligne, alignées sur les quatre colonnes de mois.

## 2.9.1 · 8 novembre 2026

- Les pages de réglages prennent la même largeur que le reste, `--page-max` (1500px), au lieu de 960px.
- Correction : une règle des réglages pour les très petits écrans était mal écrite et ignorée par les navigateurs.

## 2.9.0 · 8 novembre 2026

Une seule largeur, et le message passager.

- `--page-max: 1500px` et `.wrap` : toutes les applis ont la même largeur de page, celle de Studio (Bank passe de 1100 à 1500px).
- Nouveau : le message passager (`toast.css`) et le premier code commun (`dist/ds.js`) : `ds.toast({type, text, action, duration})`, en bas à droite, trois au plus, la même phrase ne s’empile pas, le compte à rebours attend tant qu’on le survole. Bank y passe ses messages.
- Bank : dans le panneau de filtres, chaque compte tient sur une ligne : la banque seule pour son compte principal, le nom du compte seul pour les autres.

## 2.8.0 · 8 novembre 2026

Un seul jeu d’onglets.

- Les onglets (`.tabs`) servent à tout choix entre quelques vues ou périodes : l’en-tête, la vue du calendrier, les périodes de l’analyse de Studio (avant `.seg`) et les sortes de période du sélecteur de Bank. Un onglet s’allume pour `aria-selected`, `aria-pressed` ou `.on`.

## 2.7.0 · 8 novembre 2026

Des garde-fous, et les dernières pages.

- Le texte pâle (`--faint`) est plus lisible : un contraste d’au moins 4,5 sur les fonds sombres et clairs, au lieu de 3,4.
- Nouveau : les petites pages d’une appli (`doc.css`, sous `body.doc`) : confidentialité, conditions, déconnexion.
- Nouveau : `--fs-display` et `--fs-display-2`, les deux tailles des grandes sommes en haut d’un écran.
- Chaque appli reçoit un test qui refuse toute valeur écrite en dur, et un CLAUDE.md qui rappelle les règles.

## 2.6.1 · 8 novembre 2026

- Panneau de filtres : l’en-tête d’un groupe garde la même hauteur, que « Tout » y soit ou non ; la liste ne bouge plus quand on passe en « seul ».

## 2.6.0 · 8 novembre 2026

Un seul en-tête de période.

- Nouveau : l’en-tête de période (`period.css`) : le grand titre qui ouvre le sélecteur, les flèches (et « Aujourd’hui ») à droite, le sélecteur sous le titre avec ses boutons qui s’allument en or. Sur téléphone, les flèches passent sous le titre.
- Bank prend le grand titre à gauche de Studio, ses flèches deviennent des boutons carrés comme ceux de Studio. Le calendrier de Studio et le sélecteur de période de Bank ont le même panneau.

## 2.5.0 · 8 novembre 2026

Moins de valeurs différentes, une seule échelle par réglage.

- Texte : 10 tailles (`--fs-9` à `--fs-28`) au lieu de 25, 3 interlignes au lieu de 12, 4 espacements de lettres au lieu de 16.
- Espaces : une échelle de 12 valeurs (`--s-2` à `--s-48`) au lieu de 26 pour les marges et les écarts.
- Superpositions nommées (`--z-raise` à `--z-toast`), deux durées (`--t-fast`, `--t-mid`), deux ombres (`--shadow-pop`, `--shadow-sheet`).
- Largeurs d’écran : les quatre mêmes partout, 420, 640, 980 et 1280px, au lieu de 13.
- Bank et Studio passent sur ces jetons.

## 2.4.0 · 8 novembre 2026

Toutes les couleurs ici, et « seul » dans le panneau de filtres.

- Nouveau : une palette de huit couleurs de même clarté et de même intensité (`--c-bleu`, `--c-ciel`, `--c-turquoise`, `--c-violet`, `--c-mauve`, `--c-rose`, `--c-orange`, `--c-ardoise`), plus `--black` et `--white`. Banques, catégories, types de voyage, réseaux et agendas y prennent leur couleur.
- Le vert, le rouge et le jaune ne servent plus qu’aux entrées, aux sorties et aux alertes (Revenus garde le vert : ce sont des entrées).
- Les transparences sont calculées depuis les jetons (`color-mix`) au lieu d’être écrites à la main. Bank et Studio n’ont plus aucun code couleur, sauf la couleur de barre du navigateur, qu’une balise meta ne sait pas lire depuis un jeton.
- Le panneau de filtres gagne « seul », au bout de chaque ligne, qui garde une source seule dans son groupe, et « Tout », dans l’en-tête du groupe, qui rallume tout.

## 2.3.0 · 8 novembre 2026

Des angles plus nets.

- Trois jetons d’arrondi : `--r-s` 4px (badges, cases à cocher), `--r-m` 6px (boutons, champs, tuiles, pastilles), `--r-l` 8px (cartes, panneaux, fiches). Ils remplacent les arrondis écrits en dur, jusqu’à 22px, dans le design system et dans Bank et Studio.
- Les pastilles en gélule (999px) prennent l’arrondi moyen. Les ronds (50%) et les petits traits restent tels quels.

## 2.2.0 · 8 novembre 2026

Un seul panneau de filtres pour les deux applis.

- Nouveau : le panneau de filtres (`panel.css`), celui de Studio : l’onglet « Filtres » sur le bord avec son point quand un filtre est actif, le panneau à côté du contenu sur ordinateur, le tiroir sur téléphone, les groupes de boutons à allumer ou éteindre avec leur carré de couleur (`.sq`).
- La mise en page s’appelle `.side-layout` (dans Studio, elle s’appelait `.cal-layout`).
- Bank filtre avec ce panneau : ses comptes, le sens, ses catégories et l’ordre. Ses menus de filtres disparaissent ; en haut restent la période, la recherche et les chiffres.

## 2.1.0 · 8 novembre 2026

Un nom, un seul sens, et un seul composant pour les chiffres.

- Nouveau : les tuiles de chiffres (`tiles.css`), venues de l’analyse de Studio, et leur forme compacte (`.tiles.is-compact`) pour le haut des écrans de Bank.
- Nouveau dans la coque : la date (`.t`) et le montant (`.v`) d’une ligne de liste, une seule version pour les deux applis.
- Studio renomme ce qui portait un nom de Bank pour autre chose : `.pill` devient `.score`, `.bar` devient `.tick`, `.sub` devient `.subtitle`, `.more` devient `.count`.

## 2.0.0 · 8 novembre 2026

Bank et Studio prennent dans le design system tout ce qu’ils partagent, et ne gardent que ce qui leur est propre.

- Nouveau : la coque des applis (`shell.css`) avec la page, l’en-tête et ses onglets, le chargement, les cartes et leurs titres, les messages, les listes et les sources en bas de page. Les règles qui avaient dérivé entre les deux applis n’ont plus qu’une version.
- Nouveau : la base (`base.css`) avec les champs, les cases à cocher et le focus.
- Nouveau : la page de réglages commune (`settings.css`), sous `body.settings`.
- Les boutons s’appellent `.btn` (plus de préfixe `ds-`) ; Studio les prend aussi.
- Retirés, faute d’appli qui les utilise : `ds-field`, `ds-check`, `ds-dates`, `ds-pill`, `ds-card`, `ds-tiles`, `ds-chip`, `ds-group`, `ds-amount`, `ds-spin`, `ds-progress`, `ds-sheet`.

## 1.0.0 · 8 novembre 2026

Première version, tirée de Bank et Studio.

- Jetons : thème Atelier (sombre, outils) et thème Vitrine (clair, sites publics), tous deux à l’or `#c9a961` du site.
- Composants : boutons (`ds-btn`, `is-act`, `is-save`, `is-danger`, `is-icon`), champs (`ds-field`, `ds-check`, `ds-dates`), pastilles de menu (`ds-pill`), cartes (`ds-card`, `ds-card-title`), chiffres (`ds-tiles`, `ds-tile`), étiquettes (`ds-chip`), titres de groupe (`ds-group`), montants (`ds-amount`), chargement (`ds-spin`, `ds-progress`), fiches (`ds-sheet`).
- Bank et Studio passent leurs couleurs et leurs polices au design system ; Bank prend ses boutons.
