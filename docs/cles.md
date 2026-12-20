# 🔑 Les clés

Comment se nomme chaque clé que les applis utilisent (Bank, Studio, Selecta, le site, l'outil des workshops), dans la
console du service qui la donne : Anthropic, Notion, Brevo, Pushover, GitHub, Google… Un seul modèle partout, pour
savoir d'un coup d'œil à quoi sert une clé, où elle vit, et ce qui s'arrête si on la supprime.
[← Retour au README](../README.md)

## Le modèle

```
appli-usage-lieu
```

| Morceau | Ce que c'est | Valeurs |
|:--|:--|:--|
| `appli` | l'appli qui s'en sert | `bank`, `studio`, `selecta`, `site`, `workshop`, `ds` ; `perso` pour une clé qui n'est à aucune appli |
| `usage` | ce qu'elle fait, en un ou deux mots | `recus`, `notion`, `newsletter`, `push`, `deploiement`, `essai`… |
| `lieu` | là où elle est rangée, donc là où la changer | `render`, `odroid`, `github`, `ovh`, `local` |

Exemples :

* `workshop-recus-render` : la clé Anthropic qui lit les reçus de l'outil des workshops, rangée dans Render ;
* `bank-push-render` : l'appli Pushover de Bank, rangée dans Render ;
* `site-newsletter-ovh` : la clé Brevo de la newsletter du site, rangée sur le serveur d'OVH ;
* `perso-essai-local` : une clé pour un essai depuis mon ordinateur.

## Les règles

* En minuscules, sans accent ni espace, les trois morceaux séparés par un tiret.
* Jamais de prénom, de date ni de mot comme « key » ou « api » : la console montre déjà qui l'a créée et quand.
* Une clé, un seul usage et un seul lieu : la même clé n'est jamais collée à deux endroits. Deux applis, ou une appli
  sur Render et sur l'ODROID, ont chacune la leur.
* Pour changer une clé, on en crée une nouvelle du même nom, on la met à sa place, on vérifie que l'appli marche, puis
  on supprime l'ancienne.
* Une clé qui ne sert plus se supprime le jour même ; une clé d'essai (`perso-essai-local`) se supprime après l'essai.
* Une clé ne s'écrit jamais dans un dépôt, un message ou un journal : elle ne vit que dans son lieu.
* Le `docs/configuration.md` de chaque appli dit le nom de chacune de ses clés et la variable où elle va.
* Une connexion Notion porte le nom de son appli, celui de son adresse : `bank`, `bio`, `studio`, `workshop`. Notion
  montre ce nom sur chaque page qu'elle lit, et elle ne vit que dans un seul lieu, Render (20 décembre 2026).
