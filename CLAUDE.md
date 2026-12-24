# App de dépenses fixes

App mobile (iPhone d'abord, Android ensuite) qui dit combien avoir sur son compte en début de mois pour payer ses dépenses fixes, seul ou à deux. Le propriétaire connaît bien React et parle français : réponds en français.

## Où trouver quoi

- `docs/cahier-des-charges.md` : règles de calcul, écrans, confidentialité. Fait foi sur le comportement.
- `docs/etapes.md` : étapes de construction et critères de réussite.
- `docs/exemple-calculs.json` : données et résultats attendus, à reprendre dans les tests.
- `docs/design/ecrans/*.png` : image de chaque écran et de ses états. Fait foi sur l'apparence.
- `docs/design/maquettes/*.dc.html` : source des maquettes (tailles, espacements, textes). À lire comme référence, pas à copier : c'est du HTML, pas du React Native. `docs/design/theme.ts` prime pour les couleurs.
- `docs/design/theme.ts` : thème à copier dans l'app.
- `docs/apres-v1/` : idée des paysages pour après la version 1 (images et script Python qui les dessine). **Ne rien en construire avant l'étape 8**, même si cela semble facile.
- `supabase/migrations/` : structure de la base. La première migration a été testée sur Postgres 16.

En cas de contradiction entre ces documents, demande avant de choisir.

## Technique

- L'app Expo est dans `mobile/`. TypeScript strict, Expo Router, supabase-js.
- **Expo SDK 58**, car Expo Go sur l'App Store n'ouvre que la dernière version. Vérifie la documentation de cette version avant d'utiliser une API : https://docs.expo.dev/llms.txt
- Installe les paquets de l'app avec `npx expo install`, jamais une version au hasard.
- Jusqu'à l'étape 6, n'ajoute aucune librairie native absente d'Expo Go.
- Icônes : `phosphor-react-native`. Le nom enregistré dans `categories.icon` est celui de Phosphor (`piggy-bank`).
- Police : Plus Jakarta Sans.
- Les calculs (échéances, prévision, lissage, équilibre, bilan) sont des fonctions pures dans `mobile/src/calculs/`, sans React ni Supabase, avec des tests.

## Règles à ne pas enfreindre

- Une seule étape à la fois. À la fin, lance les tests et la vérification TypeScript, puis explique comment tester sur iPhone.
- Montants en centimes, en nombres entiers. Format à l'affichage : `1 368 €`.
- Les dates d'échéance sont des dates sans heure (`2027-01-31`). Ne les convertis jamais en UTC.
- Chaque échéance se calcule depuis `first_date`. Avec `valid_from`, ignore les échéances antérieures sans changer le point de départ.
- Un montant qui change à partir d'une date passe par `change_amount` ; une correction modifie la ligne.
- Ne désactive jamais Row Level Security et ne contourne pas un refus de la base. Toute nouvelle table a ses règles et ses `grant` explicites.
- N'utilise jamais la clé secrète Supabase dans l'app. Ne committe jamais `.env`.
- Toute modification de la base est une nouvelle migration. Ne modifie pas une migration déjà appliquée.
- Avant toute commande qui modifie la base en ligne, montre-la et attends l'accord.
- Aucune couleur en dur dans les écrans : tout passe par le thème.
- Garde la carte principale de l'accueil dans un composant séparé : elle sera remplacée par le paysage après la version 1.
- Textes en français, tutoiement, phrases courtes. Boutons d'au moins 44 points, avec un nom lisible par VoiceOver.
- « Sam » et les montants des maquettes sont des exemples : affiche le prénom et les données réels.
- Le nom de l'app n'est pas choisi. Lis-le à un seul endroit (`mobile/src/config.ts`), sans l'écrire dans les écrans.
- Prévois les états vides, le chargement et l'absence de réseau.
