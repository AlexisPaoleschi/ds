# 🧰 Fonctions

Les fonctions `ds.*` de chaque fichier JavaScript, rangées par fichier de `dist/`. Chaque source décrit les siennes en tête.
[← Retour au README](../README.md)

## La convention

Une fonction qui dessine s’appelle `ds.chose(holder, données, options)`. Le détail est dans [Règles](regles.md#une-seule-façon-de-nommer-et-dappeler).

Les mots d’un composant suivent la langue de la page, `<html lang>` : l’anglais pour « en… », le français sinon.

## Le noyau, dans chaque fichier

`src/core.js` ouvre `ds.js`, `ds-photo.js` et `ds-site.js`.

| Fonction | Ce qu’elle fait |
|:--|:--|
| `ds.h(tag, attrs, kids)` | construit un nœud, sans jamais laisser passer un script |
| `ds.esc(text)` | rend un texte sans danger dans du HTML |
| `ds.ico(name, cls)` | une icône de la planche quand la page l’a (`ds-icons.js`), sinon du fichier `icons-X.Y.Z.svg` posé à côté de `ds-X.Y.Z.js` (Selecta, 9.0.0) |
| `ds.today()` | le jour de Paris, « 2026-11-12 » |
| `ds.day` | les jours de Paris : `today()`, `key(date)`, `at(key)`, `add(key, n)`, `weekStart(key)`, `format(key, options)`, `hour()`, `addMonths()` |

Le noyau tient aussi les couches : la fenêtre, la fiche, la visionneuse, le tiroir, le choix de dates, le menu du site.
Échap ferme celle du dessus seulement ; Tab tourne dans les fenêtres, fiches, visionneuse et tiroir.

Sur iPhone et iPad, il ajoute `maximum-scale=1` à la balise viewport : toucher un champ ne zoome plus la page. Le pincement reste possible.

## `ds.js`, pour toutes les applis

| Source | Fonctions |
|:--|:--|
| `ds.js` | `ds.toast`, `ds.confirm`, `ds.when`, `ds.ago`, `ds.soon`, `ds.date`, `ds.time`, `ds.number`, `ds.money`, `ds.percent`, `ds.compact`, `ds.api`, `ds.fold`, `ds.foldCard`, `ds.fitFigures`, `ds.route`, `ds.seek` |
| `kit.js` | `ds.text` (`ds.text.matches(text, query, {start})` : avec `start` (10.2.0), chaque mot cherché doit commencer un mot du texte, « lia » trouve Lia et psichede.lia mais plus Amelia), `ds.plural`, `ds.count`, `ds.list`, `ds.duration`, `ds.every`, `ds.since`, `ds.store`, `ds.poll`, `ds.onSeen`, `ds.boot` (`done({images, wait})` attend les photos du premier écran avant de s’en aller ; 9.0.10 : pendant son fondu, un toucher atteint déjà la page), `ds.ext`, `ds.delta` |
| `build.js` | `ds.tile`, `ds.tiles`, `ds.card`, `ds.tabs`, `ds.meter`, `ds.legend`, `ds.median`, `ds.seeAll` (8.6.0), `ds.cut` et `ds.lists` (8.7.0) |
| `forms.js` | `ds.rows`, `ds.password`, `ds.autosave` (9.0.0 : aussi après une pause de la frappe, `pause` en ms, 2000 par défaut, et quand la page est cachée ou fermée, `save(value, {keepalive: true})` à passer à `ds.api` ; 9.0.1 : le texte que rend le serveur ne revient dans le champ qu’une fois quitté, jamais pendant la frappe), `ds.stepper` |
| `validate.js` | `ds.validate(form, {words})` : les contrôles d’un formulaire, dans les mots de la page plutôt que les bulles du navigateur ; un champ de chiffres qui ne garde que ce qu’il peut tenir ; `ds.parseNumber` (aussi dans `ds-site.js`) |
| `gestures.js` | `ds.undo`, `ds.optimistic`, `ds.copy`, `ds.openAll`, `ds.pop`, `ds.enter`, `ds.leave`, `ds.redraw`, `ds.keepPlace`, `ds.highlight`, `ds.suggest`, `ds.alphabet` (9.0.0 : les lettres d’une longue liste au bord de l’écran, comme les contacts d’un téléphone ; un titre par lettre tenu en haut, un toucher ou un pouce qui glisse mène à la lettre, au clavier aussi ; `{key, min, label}`, rien sous 20 lignes en vue ; une liste dessinée de nouveau peut l’appeler sur son nouvel élément sans `destroy()` : les lettres d’une liste qui n’est plus dans la page partent à l’appel suivant, 9.0.1 ; sur téléphone, les lettres dans la carte de la liste, à `--alphabet-gap` de son bord comme des lignes, 9.0.4 ; jamais sur ce qui est au-dessus de la liste, 10.0.0 ; comme les contacts d’un iPhone, toujours 18px par lettre, 10.0.1 ; posées une fois en bas de l’écran, au-dessus de la barre, à portée du pouce, jamais plus haut que le haut de la liste à l’ouverture de la page (au milieu de l’écran depuis 10.3.0, plus bas seulement quand le milieu serait au-dessus du haut de la liste) : immobiles pendant le défilement, au rebond de la fin et sous le doigt, montrées tant que la liste couvre leur place, cachées avant de se poser sur ce que la page dessine après elle ; 20px par lettre quand toutes y tiennent, sinon 18px et des points entre elles sur un écran trop court (A • D • H…), le doigt atteignant chaque lettre par sa place ; une prise de 44px de large qui dépasse la première et la dernière ; la lettre sous le doigt allumée, 10.0.3 ; jamais cachées par un volet fermé qui suit la liste, 10.1.0 ; sur un téléphone (768px et moins), plus de colonne : un bouton rond A–Z au-dessus de la barre ouvre, dans une fiche `ds.sheet` sans titre, une grille de 27 grandes lettres, la lettre où l’on est en or, celles sans personne éteintes ; toucher le titre d’une lettre l’ouvre aussi, une lettre y mène et la ferme, 10.1.0 ; `a.opener`, le bouton, et `a.grid`, sa fiche ; une liste dessinée de nouveau dans la même tâche, par `destroy()` puis `ds.alphabet()` sur la nouvelle ou l’ancienne seulement retirée, garde la grille ouverte, la même, la main où elle était, la lettre tenue et les lettres éteintes lues dans la nouvelle liste, et un doigt qui glisse sur les lettres continue dans la nouvelle ; sans nouvelles lettres avant la fin de la tâche, la grille se ferme ; ni le bouton ni les lettres ne clignotent, 10.1.1) |
| `selection.js` | `ds.selection(holder, {bar, count, sum, onPick, cls})` : choisir des lignes ou des tuiles, par leur case `.sel-box` (`.sel-all` pour toutes) |
| `images.js` | `ds.images.renew` : redemander l’adresse signée d’une image qui a expiré ; le serveur rend `{urls: {clé: adresse}}` ou `{urls: {clé: {src, srcset}}}`, et une image qui a un `srcset` prend le nouveau, ou perd le sien si seule une adresse revient (9.0.0) ; une image revenue redemande les siennes chaque fois qu’elles expirent de nouveau |
| `sheet.js` | `ds.sheet(el, {onOpen, onClose, typing})` : ouvrir et fermer la fiche (sur un téléphone, un pouce qui la tire vers le bas la ferme, sauf si ce qu’elle tient a défilé, un geste de côté ou vers le haut, ou sur un champ, 10.1.0). Sur un écran tactile, elle s’ouvre sans clavier : un champ que la page lui donne en l’ouvrant rend le focus avant que le clavier ne monte, et un champ ne le prend que touché (`typing: true` le garde, pour une fiche qu’on ne fait que taper). Tant que le clavier est là, elle tient au-dessus de lui (`.is-typing`) et le champ touché reste en vue (11.3.0) ; `ds.listSheet({parent, onClose})` (8.6.0) : la fiche d’une liste entière |
| `pick.js` | `ds.pills(root)`, `ds.picker(holder, items, {value, first, limit, empty, placeholder, label, onPick, opener, check, hideEmpty})` ; `start` (10.2.0) : la liste ne garde que les noms dont un mot commence par ce qui est tapé, comme `ds.text.matches` ; `hideEmpty` (9.0.0) : la liste reste cachée tant qu’elle n’a rien à montrer, et Échap la range sans effacer ce qui est tapé ; un choix la range jusqu’à la lettre suivante (9.0.1) |
| `settings.js` | `ds.switch`, `ds.conn`, `ds.conns`, `ds.fields`, `ds.notifications`, `ds.aboutLine` : la case qui enregistre, une connexion, les champs de chiffres, la liste des notifications, la ligne de version (voir [Une page de réglages](#une-page-de-réglages)) |

Les plus utilisées :

* `ds.toast({type, text, action, duration, key})` : la bulle, de type `good`, `info`, `busy` ou `bad`. Une même `key` la change au lieu d’en ajouter une.
* `ds.confirm({title, text, ok, danger, value, placeholder, inputmode, autocomplete, maxlength, wrong, check})` répond par une promesse. Elle remplace `confirm()` et `prompt()`.
* `ds.parseNumber(texte)` lit un nombre comme on l’écrit (8.23.0) : « 1 250 », « 1250,5 », « 1,250.50 », « 1.250,50 », « −12 ». Il rend `null` pour un texte vide et `NaN` pour ce qu’il ne sait pas lire (« 1,2,3 », « 12abc », « 1.2.3 »).
* `ds.number` et `ds.money` prennent `{decimals}`, `{min, max}` et `{signed}` ; `ds.percent(part, {decimals, signed})` écrit « 12 % » ; `ds.time(t, {pad})` « 9h05 ».
* `ds.tabs(holder, items, {value, bar, sub, scroll, end, cls, key, label, dots, onPick})` : des onglets, chaque élément `[clé, nom, icône, couleur]`. La couleur de l’icône (9.0.8) : une couleur CSS ou un jeton (`"--c-bleu"`, `"--patreon"`), posé sur l’onglet en `--tab-ico` ; sans elle, l’icône prend la couleur du texte. `end: ["modeles"]` (9.0.8) met ces onglets à part, au bout de la rangée d’un second niveau (`.is-end`) : les donner en dernier. `dots: {clé: "2 posts sans modèle"}` met le point d’or sur l’onglet où quelque chose attend, ces mots au survol et dans son nom (8.16.0). `sub: true` en fait un second niveau sous les onglets d’une vue (`.tabs.is-sub`, 8.35.0) : depuis 9.0.8, des onglets soulignés, sans cadre ni fond, au petit texte, l’onglet choisi en or sur un trait d’or de 2px, un trait de 1px sous toute la rangée, de la largeur de ce qui la contient ; sur un téléphone, un onglet qui a une icône ne montre qu’elle, sauf l’onglet choisi, qui garde son nom, et chaque nom reste lu (`.tab-label`) ; la rangée tient sur une ligne, et défile avec `scroll: true` si elle ne la tient pas.
* `ds.meter(valeur, total, {label, color, cls, text})` : la barre, remplie de `valeur` sur `total`, `label` lu par un lecteur d’écran, `color` un jeton. Avec `text` (9.0.9), ses mots au-dessus d’elle, en petit texte, un pas plus haut (`.meter-block`, `.meter-text`) : « Disque : 214 Mo sur 2,9 Go » ; `cls` va alors sur l’ensemble. Sans `text`, la barre seule, comme avant. `ds.meter.html` écrit la même chose en HTML.
* `ds.delta(n, {format, invert})` écrit un écart signé dans son ton : « +12 » en vert, « −3 » en rouge, « 0 » sans ton (8.6.0 : « ±0 », que l’étude des cases écarte).
* Les dates en mots, à l’heure de Paris (voir plus bas) : `ds.when`, `ds.ago`, `ds.soon`, `ds.date`, et les durées : `ds.duration`, `ds.every`, `ds.since`.
* `ds.foldCard(card, key, {open})` fait du titre d’une carte le bouton qui la plie ; l’appareil s’en souvient comme d’un `details.fold`.
* `ds.stepper(holder, {value, min, max, of, label, less, more, onChange})` (8.18.0) : un compte entre `min` (0) et `max`, choisi avec − et +, « sur 6 » après lui avec `of: true` ; les flèches du clavier le bougent aussi, Début et Fin vont aux bouts. Il rend `{get(), set(n)}`.

Chaque champ de recherche (`input type="search"`) a sa croix qui le vide (11.1.0) : `ds.js` la pose lui-même, au chargement et dans ce que la page dessine ensuite. Un champ seul est mis dans un `.search-field`, qui reçoit sa `.search-clear` s’il n’en a pas ; une page qui l’écrit déjà garde la sienne, et le champ garde son focus.

Tant que `ds.confirm` est ouverte, Tab tourne à l’intérieur et la page derrière ne répond plus (`inert`).
Une fenêtre (`ds.confirm`, `ds.sheet`, la visionneuse, `ds.pop`) ne se ferme d’un clic autour d’elle que si l’appui et le relâché sont tous deux dehors (8.23.0) : un appui dedans relâché dehors la laisse ouverte. Elles le prennent de `ds._.aroundClick(el, autour, fermer)`.
Avec `check: {label, checked}`, une case paraît sous le champ et la réponse est `{value, checked}`.
Avec `wrong(texte)` (8.23.0), la fenêtre ne répond qu’à un texte juste : `wrong` rend ce qui ne va pas (« Un code de 4 à 8 chiffres »), ou rien. Les mots s’écrivent en rouge sous le champ, la fenêtre reste ouverte, et ils s’effacent dès que le texte change. Avec `inputmode: "numeric"`, le champ ne garde que des chiffres.

## Une liste coupée et sa liste entière (8.6.0)

Une carte montre les premières lignes d’une liste ; « Tout voir, 48 arrivées → » ouvre toutes ses lignes dans une
fiche, les mêmes lignes dans le même ordre. Combien de lignes : cinq par défaut, le réglage « Lignes par liste » de
chaque appli, le double pour une liste seule sur sa carte, jamais une seule ligne cachée (8.7.0, voir
[Règles](regles.md#une-liste-coupée)).

| Fonction | Ce qu’elle fait |
|:--|:--|
| `ds.lists.rows` (8.7.0) | combien de lignes montre une liste coupée : le réglage « Lignes par liste » de l’appli, que la page donne une fois en s’ouvrant (`ds.lists.rows = 8`) ; 5 quand elle n’en donne pas. `ds.cut`, `ds.rank` et `ds.notifications` le lisent à chaque appel |
| `ds.cut(lignes, n)` (8.7.0) | les lignes à montrer : toutes quand elles sont au plus `n + 1` (jamais une seule cachée derrière « Tout voir »), sinon les `n` premières ; `n` vaut `ds.lists.rows` quand il manque, le double avec `"wide"` (une liste seule sur toute la largeur de sa carte, dans un onglet : les derniers posts d’un réseau), ou un nombre. `ds.cut.rows(n)` : ce nombre de lignes |
| `ds.seeAll(holder, {count, shown, words, text, onOpen})` | le lien au pied d’une liste coupée, « Tout voir, 48 arrivées → » (`button.go-link` et la flèche de la planche), seulement quand la liste a plus de lignes qu’elle n’en montre (`count` plus grand que `shown`) ; `words` : le nom des lignes, `["arrivée", "arrivées"]` ou un mot ; `text` : d’autres mots ; `onOpen(bouton)` : ce qu’il ouvre ; rend `null` quand il n’y a rien de plus |
| `ds.listSheet({parent, onClose})` | la fiche d’une liste entière (`.sheet.is-list`), faite une fois et posée en fin de page (ou dans `parent`) ; elle rend la fiche de `ds.sheet`, avec `show({sub, title, list}, depuis)` qui la remplit et l’ouvre, et `fill({sub, title, list})` qui la redessine ouverte, sa liste gardant son défilement. `sub` dit la carte, le compte et la période : « Abonnés · Patreon Alexis · 30 jours » |
| le `more` de `ds.rank` | `ds.seeAll` sous un classement, `shown` étant ses lignes. Sans `count` (8.7.0), le classement reçoit toute la liste : il la coupe lui-même (`ds.cut(lignes, n)`, son option `n` : un nombre ou `"wide"`) et compte `more` sur toutes ses lignes ; avec `count`, il montre les lignes qu’on lui donne |

```js
var sheet = ds.listSheet();
ds.lists.rows = settings.list_rows;   // une fois, en s’ouvrant : le réglage « Lignes par liste » de l’appli
ds.rank("#arrivals", rows, { title: "Derniers membres", more: { words: ["arrivée", "arrivées"],
  onOpen: function (b) { sheet.show({ sub: "Abonnés · Patreon Alexis · 30 jours", title: "Derniers membres",
    list: ds.rank(null, rows, { title: ds.count(rows.length, "arrivée", "arrivées") }) }, b); } } });
// une liste qui n’est pas un classement : ses lignes coupées, puis le lien
var shown = ds.cut(posts, "wide");
list.replaceChildren.apply(list, shown.map(row));
ds.seeAll(foot, { count: posts.length, shown: shown.length, words: "post", onOpen: openAll });
```

Plusieurs liens au pied d’un bloc vont l’un sous l’autre dans un `<div class="go-links">`.

## `ds.api`, le serveur de l’appli

```js
ds.api(method, url, body, {retry, headers, keepalive, progress, cache})
```

* Le jeton contre les requêtes forgées est celui que nomme `<html data-api="X-Bank">` ; une page Spring envoie aussi son jeton CSRF.
* Un objet part en JSON ; un formulaire (`FormData`, `URLSearchParams`) ou un fichier part tel quel.
* `progress(loaded, total)` suit un envoi ; `keepalive` le fait survivre à la page.
* `cache: "default"` laisse le navigateur garder une lecture servie avec son ETag : une base inchangée revient en 304.
* Il réessaie pendant un redémarrage : seule la page de la plateforme (un 502, 503 ou 504 qui n’est pas du JSON) ou l’absence de réponse en est un.
* Une erreur porte `err.status`, `err.code` et `err.body`. `err.code` vaut `restart` ou `offline` quand les essais s’épuisent.
* Après la connexion, la page rouvre où elle était.

## Les dates et les durées en mots

Jamais « 30/11/2026 », « 06h05 » ni « 8 j » sur une page : une date et une durée s’écrivent en mots.

| Fonction | Écrit |
|:--|:--|
| `ds.when(t)` | « aujourd’hui à 6h05 », « hier à 21h04 », « le 1er nov. à 9h00 », « le 18 avr. 2025 à 9h00 » (l’année quand ce n’est pas celle-ci, 9.0.0) |
| `ds.when(t, "long")` (8.5.0) | le mois en entier, l’année quand ce n’est pas celle-ci : « le 30 novembre à 6h05 », « le 3 janvier 2027 à 6h05 » ; pour une page de réglages |
| `ds.ago(t)`, `ds.ago(t, "long")` | « à l’instant », « il y a 3 min », « il y a 1 h », « il y a 2 h 5 min », puis comme `ds.when` à partir de six heures |
| `ds.soon(t)`, `ds.soon(t, "long")` | « dans un instant », « dans 2 min », puis comme `ds.when` à partir d’une heure |
| `ds.date(t)` | « 30 novembre 2026 » ; `"weekday"`, `"month"`, `"day"`, `"row"`, `"short"` |
| `ds.date(t, style, {year})` (9.0.0) | un jour et son mois disent leur année quand ce n’est pas celle-ci, à Paris : « 9 nov. », « 18 avr. 2025 », « lundi 9 novembre 2025 » ; `{year: false}` ne l’écrit jamais (une date sous un titre qui la dit, les colonnes d’une semaine du calendrier), `{year: true}` toujours ; dans des options d’Intl, `year: false` aussi |
| `ds.date(t, "relative")` | « aujourd’hui », « demain », « dans 8 jours », « il y a 3 jours », en jours jusqu’à deux mois, puis en mois et en ans comme `ds.duration` (« il y a 7 mois », « il y a 1 an et 3 mois », 8.34.0) : « l’accès expire » + `ds.date(fin, "relative")` |
| `ds.date(t, "heading")` | un jour au-dessus de ses lignes : « Vendredi 6 novembre », « Vendredi 6 novembre 2025 » |
| `ds.time(t)` | « 6h05 », jamais « 06h05 » (sauf `{pad: true}`, pour une colonne) |
| `ds.duration(jours)` | « 8 jours », « 2 mois », « 1 an et 3 mois » |
| `ds.every(secondes)` | « toutes les 5 min », « toutes les heures », « toutes les 2 h » (8.6.0 : « toutes les 2h »), « tous les jours » |
| `ds.since(t)` | le temps passé, « 3 min », « 1 h », « 2 h 5 min » ; `""` à l’instant, `null` à partir de six heures |
| `ds.count(n, un, plusieurs)` | le chiffre et son mot, les milliers à part : « 1 000 fiches » |

`t` est une `Date`, un texte ISO ou un nombre de millisecondes (ou de secondes, sous 10¹²). Les pièces d’une page de
réglages s’en servent : les dernières notifications envoyées disent `ds.ago(t, "long")`.

Un temps passé ou à venir est arrondi à la minute, puis coupé en heures et en minutes, et s’écrit comme une durée du
journal (8.5.1) : « 1 h », « 1 h 30 min », jamais « 1h00 », « 1h60 » ni « 1h30 », qui disent une heure du jour.

## Une page de réglages

Les pièces de `settings.js` (dans `ds.js`, pour toutes les applis) et les réglages d’une synchro (`ds.jobs`, dans
`ds-tools.js`). Leur allure est dans `settings.css`, sous `.settings` : voir [Composants](composants.md#la-page-de-réglages).

### `ds.fields(holder, champs, {onChange, onSave, prefix})`

Des champs de chiffres, par groupe : `[{group, key, label, help, value, default, min, max, unit, decimals}]`.

* `decimals` (8.26.0) : un chiffre à virgule, avec au plus autant de décimales (`1` : « 24,6 % »). Il se tape avec une virgule ou un point (`inputmode="decimal"`), s'écrit avec la virgule de la page, sa ligne « Par défaut » aussi, et part en nombre (`onSave("rate", 24.6)`). Sans lui, des chiffres seuls, comme avant.

* `unit` : un mot (« min », « % », « € ») ou ses deux formes (`["jour", "jours"]`), qui s’accordent au chiffre. Une longue unité (« vérifications ratées d’affilée ») prend la place qu’il lui faut (8.5.1) : une ligne sur un ordinateur, deux au plus sur un téléphone ; les champs d’un groupe partagent leurs colonnes, leurs cases l’une sous l’autre et leurs unités après elles.
* La ligne sous le champ écrit les milliers à part et l’unité après le défaut et après les bornes (8.5.0) : « Par défaut 1 000 fiches, entre 100 et 100 000 fiches. », « au moins 5 min » avec `min` seul, « au plus 60 min » avec `max` seul. Elle passe à la ligne quand elle ne tient pas (8.5.1).
* `onChange({edited, wrong})` après chaque touche : ce qui est changé (`{key: "texte tapé"}`), le nombre de valeurs hors des bornes.
* `onSave(key, valeur, champ)` (8.5.0) : chaque champ s’enregistre seul quand on le quitte changé et dans ses bornes, comme un interrupteur ; une promesse. Réussi, une bulle dit « Enregistré. » ; refusé, le chiffre revient et une bulle rouge dit pourquoi.
* `prefix` (8.5.0) : le début des `id` de ses champs (`f-` par défaut), pour deux listes sur une même page.
* Il rend `{edited(), wrong(), saved()}` : `saved()` (8.5.0), une fois enregistré, fait de ce qui est tapé la valeur des champs.

```js
var f = ds.fields("#fields", [
  { group: "Listes", key: "rows", label: "Lignes par page", value: 24, default: 24, min: 6, max: 100 },
  { group: "Archives", key: "keep", label: "Garder les fiches fermées", value: 1000, default: 1000, min: 100, max: 100000, unit: ["fiche", "fiches"] }
], { onChange: function (st) { save.disabled = !Object.keys(st.edited).length || st.wrong > 0; } });
form.onsubmit = function (e) { e.preventDefault(); ds.api("POST", "/api/settings", { values: f.edited() }).then(f.saved); };
```

### Les réglages d’une synchro, dans `ds.jobs` (8.5.0)

Une synchro de `ds.jobs` peut porter `settings` (ses champs, comme ceux de `ds.fields`), `advanced` (les réglages
techniques, repliés sous « Avancé ») et `save(edited)` (son enregistrement, une promesse ; `edited` : `{key: "texte tapé"}`).

* Avec eux, « Réglages » se place avant « Journal » (`[data-job="settings"]`, `aria-expanded`) et ouvre sous la synchro un formulaire (`form.job-settings#job-<key>-settings`) : ses champs, « Avancé », et « Enregistrer » avec ce qui est tapé dit à côté (« 1 réglage modifié, pas encore enregistré. »).
* Enregistré, les chiffres restent et « Enregistré. » le dit ; refusé, les mots du serveur en rouge.
* La page qui redessine ses synchros (toutes les 30 s, à chaque passage) garde ce qui est tapé, et le focus où il était ; sans rien de tapé, les champs prennent les nouveaux chiffres donnés.
* Une synchro sans eux ne change pas. Les `id` des champs sont `job-<key>-<champ>`.
* Un champ peut nommer sa ligne (8.32.0, `part` : la `key` d'une ligne de `parts`) : il se range sous le nom de cette ligne, écrit comme sur la carte, dans l'ordre donné. Le premier champ d'une ligne est son rythme, « Toutes les [20] min » ; puis ses autres chiffres. Un champ sans `part` reste sans titre, en tête.

```js
ds.jobs("#jobs", [{ key: "notion", label: "Notion", state: true, when: "Toutes les 5 min · dernier passage il y a 3 min",
  settings: [{ key: "notion_every", label: "Passage toutes les", value: 5, default: 5, min: 1, max: 60, unit: "min" }],
  advanced: [{ key: "notion_rows", label: "Fiches lues au plus par passage", value: 1000, default: 1000, min: 100, max: 100000, unit: ["fiche", "fiches"] }],
  save: function (edited) { return ds.api("POST", "/api/settings", { values: edited }).then(load); },
  run: function () { return ds.api("POST", "/api/jobs/notion/run"); } }], { logsLink: RENDER_LOGS, reload: load });
```

### `ds.notifications(holder, données, {onToggle, onSave, onTest})` (8.5.0)

La liste d’une carte « Notifications », la même dans les trois applis, sur toute la largeur de sa carte (8.6.0). Rappelée
sur le même holder, elle se redessine ; elle rend son élément (`.notify`), sans holder aussi. Chaque interrupteur est avant
le nom de sa sorte. Un serveur écrit la même liste sans script : voir [Composants](composants.md#écrit-par-le-serveur-sans-script).

| Donnée | Ce que c’est |
|:--|:--|
| `phone: {linked, text, action, name}` | la première ligne, comme une connexion : « Téléphone », son point, relié ou ce qui manque et où le mettre (`text`, les mots de l’appli, jamais une clé), un lien (`action`, comme celle de `ds.conn`) ; `null` : pas de ligne |
| `kinds: [{key, name, level, on, text, fields}]` | une ligne par sorte : son nom, son niveau en mot (`"urgent"`, `"normal"`, `"discret"`, ou la priorité de Pushover : 1 et 2 urgent, 0 normal, −1 et −2 discret), son interrupteur (`on`), une ligne sous son nom (`text`), des chiffres sous elle (`fields`, comme ceux de `ds.fields` : un seuil, un délai), chacun enregistré quand on le quitte |
| `columns: [{key, label, test}]` | la variante à une colonne d’interrupteurs par moyen (Selecta : « Téléphone », « Mail ») ; `on` est alors `{phone: true, mail: false}`, un moyen jamais pris `null` (« — ») ; chaque colonne peut avoir son bouton de test (`test` : ses mots). Ses interrupteurs ouvrent la ligne, avant le nom, sous le nom de leur colonne (8.6.0 : ils étaient au bout) |
| `sent: [{t, title, level, way}]` | « Dernières envoyées », la plus récente d’abord : quand (`ds.ago(t, "long")`), ce qu’elle disait, son niveau ; `way`, la colonne par où elle est partie ; `[]` : « Rien d’envoyé pour l’instant. ». Les cinq dernières, six quand il y en a six (`ds.cut` et le réglage de l’appli, `ds.lists.rows`, 8.7.0 ; `last` : un autre nombre), puis « Tout voir, 20 envoyées → », qui les ouvre toutes dans une fiche (`ds.listSheet`) ; le test reste en dernier (8.6.0) |
| `title`, `test` | le titre des sortes (« Ce qui part » par défaut ; « Ce qui me prévient » pour Selecta), les mots du bouton de test |

| Option | Quand |
|:--|:--|
| `onToggle(sorte, on, moyen)` | un interrupteur bouge ; une promesse : refusée, il revient avec une bulle rouge (`moyen` : la clé de la colonne, rien sans colonnes) |
| `onSave(champ, valeur, sorte)` | un chiffre est quitté changé et dans ses bornes |
| `onTest(moyen)` | « Envoyer une notification de test » : le bouton attend, une bulle verte dit qu’elle est partie (ses mots si la promesse en rend), une rouge pourquoi pas ; pas de test du téléphone tant qu’il n’est pas relié ; sans `onTest`, pas de bouton |

```js
ds.notifications("#notify", {
  phone: { linked: true, text: "Relié à Pushover : les notifications arrivent sur ton téléphone." },
  kinds: [{ key: "big", name: "Grosse dépense", level: "normal", on: true,
            fields: [{ key: "big_from", label: "À partir de", value: 300, default: 300, min: 50, max: 5000, unit: "€" }] },
          { key: "version", name: "Nouvelle version en ligne", level: -1, on: false }],
  sent: [{ t: "2026-11-30T06:05:00Z", title: "Grosse dépense : 412 €", level: "normal" }]
}, { onToggle: function (kind, on) { return ds.api("POST", "/api/notify", { kind: kind, on: on }); },
     onSave: function (key, value) { return ds.api("POST", "/api/settings", { values: { [key]: value } }); },
     onTest: function () { return ds.api("POST", "/api/notify/test"); } });
```

### `ds.conn` et `ds.conns(holder, lignes)`

Une ligne `{name, tone, details, action}` : son point (`tone`, `"good"` ou `"bad"`), son nom, ses détails (un texte, ou
`{text, tone}`), son action. Une action dit où elle mène (8.5.0) :

| Action | Écrit |
|:--|:--|
| `{href: "https://dashboard.render.com/…", site: "Render", text: "variables"}` | « Render · variables ↗ », dans un nouvel onglet : un autre site, puis sa page |
| `{href: "https://…", text: "Ouvrir Notion"}` | « Ouvrir Notion ↗ » |
| `{href: "/settings#banks", text: "Renouveler l’accès"}` | « Renouveler l’accès → » : une page de l’appli, un verbe |
| `{text: "Demander le code", run: fn}` | un bouton doré qui lance `fn()` (une promesse), occupé pendant, une bulle rouge s’il échoue |
| `[action, action]` | plusieurs côte à côte (`.conn-acts`), sous les détails sur un téléphone |
| un nœud | tel quel |

`ds.conn.html(ligne)` écrit la même ligne en HTML, pour une page qui écrit des textes : son nom et ses détails en HTML,
son action en HTML ou comme ci-dessus.

Le nom a sa propre boîte à côté du point (9.0.9) : un lien qu’un iPhone pose sur un de ses mots (une adresse, un nom,
« tâches ») reste dans la ligne, sans la couper. Une page qui écrit ses lignes à la main fait de même :
`<span class="name"><i class="sync-dot is-good" aria-hidden="true"></i><span>Google · agendas et tâches</span></span>`.

### `ds.switch({label, on, help, text}, save)`

L’interrupteur qui enregistre tout de suite : `save(on)` rend une promesse ; il attend, puis revient avec une bulle
rouge si c’est refusé. `text: false` : sans mots à côté, son nom seulement entendu.

### `ds.aboutLine({app, version})` (10.3.0)

La ligne du bas d’une page de réglages, sous sa dernière carte : « Bank · version a8edadd · design system 10.3.0 ». Elle
rend son élément (`p.about-line`), que la page pose à la fin de sa page.

* `app` : le nom de l’appli ; `version` : ce que son serveur met en ligne, le plus souvent son commit. Un commit entier
  est coupé à 7 signes, comme git l’écrit. Sans `version`, la ligne ne dit que l’appli et le design system.
* « design system 10.3.0 » est le numéro que la page a chargé (`ds.release`, écrit par `scripts/build.sh` à la fin de
  `ds.js`), pas celui qu’elle croit lier : une vieille copie gardée par le téléphone s’y voit. Il mène à la vitrine, dans
  un autre onglet (l’appli posée sur l’écran d’accueil n’a pas de bouton retour).

```js
document.querySelector(".wrap").append(ds.aboutLine({ app: "Bank", version: server.version }));
```

## Ce qui marche sans code

| Balisage | Ce qu’il fait |
|:--|:--|
| `tr.is-link` avec un lien `a.row-link` ou un `data-href` | la ligne entière s’ouvre ; une case `.tile.is-link` aussi |
| `<form data-confirm="…" data-confirm-ok="…">` | le formulaire demande avant de supprimer |
| `.btn.is-busy` | le bouton occupé, qui tourne |
| `<template data-toast data-type data-text>` | la bulle laissée par le serveur après une redirection |
| `details.fold[data-fold]`, `.ct.fold[aria-expanded]` | les sections qui se replient, l’appareil s’en souvenant |
| `[data-copy]` | un bouton qui copie, sans script à lui ; au bout d’une ligne, une icône discrète (`button.icon-link`, 13.3.0) |
| `<input placeholder="…" data-fill>` | Tab, dans le champ vide, y écrit son placeholder ; un second Tab passe au suivant (11.4.0). Seulement sur un champ marqué : la plupart des placeholders disent quoi écrire (« Nom du client »), pas quoi garder |
| un champ texte rempli que la page focalise | son curseur se met après le texte, et non avant la première lettre (11.4.0) |

## `ds-tools.js`, pour Bank et Studio

Il se lie après `ds.js`, dont il prend la bulle, le serveur et le noyau.

| Source | Fonctions |
|:--|:--|
| `tools.js` | `ds.drawer(holder, {onChange})`, `ds.status(holder, {summary, late, rows, link})`, `ds.jobs(holder, jobs, {logsLink, reload})` (avec leurs réglages, 8.5.0 : voir [Une page de réglages](#une-page-de-réglages)), `ds.busy`, `ds.trouble(key, {name, text, retry, check})` |
| `query.js` | `ds.query`, la langue de recherche ; `ds.filters`, le panneau de filtres ; `ds.filterChips`, les filtres en cours |
| `table.js` | `ds.sortable(table, {by, up, key, menu, onSort})` |
| `calendar.js` | `ds.calendar(holder, {view, value, today, items, panel, row, body, years, lines, onChange, ready})` |
| `chart.js` | `ds.chart.line`, `lines`, `bars`, `donut`, `heat`, `spark`, `split` |
| `figures.js` | `ds.rank(holder, rows, options)`, `ds.minitiles(holder, items)`, `ds.verdict(holder, ratio, options)`, `ds.periodPick(holder, options, {value, onPick, label})` |
| `reorder.js` | `ds.reorder(list, {item, handle, onEnd})`, à la souris, au doigt ou au clavier |
| `datepick.js` | `ds.datePick(holder, {value, quick, modes, min, max, onPick, opener})` ; `ds.datePick.label`, `step`, `of`, `kind` |
| `live.js` | `ds.version`, le témoin de nouvelle version ; `ds.stream`, le direct du serveur ; `ds.keep`, la copie sur l’appareil (`get`, `put`, `del`, `fresh`) |

* `ds.minitiles(holder, [{label, value, unit, delta, note, tone}])` : `delta`, la ligne qui compare sous le chiffre (8.6.0), du ton de son signe (« + » en vert, « − » en rouge) sauf si `tone` (`good`, `bad`, `mid`) en dit un autre ; le ton colore cette ligne, jamais le chiffre, qui garde la couleur de son thème, l’encre dans Atelier, l’or dans Vitrine (8.6.0 : il colorait le chiffre). Un titre long passe à la ligne dans une case étroite (8.6.0).
* `ds.verdict(holder, ratio, {words, high, low})` : son rapport à un chiffre près après la virgule, « ×1,4 », « ×2 » (8.9.0 : 8.6.0 n’écrivait que son mot), en vert à partir de 1,2 fois l’habituel, en jaune à partir de 0,8, en rouge dessous ; son mot et « par rapport à un post habituel » sous le pointeur (« fort par rapport à un post habituel »). `words` : la grande forme, son rapport plus grand. `note`, dans la grande forme : le chiffre d’où vient le rapport, sur une petite ligne dessous (« 48 likes », « 26,9k vues », 8.10.0), à lire contre l’habituel écrit au-dessus de la liste ; il est lu avec le rapport.
* `ds.rank(holder, rows, {title, note, empty, plain, more, n})` : `more: {count, words, text, onOpen}` (8.6.0) écrit « Tout voir, 48 arrivées → » sous le classement quand la liste entière (`count`) a plus de lignes que lui (`ds.seeAll`). Sans `count` (8.7.0), `rows` est la liste entière : il la coupe lui-même (`ds.cut(rows, n)`, cinq lignes ou le réglage de l’appli, `"wide"` le double) et compte sur toutes ses lignes.
* `ds.drawer` : sa mise en page `.side-layout[data-drawer]`, `data-drawer-toggle`, `data-drawer-close` ; `mark(true)` pose le point d’or `.filter-pip`.
* `ds.busy` : `start(text, {key})`, `pct(p)`, `say(word)`, `done()`, `done(false)` (s’arrête sans rien dire, la page est passée ailleurs), `fail(word)` (le chargement a échoué : « Échec » en rouge quatre secondes). Un lecteur d’écran entend les mots de `start`, puis « Chargement terminé » ou le mot de l’échec. La roue ne tourne que pendant le chargement (9.0.10) : cachée, elle ne tourne plus.
* `ds.jobs` dessine des boutons de ds, `[data-job="settings"]` (8.5.0), `[data-job="journal"]` et `[data-job="run"]`, et le point `.sync-dot` dans son ton. Redessinées, ses synchros gardent le focus où il était.
* Son journal (8.4.0) lit des lignes en morceaux (`t`, `level`, `text`, `where`, `took`, `run`, `pass`, `by`) et les montre en passages repliables, le plus récent en haut, avec le choix « Tout », « Soucis », « Détail » : voir [Les journaux](journaux.md).
* Le titre d'une synchro est son nom seul ; son rythme ouvre la ligne dessous (« Toutes les 5 min · dernier passage il y a 3 min · prochain dans 2 min »). Une synchro qui a des lignes (`parts`) n'en a pas (8.32.0) : chaque ligne dit son rythme et ses heures, et son `when` n'est pas dessiné.
* Une synchro qui fait plusieurs choses les montre avec `parts` (7.9.0) : une ligne chacune (`ul.job-parts`), son point, son nom et son rythme (`.job-part-name`, `.job-part-every`), puis quand elle est passée et repasse (`.job-part-when`), en rouge quand son `state` est `false`.
* Une ligne qui se met en pause a son interrupteur en tête, contre son nom (`on` et `toggle(on)`, qui rend une promesse, 8.0.0 ; en tête depuis 8.0.1) ; arrêtée, elle est grise (`li.is-off`) et son point se dit « en pause ». La rangée d'interrupteurs à part (`subs`) n'existe plus depuis 8.0.0 : chaque interrupteur est en tête de sa ligne.
* `ds.chart.line` prend `format`, `formatDay`, `floor` (une échelle jusqu’à 0) et `ref` (un niveau à sa vraie hauteur).
* Un point de `ds.chart.line` peut porter son heure (8.17.0, le cours d’une action toutes les 15 minutes : `x` vaut « 2026-11-05T09:00+01:00 »). Sous la courbe, on lit son jour ; sous le doigt, son jour et son heure (« 5 nov. à 9h00 »).
* `ds.chart.lines` prend des points de jours, de semaines ou de mois (8.11.0) : chaque mois est marqué à son premier point, un sur deux au-delà de sept, et au-delà de deux ans chaque année (« 2024 »), une sur deux au-delà de dix. `formatDay(x)` écrit la date d’un point dans la bulle (« novembre 2026 » pour un mois).
* `bars` et `donut` prennent `value` et `onPick` ; `heat` et `spark` prennent `tip` ; `bars` avec `pairs` dessine des barres en paires.
* `lines` (8.2.0) dessine plusieurs courbes sur une échelle qui les suit, la dernière valeur de chacune à droite, et une légende qui allume ou éteint chaque courbe (`keys`, `onToggle`). La colonne des dernières valeurs a la largeur de la plus longue (8.12.1).
* `bars` avec `average` écrit la valeur de la moyenne au bout de sa ligne pointillée (8.27.0) : « moy. » au-dessus du chiffre (« 2,9k€ », comme l'échelle), à droite des barres, la ligne pointant entre les deux. Les barres laissent la place qu'il faut.
* `bars` prend `top` (8.1.0) : la valeur que son échelle doit atteindre. Deux graphiques côte à côte qui reçoivent le même `top` (le plus haut des deux) ont la même échelle, et leurs barres se comparent.
* `ds.calendar` avec `ready` garde le mois affiché tant que l’appli lit encore les jours demandés.

## `ds-photo.js`, pour les pages de photos

| Source | Fonctions |
|:--|:--|
| `viewer.js` | `ds.viewer(holder, items, {start, onChange, onClose, label, from})`, qui rend une poignée (`go`, `next`, `prev`, `update`, `close`) ; `ds.viewer.bind(container, {item, label, onChange, onClose, fields})`, ou `<div data-viewer>` sans code (`item` et `label` lus sur `data-viewer` et `data-viewer-label` quand `bind` ne les donne pas, 9.0.3) ; `fields(lien, i)` (9.0.3), appelée pour chaque photo au clic, rend ce que ses attributs ne disent pas, `{caption, links, actions}` comme un élément de `ds.viewer`, ou `null` ; l’élément garde son lien dans `el` (`onClick(i, item, handle)` le retrouve dans `item.el`) ; `ds.viewer.thumb(items, {label, caption})`, le carré des photos d’un post en tête de sa ligne ; `ds.viewer.strip(items, {label, caption})`, une rangée de vignettes au format d’une story ; dans l’une et l’autre, la petite photo prend `thumbSrcset` et `thumbSizes` (9.0.3, tels quels sur son `<img>`, `sizes` à 48px, ou 56px pour une story, s’il manque), et la grande `srcset` et `sizes` ; sans eux, rien ne change ; chacune son chiffre dessous (`figure`), ou sa date (`date`, 9.0.2 : écrite par `ds.date`, l’année d’une autre année sur sa propre ligne, jamais plus large que la vignette), la couleur de son verdict (`tone`), la meilleure en or (`best`) ; les liens d’une photo (9.0.0), sur leur propre ligne sous sa légende, qui passe à la ligne quand ils ne tiennent pas, sans plafond (9.0.2) : `links: [{href, text, out}]` sur un élément (`link: {href, text}` pour le seul post), `data-links` en JSON sur un lien d’une grille ; `out: true` sort vers un autre site (« Voir le post », https seulement, nouvel onglet, la flèche qui sort de `i-external`), en pastille bordée d’or, haute d’un doigt, les pastilles d’un doublon côte à côte en tête de la ligne (9.0.2) ; `icon` (une icône de la planche, `i-patreon`, `i-xlogo`, `i-bsky`, `i-ig`) et `label` (le nom du site), avec `text` (la date) : `{href, out: true, icon: "i-patreon", label: "Patreon", text: "12 juin 2024"}` s’écrit « Patreon, 12 juin 2024 ↗ » sur ordinateur et, sur téléphone, le logo et ↗ seuls, le nom et la date lus mais cachés (9.0.7 ; le logo puis la date en 9.0.4), pour que deux pastilles et « Ses chiffres (2) » tiennent sur une ligne ; son nom et sa date s’affichent aussi sous le pointeur, avant le `title` de l’appli (« Patreon, 12 juin 2024 · Le col au matin ») ; sans `icon`, `label` s’écrit devant `text` partout ; `title` (le texte qui s’affiche sous le pointeur, 9.0.5) ; `end: true` met le lien au bout de la barre, après les actions : dans le coin en bas à droite sur ordinateur, au bord droit de la seconde ligne sur téléphone, les actions à gauche (« Ses chiffres », 9.0.5) ; sans action ni autre page, au bord droit de la ligne des posts, qui défilent dans la place qui reste (9.0.6) ; un clic sur la croix d’une case (`.tile-remove`) n’ouvre pas la visionneuse (9.0.5) ; sur téléphone, deux lignes au plus (9.0.4) : les posts, puis les pages et les actions, chacune défilant de côté, fondue du côté où il en reste, quand même les logos ne la tiennent pas ; sans lui une page de l’appli (« Voir le détail », la flèche →), un `.go-link` doré, où l’on va une fois la visionneuse fermée ; les actions d’une photo (9.0.2), `actions: [{text, icon, onClick}]`, des `button.go-link` dorés après les liens, qui ne ferment rien : `onClick(i, item, handle)`, et l’appli redessine la légende, les liens et les actions de la photo montrée par `handle.update({caption, links, actions})` ou `ds.viewer.update(…)` (la visionneuse ouverte) ; tout cela dans `ds.viewer.thumb` et `ds.viewer.strip` aussi ; dès qu’une photo a une légende ou des liens, leurs lignes restent pour toutes, pour que les photos gardent leur taille ; la légende n’est jamais coupée de « … » : elle passe à la ligne autant qu’il faut, et la place de la plus longue est gardée pour chaque photo, une courte au bas de cette place, pour qu’aucune photo ne bouge (9.0.8) ; `caption` peut être une liste de morceaux, `["AP_1204 · ", {text: "Nora Vidal", href: "#annuaire/nora"}]` : un texte s’écrit tel quel, `{text, href}` est un lien vers une page de l’appli (http(s) seulement, comme un lien de la barre ; une autre adresse reste du texte), dans les lettres de la légende, en or, souligné au survol, qui ferme la visionneuse et suit l’adresse ; la légende se lit comme une phrase avec son lien, et ses mots sont l’`alt` de la photo (9.0.8) ; en attendant la grande photo, la vignette (`thumb`) tient déjà sa boîte, à son format (9.0.2) |
| `photogrid.js` | `ds.photogrid(grid, {sizes, size, key, slider, masonry})` |
| `photokit.js` | `ds.dropzone(zone, {input, button, onFiles, one})`, `ds.upload(files, {url, part, list, field, concurrent, total, retry, done, fail})` : avec `part` (une taille en octets), un gros fichier part en morceaux, repris où le serveur l’attend (`409 {next}`) |

Sans `ds.js`, la visionneuse n’a pas de bulle pour dire qu’une photo n’a pas pu s’ouvrir.

## `ds-site.js`, pour le site

| Balisage ou fonction | Ce qu’il fait |
|:--|:--|
| `<div id="nav" data-title data-links data-cta-href data-cta-label>` | devient la barre et son menu de téléphone ; un lien vers `#…` y descend en douceur ; un `data-cta-label` vide n’y met aucun bouton (11.7.0) |
| `<div id="back-button" data-href data-label data-menu-label>` | devient le lien retour, sur la photo, dans la barre et en tête du menu |
| les galeries d’une page d’événement | s’ouvrent dans la visionneuse quand `ds-photo.js` est là, d’un clic, d’Entrée ou d’Espace |
| `ds.icon(name, cls)` | une icône du fichier `icons-X.Y.Z.svg` posé à côté |
| `ds.json(url)` | lit un fichier JSON (les Gists du site) une seule fois par page |
| `ds.ready(...waits)` | ôte l’écran de chargement une fois ces attentes et la photo d’en-tête arrivées |
| `ds.photo(src)`, `ds.images(root)` | attendent des photos |
| `ds.screens()` | fait défiler l’accueil écran par écran, avec ses points |
| `ds.newsletter(form, {url, fields, check, sending, done})` | le formulaire de la newsletter : l’adresse vérifiée, le bouton occupé, les mots du serveur sous le champ |
| `ds.choicePanels(holder)` | les choix d'un `.choice-panels` : le choix coché montre le `.choice-panel` de même rang et cache les autres, le premier tant que rien n'est coché ; ceux de la page sont branchés au chargement, un bloc dessiné plus tard se branche avec cette fonction |
| `ds.validate(form, {words})` | les contrôles d’un formulaire : à l’envoi, chaque champ obligatoire vide, chaque adresse fausse, chaque case à cocher, chaque chiffre hors de ses règles le dit en rouge sous lui (au pied de son `.field-group` : sous un chiffre et son unité, 8.23.1), et rien ne part ; ensuite il se corrige à mesure qu’on tape. Les boutons radio d’un `.choices` sont un seul champ : une ligne sous les cases, tue dès qu’on en choisit une. Ses mots : le `data-error` du champ (ou du `.choices`), sinon ceux de ds. Un champ requis rempli d’espaces est vide (8.23.0) |
| `ds.parseNumber(texte)` | un nombre lu comme on l’écrit, `null` pour rien, `NaN` pour ce qu’il ne sait pas lire (voir plus haut) |

Cachés, la barre et le menu fermé ne se laissent pas atteindre au clavier. Ouvrir le menu y mène le clavier ; Échap le ramène au bouton.
