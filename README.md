# enafor tools — version iPhone

Calendrier des rotations ENAFOR (9 rythmes, 4 langues), en version web à ajouter
à l'écran d'accueil de l'iPhone. Développé par Zaki SAIDI — ENAFOR/DHEI.
Ce n'est pas une application officielle de l'entreprise ENAFOR.

Adresse : https://zaki-saidi.github.io/enafor-tools-web/

Installation : ouvrir l'adresse dans Safari, toucher Partager, puis « Sur l'écran d'accueil ».
L'application fonctionne ensuite sans réseau ; les données restent sur le téléphone.

## Contenu

- `index.html` : l'application, identique à la version Android (dépôt privé
  `enafor-tools-android`) ; les fonctions propres à Android (rappels, widget) restent masquées.
- `guides/` : guide d'utilisation de la version iPhone (sans rappels, installation par Safari).
- `sw.js` : fonctionnement hors ligne. Augmenter le numéro `CACHE` à chaque mise à jour.

## Mettre à jour

Copier `www/index.html` et les polices depuis le dépôt Android, régénérer les guides iPhone,
augmenter `CACHE` dans `sw.js`, puis envoyer sur `main` : le site se met à jour tout seul.
