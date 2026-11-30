# 📜 Les journaux

Comment chaque appli écrit ses journaux (Studio, Bank et son relais, Selecta, le site), et comment le panneau « Journal »
de `ds.jobs` les montre. Les mêmes règles partout, pour qu'une ligne se lise seule, d'un coup d'œil.
[← Retour au README](../README.md)

## Une ligne

Une ligne dit, dans cet ordre :

| Morceau | Ce que c'est | Exemple |
|:--|:--|:--|
| l'heure | l'heure vraie, celle où la chose s'est passée, à l'heure de Paris, même si la ligne est écrite plus tard | `14:08:11` |
| le niveau | un des quatre niveaux, plus bas | `Info` |
| le « où » | la synchro, puis le compte, puis la ligne des réglages, avec les noms de la page des réglages | `[Patreon · Alexis · Posts]` |
| le message | ce qui s'est passé et le résultat, en une phrase qui se lit seule | `1 018 posts sur Patreon, 1 020 dans Notion : aucun nouveau ni modifié` |
| la durée | ce qu'a duré la chose, à la fin | `en 13,9 s` |

Sur Render, la ligne est du texte :

```
14:08:11 INFO [Patreon · Alexis · Posts] 1 018 posts sur Patreon, 1 020 dans Notion : aucun nouveau ni modifié, en 13,9 s
```

Dans le panneau, le niveau, le « où » et la durée deviennent des colonnes, et la synchro n'est pas répétée : c'est
celle du panneau.

## Les niveaux

| Niveau | Mot | Pour |
|:--|:--|:--|
| `info` | Info | ce qui s'est passé, et qui est normal |
| `warning` | Attention | un souci qui n'empêche pas le reste, ou qui demandera un geste (une clé qui expire dans 3 jours) |
| `error` | Erreur | ce qui n'a pas marché : la ligne dit quoi, pourquoi en mots, et la suite (« nouvel essai à 14h30 », « rien n'est perdu ») |
| `debug` | Détail | pour chercher une panne : les nouveaux essais, les étapes fines, le message technique ; caché par défaut |

* Ce qui est attendu n'est jamais une erreur : Fortuneo qui demande son code, un nouvel abonné encore inconnu de Brevo.
* Un nouvel essai qui finit par marcher est un Détail, et la ligne du résultat le dit (« au 2e essai »).
* Le niveau seul fait la couleur : aucun ✖, ⚠, ✓ ni `=====` écrit à la main.

## Le « où »

* Toujours dans le même ordre : la synchro, le compte, la ligne des réglages. `[Patreon · Alexis · Revenus, ventes et boutique]`.
* Avec les noms de la page des réglages, jamais d'autres : pas « Exports » quand la page dit « Revenus, ventes et boutique ».
* Une ligne qui ne tient pas à un compte s'en passe : `[Notion · Annuaire]`.
* Une personne ou une chose privée est désignée par un numéro : `[Connexion · client n° 12]`, `[Sélection · galerie n° 42]`.
* Ce qui ne tient à aucune synchro (connexion, réglages, démarrage, webhooks) va dans le journal « Serveur ».

## Le message

* En français, sans mot de code : ni nom d'exception, ni réponse brute d'une API. « Notion ne répond pas (délai dépassé) »
  plutôt que « ReadTimeout ». Le message technique va dans une ligne Détail.
* Une phrase qui se lit seule : jamais un « le », « il » ou « ça » qui renvoie à la ligne d'avant.
* Chaque chiffre a son mot : 1 018 posts, 3 200 abonnés, 2e essai sur 6. Les milliers avec une espace.
* Une durée à la fin : « en 13,9 s » sous 10 s, « en 23 s », « en 1 min 2 s », « en 1 h 5 min ».
* Une ligne courte : 160 signes environ. Une liste s'arrête à cinq éléments, puis « et 12 autres ».

## Rien de privé

Jamais dans un journal : un e-mail, le nom d'un client, d'un membre ou d'une modèle, un téléphone, le montant d'une
personne, un code, un mot de passe, un jeton, un cookie, une adresse avec ses paramètres, une réponse brute d'une API
(elle peut citer ce qu'une personne a tapé). On compte (« 3 membres arrivés ») et on désigne par un numéro.

## Un passage

Un passage s'ouvre et se ferme, pour toutes les synchros :

* sa première ligne dit ce qui l'a lancé : l'horloge, la main (un clic sur « Lancer »), un webhook, le démarrage du serveur ;
* sa dernière dit comment il a fini, en combien de temps, et ce qui a raté.

```
14:07:58 INFO [Patreon] Passage lancé à la main : toutes les lignes en marche
14:09:10 INFO [Patreon] Passage fini en 1 min 12 s : 1 post ajouté, 1 erreur
```

## Ce que l'appli envoie au panneau

`GET /api/jobs/<clé>/logs?after=<n>` répond `{lines, last}` : les lignes écrites après la n-ième, et le numéro de la
dernière. Chaque ligne vient en morceaux, pas en texte :

| Champ | Ce que c'est |
|:--|:--|
| `t` | l'heure, en secondes depuis 1970 |
| `level` | `info`, `warning`, `error` ou `debug` |
| `text` | le message, sans le « où » ni la durée |
| `where` | le « où » sous la synchro, une liste : `["Alexis", "Posts"]` |
| `took` | la durée, en secondes |
| `run` | le passage auquel la ligne appartient : le même numéro pour toutes ses lignes |
| `pass` | `start` pour la ligne qui ouvre le passage, `end` pour celle qui le ferme |
| `by` | sur la ligne `start` : `clock`, `hand`, `webhook` ou `boot`, ou les mots de l'appli ; son `text` dit le reste (« post publié ») |

Sur la ligne `end`, `text` dit le résultat (« 1 post ajouté », « rien de changé ») et `took` la durée du passage.

## Le panneau « Journal »

`ds.jobs` le dessine sous chaque synchro (voir [Les fonctions](fonctions.md)) :

* chaque passage est un bloc qui se replie, le plus récent en haut, ses lignes dans leur ordre ;
* la tête d'un bloc dit l'heure et ce qui l'a lancé, puis comment il a fini, sa durée, ses erreurs et ses attentions ;
* le dernier passage, celui en cours et ceux qui ont une attention ou une erreur sont ouverts, les autres repliés ;
* chaque ligne a ses colonnes : l'heure, le niveau en mot, le « où » et le message, la durée ;
* « Tout » montre tout sauf le détail, « Soucis » les attentions et les erreurs, « Détail » tout ; le choix reste sur l'appareil ;
* sur un téléphone, l'heure, le niveau et la durée tiennent sur une ligne, le « où » et le message dessous.

Une ligne écrite avant 8.4.0 (seulement `{t, level, text}`) se lit encore : ses ✖ et ⚠ donnent son niveau, et une
ligne « ===== … » ouvre un passage. Ce n'est que pour le temps où les applis passent aux morceaux.

## Les vérifications

Chaque appli vérifie ses journaux par un test, comme elle vérifie le design system : chaque ligne a son « où », aucun ✖,
⚠ ni `=====` écrit à la main, aucun e-mail ni mot de passe dans un message, du français.
