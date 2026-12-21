# 📐 Règles

Les règles que ds suit, et que chaque appli suit en le prenant : les noms, les couleurs, le texte, les jetons, les largeurs.
[← Retour au README](../README.md)

## Une seule façon de nommer et d’appeler

Depuis 3.0, une seule convention partout :

* Un état s’écrit `is-…` (`is-on`, `is-open`, `is-selected`, `is-focused`, `is-loading`, `is-late`…), ou par l’attribut aria quand il existe (`aria-pressed`, `aria-selected`, `aria-current`, `aria-expanded`, `aria-invalid`).
* Un ton s’écrit `is-good`, `is-bad` ou `is-mid`, partout : un message, une case, son écart, un verdict, un point de synchro ou de source, une ligne du journal.
* Les noms sont longs et uniques (`row-title`, `tile-delta`, `status-dot`, `sheet-close`…) : aucun nom d’une ou deux lettres, aucun suffixe qui change de sens.
* Un nom de classe est fait de mots : aucune partie d’une ou deux lettres, sauf un mot (`is-on`, `go-link`, `topbar-in`), et aucun mot coupé (`lab`, `inp`, `txt`, `dp`…). `checks/names.js` refuse tout nouveau nom qui ne la suit pas (9.0.0) ; ceux d’avant (`.ct`, `.sheet-t`, `.pair-k`, `.dp-*`…) sont dans sa liste `TO_RENAME`, qui ne fait que raccourcir.
* Une fonction qui dessine s’appelle `ds.chose(holder, données, options)`.

| Option | Pour |
|:--|:--|
| `value` | le choix |
| `onPick` | quand on choisit |
| `format` | écrire un chiffre |
| `tip` | les mots au survol |
| `label` | le nom que lit un lecteur d’écran |

Appelée deux fois sur le même holder, une fonction rend le même composant. Sans holder, rien ne plante : un dessin rend
seulement son élément, un composant rend `null`.

> [!NOTE]
> `checks/names.js` refuse dans `dist/` tout nom d’avant 3.0. Leur liste, avec chaque nouveau nom, est dans le CHANGELOG à 3.0.0.

## Les couleurs

* Toutes vivent ici. Une appli ne nomme qu’un jeton (`var(--c-bleu)`, `var(--good)`…), jamais un code couleur.
* `--good`, `--bad` et `--mid` sont réservés aux entrées, aux sorties et à ce qui demande un coup d’œil. Dans une case, seule la ligne qui compare prend une couleur, jamais le chiffre (voir [Une case](#une-case)).
* Le rouge, le vert et le jaune de la palette nomment une banque, une catégorie ou un agenda.
* Deux choses montrées ensemble (les banques, les dépenses d’un mois, un voyage, les réseaux et les agendas de Studio) ne prennent jamais la même couleur.
* Un mot dans une couleur de la palette s’écrit avec `.tint` (ou `color-mix` avec `--tint-ink`) : en Vitrine, il prend de l’encre pour se lire sur le blanc.
* Un mot en or prend `--accent-text`.

## Le texte : quinze rôles

Aucune autre taille, graisse ou espacement de lettres, dans ds comme dans les applis (5.0.0, 5.6.0, 5.16.0 ; le prix
est parti en 6.0.0, le site n’en affiche plus).

| Rôle | Jetons | Pour |
|:--|:--|:--|
| le grand titre | `--type-display-…` | une couverture, un très grand chiffre |
| le titre de couverture | `--type-cover-…` | le titre de la couverture plein écran d’une page d’événement |
| la ligne de couverture | `--type-cover-line-…` | le lieu sur cette couverture |
| les titres 1, 2 et 3 | `--type-title-1-…` à `-3-…` | une page ; une section ou une fenêtre ; un bloc |
| le chiffre | `--type-figure-…` | le chiffre d’une case |
| le sous-titre | `--type-subtitle-…` | la ligne espacée sous un grand titre, la date d’une couverture, la phrase d’un bandeau |
| le texte | `--type-text-…` | le texte courant |
| le texte fort | `--type-strong-…` | un nom, le titre d’une ligne |
| le petit texte | `--type-small-…` | une précision : la ligne sous un champ, un lieu, une note |
| la légende | `--type-caption-…` | ce qui est serré : un calendrier, un graphique |
| les capitales | `--type-caps-…` | un menu, les détails d’une carte |
| les petites capitales | `--type-smallcaps-…` | l’étiquette d’un champ, l’en-tête d’une section, d’une carte ou d’un tableau, un onglet, un badge |
| le bouton | `--type-button-…` | un bouton |

* Chaque rôle a une police, une taille, une graisse, un espacement et une casse (`-font`, `-size`, `-weight`, `-ls`, `-case`), que chaque thème règle.
* Un composant choisit un rôle, jamais une taille. `--type-card-title-…` n’est pas un rôle : le titre 2 en Atelier, le titre 1 en Vitrine.
* Un mot peut passer en mono (un chiffre, une date) ou prendre la graisse du texte fort.
* Le texte fort nomme une chose (une séance, un champ, un lieu, une personne) : on le lit en premier, le texte à côté précise (une heure, une date, une durée). Jamais une phrase entière en fort, jamais pour insister au milieu d’un paragraphe. La phrase d’une case à cocher est du texte.
* Le petit texte pèse comme le texte, jamais comme le texte fort : une précision ne doit pas ressortir autant que ce qu’elle précise.
* Le nom à gauche d’une barre (`--brand-…`) est un logo, seul à part.
* Aucun texte n’a moins de 11px.
* Aucun multiplicateur : une taille qui manque devient un rôle, nommé et montré.
* Une phrase grise sous un titre est du texte, jamais un sous-titre : le sous-titre est la ligne en capitales espacées, dorée (un lieu).

Sur un téléphone, debout ou couché (jusqu’à 956px de large à l’horizontale, dans le kit du site) : le grand titre fait
36px au plus, le titre 1 22px et le titre de couverture 48px.

L’italique a un sens et jamais un rôle de décor : une citation (un témoignage), une note (celle d’une opération, en or) et
le titre d’une œuvre (`<cite>`). `node checks/roles.js` refuse tout autre texte en italique.

Sur un téléphone, le texte courant du site qui se lit depuis la gauche est justifié, sans jamais couper un mot
(5.18.0, `src/sitetext.css`). Ce qui est centré le reste. Les lignes courtes des cadres (une ligne de liste, une étape,
un chiffre clé, le cadre de contact) restent alignées à gauche (12.1.1) : avec si peu de mots, ou une adresse e-mail qui
ne se coupe pas, les espaces devenaient plus larges qu'un mot. Les pages légales aussi (12.2.1), pour la même raison.

## Les écarts entre les lettres

Cinq écarts et aucun autre (5.9.0). Chaque rôle en prend un dans chaque thème.

| Jeton | Écart | En Vitrine | En Atelier |
|:--|:--|:--|:--|
| `--track-0` | aucun | le texte, le texte fort, la légende | tous les rôles qui ne sont pas plus bas |
| `--track-s` | petit, 0,04 em | le petit texte | |
| `--track-m` | moyen, 0,10 em | le grand titre, les titres, le titre de couverture, le chiffre | les capitales, les petites capitales |
| `--track-l` | large, 0,15 em | les capitales, les petites capitales, le bouton | |
| `--track-xl` | très large, 0,18 em | le sous-titre, la ligne de couverture | le sous-titre, la ligne de couverture |

Le nom à gauche d’une barre (`--brand-ls`) reste à part : c’est un logo.

## Les jetons

* Interlignes, marges, superpositions, durées et ombres sont des jetons (`--lh-text`, `--s-12`, `--z-sheet`…).
* Un composant ne décide pas de son caractère : il lit les rôles de son thème (`--type-…`, `--btn-h`, `--field-px`, `--card-pad`…), déclarés dans `src/tokens.css`.
* Une appli n’utilise que les rôles (`--accent`, `--panel`…) et ne les redéfinit jamais.
* Un champ, un menu et un bouton côte à côte ont la même hauteur, `--control-h` : 34px en Atelier, 45px en Vitrine.

## Les largeurs

| Page | Jeton | Largeur |
|:--|:--|:--|
| un outil : Bank, Studio, Selecta | `--page-max` | 1500px |
| les pages d’un site : alexispaoleschi.com | `--page-site` | 1200px |
| une page de texte (`body.doc`, 5.8.0) | `--read-l` | 720px de texte |

Les largeurs d’écran sont les mêmes partout, celles d’alexispaoleschi.com. Leur liste est dans `src/rules.json`, avec les jetons qu’une page peut régler ; `build.sh` l’écrit dans `dist/ds-rules.json` avec les jetons, les rôles du texte, les classes et les animations de ds, et les tests du design system de chaque appli lisent ce fichier plutôt qu’une copie à eux (9.0.0). `checks/bundles.js` le vérifie.

| Largeur d’écran | Pour |
|:--|:--|
| 480, 768 et 1024px | les trois largeurs du site |
| 769px | plus large qu’un téléphone |
| 1025px | plus large qu’une tablette (9.0.0, la liste de Selecta) |
| 1280px | un très grand écran |
| `(max-width: 956px) and (orientation: landscape)` | le téléphone tenu couché, dans le seul kit du site ; les rôles y gardent leur taille de téléphone |
| `(display-mode: standalone)` | une page posée sur l’écran d’accueil d’un iPhone (7.0.0) : la visionneuse descend sous le voile qu’iOS met sous sa barre d’état |

## Les boutons

| Bouton | Pour |
|:--|:--|
| gris, `.btn` | aller ailleurs |
| or, `.btn.is-act` | agir |
| or plein, `.btn.is-save` | enregistrer |
| rouge, `.btn.is-danger` | supprimer, se déconnecter |

Sous le pointeur, une allure (un trait sous un lien, un bord doré, un pas de côté) n’existe que sous `@media (hover: hover)` : un doigt qui touche ne la laisse pas derrière lui. Le clavier garde `:focus-visible`, et le focus rendu après un toucher, à ce qui a ouvert une fiche ou une fenêtre, ne dessine pas d’anneau (9.0.0, `checks/access.js`).

## Ce qui vit ici

* Une appli ne garde dans ses pages que ce qui tient à son métier. Tout ce qui sert à deux applis vit ici.
* Une pièce générique vit ici même si une seule appli s’en sert aujourd’hui, pour que les outils futurs la reprennent.
* Le site n’a plus de feuille de style : tout ce qu’il dessine vit dans le kit du site, que les applis ne chargent pas.
* La vitrine montre tout ce qui existe : `checks/coverage.js` le vérifie.

## Une page de réglages

Les mêmes règles dans Bank, Studio et Selecta (l’étude des réglages du 30 novembre 2026). `settings.html` les montre.

| Règle | Ce qu’elle dit |
|:--|:--|
| une seule présentation | la même dans les trois applis, seul le thème change (8.6.0) : chaque carte ou section sur toute sa largeur, la liste des notifications aussi ; un interrupteur toujours avant son nom ; un réglage sur une ligne, son étiquette et son aide à gauche, sa case et son unité à droite, sa ligne « Par défaut … » sous l’aide, que `ds.fields` la dessine ou qu’un serveur l’écrive (voir [Composants](composants.md#écrit-par-le-serveur-sans-script)) |
| le même ordre partout | Synchros, les réglages de l’appli, Notifications, Connexions, Compte ; ce qu’on vient vérifier en haut, les comptes et les clés plus bas, la sortie en dernier. Une appli sans synchro commence aux siens. |
| un réglage près de ce qu’il règle | le rythme d’une synchro dans sa synchro (`settings` de `ds.jobs`), le seuil d’une alerte dans Notifications, le délai d’une relance sous sa case ; ce que montrent les listes (« Lignes par liste », 8.7.0) dans « Affichage », parmi les réglages de l’appli, avant Notifications |
| les mêmes noms | « Réglages » pour la page, puis « Synchros », « Notifications », « Connexions » ; « Journal » ne nomme que le bouton qui ouvre les lignes d’une synchro ; « Se déconnecter » partout |
| une unité après chaque chiffre | après la case, jamais entre parenthèses (`ds.fields`, ou `.field-with-unit` sans script) ; une espace avant l’unité : « 5 min », « 182 Mo », « 70 % », « 7 jours » ; l’heure du jour collée : « 6h », « 7h30 » ; une durée espacée, comme dans le journal : « il y a 1 h », « il y a 1 h 30 min », « toutes les 2 h », jamais « 1h30 » ni « toutes les 24h » ; les milliers à part : « 100 000 » ; jamais « MB » ni « 8 j » |
| les dates en mots | « le 30 novembre à 15h02 » (`ds.when(t, "long")`), « il y a 3 min » (`ds.ago`), « dans 2 min » (`ds.soon`), « expire dans 8 jours » (`ds.date(t, "relative")`) ; jamais « 30/11/2026 » ni « 06h05 » |
| des liens qui disent où ils mènent | « Site · page ↗ » vers un autre site, « Verbe … → » dans l’appli (`ds.conn`) ; jamais un mot seul comme « Render » ou « Ouvrir » |
| le rouge pour ce qui ne revient pas | Supprimer et Se déconnecter en rouge (`.btn.is-danger`), en dernier sur leur ligne ou leur page : « Dupliquer » puis « Supprimer », sur une carte, dans les outils d’une page comme dans une fenêtre, où ces gestes sur la chose restent à gauche, loin de « Enregistrer » (8.25.0) ; et une suppression pose la question avant (`ds.confirm`) ; une erreur s’écrit en rouge sous ce qu’elle concerne |
| aucune clé à l’écran | une connexion dit « relié », ou ce qui manque et où le mettre ; jamais la valeur d’une clé ou d’un jeton |
| le même ton | Bank et Studio tutoient ; l’admin de Selecta vouvoie tant qu’elle peut servir à d’autres photographes |

## Une case

Les mêmes règles pour toutes les cases des trois applis (l’étude des cases du 30 novembre 2026, 8.6.0). Une case se lit
toujours dans le même ordre : son titre, son chiffre avec son unité (à l’encre dans Atelier ; en or dans Vitrine, le
thème de Selecta et du site, comme les petites cartes du site), la ligne qui compare, puis une petite
ligne pour la période ou le détail (`.tile`, voir [Composants](composants.md#les-données)).

| Règle | Ce qu’elle dit |
|:--|:--|
| un seul nom par chose | la même quantité porte le même mot dans toutes les cases et toutes les applis : « payants », « Reste à payer », « Stockage utilisé » |
| une unité après chaque chiffre | « 12 posts », « 45 % », « 5,9 Go » (`.tile-unit`, `.stat-unit`) ; seul un compte dont le titre nomme la chose s’en passe (« Ventes 12 ») ; jamais un nom ou une phrase à la place du chiffre |
| une seule place pour la couleur | le vert et le rouge sur la ligne qui compare, quand elle juge, et cette ligne le dit aussi par son signe ou en mots ; le chiffre garde la couleur de son thème, l’encre dans Atelier, l’or dans Vitrine ; l’argent qui entre ou qui sort n’a pas de couleur ; le jaune veut dire « à vérifier » |
| une seule façon d’écrire un écart | le signe, le nombre, puis le repère en mots : « +12 en 30 jours », « −8 % par rapport à octobre » ; zéro s’écrit « 0 » (`ds.delta`) ; un pourcentage prend une espace, « 12 % » |
| la période toujours dite | une case suit la période choisie en haut de sa carte, ou dit la sienne sur sa ligne du bas (« en ce moment », « depuis mars 2023 ») ; une durée en entier, « 7 jours », jamais « 7j » |
| des mots simples à la place des rapports | ni « ×1,2 », ni « médiane », ni « panier moyen » dans une case : un vrai nombre (des vues, des likes, des euros) comparé à un post habituel ; seul un verdict montre un rapport, « ×1,4 », dans la couleur de son niveau, son mot (« fort », « moyen », « faible ») sous le pointeur (`ds.verdict`, 8.9.0) |

Une case qui s’ouvre (`.tile.is-link`) dessine sa flèche elle-même, après son titre : ses mots n’en écrivent pas.

## Une liste coupée

Les mêmes règles pour toutes les listes des quatre applis (l’étude des listes du 1er décembre 2026, 8.7.0).

| Règle | Ce qu’elle dit |
|:--|:--|
| ce qui se coupe | une partie d’un ensemble qui grandit : un flux, le plus récent d’abord (posts, arrivées, ventes, envois, notifications, paiements refusés en cours), ou un classement d’une période (meilleures ventes, par modèle, par post) |
| cinq lignes par défaut, réglable dans chaque appli | partout : vue d’ensemble, colonnes, listes empilées dans une carte, fenêtre de la cloche, notifications des réglages (`ds.cut`, `ds.rank`, `ds.notifications`) ; chaque appli a son réglage « Lignes par liste » (entre 3 et 20), gardé sur son serveur avec ses autres réglages, que la page donne à ds en s’ouvrant (`ds.lists.rows`) et qu’un serveur prend lui-même où il coupe |
| le double | seulement pour une liste seule sur toute la largeur de sa carte, dans un onglet ou une page de détail (les derniers posts d’un réseau, les jours de stories, les envois de la newsletter) : `ds.cut(lignes, "wide")`, dix par défaut ; aucune page n’écrit son nombre |
| jamais une ligne cachée seule | une ligne de plus que la coupe : toutes montrées, sans lien (`ds.cut`) ; une liste plus courte se montre entière |
| le même nombre partout | sur téléphone comme sur ordinateur ; les colonnes s’y empilent |
| la fenêtre de la cloche | ses lignes se voient toutes entières quand l’écran les tient : elle descend jusqu’au bas de l’écran, sur téléphone comme sur ordinateur ; sinon sa liste défile, la dernière ligne coupée en son milieu sous un fondu, jamais au ras du pied (`ds.pop`, 8.7.1) |
| « Tout voir, 9 paiements refusés → » | sous sa liste, seulement quand elle est coupée ; N compte toute la liste de la période de la carte ; il ouvre la fiche de la liste entière, les mêmes lignes dans le même ordre (`ds.seeAll`, `ds.listSheet`) ; écrit par le serveur, un `a.go-link` vers la page de la liste entière |
| un lien vers un onglet | « Voir le détail → », sous les « Tout voir », dans le même `.go-links` |
| ce qui ne se coupe jamais | la liste entière elle-même, une liste qu’on vient d’ouvrir, une liste de travail, un ensemble qu’on tient à jour, un jour ou une période choisie : elle se pagine ou se cherche |

## Un champ de chiffres

Les mêmes règles dans toutes les applis et le site (l’étude des champs de chiffres du 7 décembre 2026, 8.23.0 :
« 6kghghk » s’écrivait dans un champ de modèles).

| Règle | Ce qu’elle dit |
|:--|:--|
| un champ texte, jamais `type="number"` | `type="text"` avec `inputmode="numeric"` pour un compte (des chiffres seuls), `inputmode="decimal"` pour un montant (une virgule ou un point), `type="tel"` pour un téléphone ; `type="number"` laisse passer « 1e3 », rend vide une lettre dans Firefox et change sous la molette |
| il ne garde que ce qu’il peut tenir | `validate.js` le fait sur toutes les pages qui lient `ds.js` ou `ds-site.js` : une lettre tapée ou collée ne s’écrit pas, un moins seulement si `min` est négatif ou avec `data-signed` |
| ses bornes sur le champ | `min` et `max` sur la balise : `ds.validate` dit « Entre 1 et 100 », « Au moins 1 », « Au plus 100 » sous lui ; un compte n’a pas de virgule ; un téléphone a de 6 à 15 chiffres |
| lu par `ds.parseNumber` | jamais `parseFloat` ni `Number` sur ce qu’on a tapé : « 1 250,50 » et « 1,250.50 » sont le même montant |
| le serveur refait le contrôle | il refuse ce qui n’est pas un nombre fini (« inf », « nan »), un compte qui n’est pas entier, ce qui sort des bornes, en nommant le champ (« Le nombre de modèles doit être un nombre entier ») ; il ne prend jamais pour zéro ce qu’il ne sait pas lire |

## Les tests des applis

Chaque appli a un test qui échoue si une page écrit une couleur, une taille, un espace, un arrondi, une superposition,
une durée ou une ombre au lieu de nommer un jeton.

| Appli | Ses tests |
|:--|:--|
| Bank et Studio | `tests/test_design_system.py`, et `tests/test_ds_parts.py` : une page ne redessine pas ce que ds dessine |
| Selecta | `src/test/java/…/design/DesignSystemTest.java` et `DesignSystemPartsTest.java` |
| alexispaoleschi.com | `tests/check_design_system.py` |
