# Étapes de construction

Une étape par conversation. Chaque étape se termine par des tests qui passent, un essai sur iPhone et un commit.

## Étape 1 : Base

À faire :

- Vérifier Node (22.13 ou plus), Git et la connexion Expo (`npx expo whoami`).
- Créer l'app dans `mobile/` avec Expo SDK 58 (`npx create-expo-app@latest mobile --template default@sdk-58`), puis retirer l'exemple fourni. Si le modèle crée un dépôt Git dans `mobile/`, le supprimer.
- Copier le `.env` de la racine dans `mobile/.env`.
- Installer le thème, la police et les icônes, puis créer les composants communs : carte, bouton, champ, choix segmenté, pastille de catégorie.
- Relier Supabase avec la CLI (`npx supabase@latest login`, `init`, `link`), puis appliquer la migration après accord. Vérifier la syntaxe de la version installée avec `--help`. Générer ensuite les types TypeScript.
- Écrans : présentation (01), connexion et création de compte (02), profil simple avec déconnexion (13), et les cinq onglets vides.
- Connexion par e-mail, puis Google avec `signInWithOAuth` et le navigateur intégré. Donner les adresses de redirection à ajouter dans Supabase.

Réussi quand :

- [ ] La présentation s'affiche une seule fois et peut être passée.
- [ ] Les deux iPhone créent un compte par e-mail et restent connectés après fermeture.
- [ ] Un profil, un compte perso et 12 catégories existent pour chaque personne.
- [ ] Google fonctionne, ou le blocage dans Expo Go est expliqué et noté.

## Étape 2 : Calculs

À faire : les fonctions de `mobile/src/calculs/`, avec les tests, sans aucun écran.

Réussi quand :

- [ ] Tous les résultats de `docs/exemple-calculs.json` sont retrouvés.
- [ ] Sont testés aussi : le 29, 30 et 31 du mois, les années bissextiles, les semaines, la date de fin, `valid_from`, un compte vide, une répartition propre à une dépense, un versement conseillé négatif et les arrondis de parts (la somme reste égale au total).

## Étape 3 : Seul

À faire : départ guidé (03), accueil (04), calendrier (05), ajout, modification et arrêt (06), catégories (07). La modification d'un montant demande : correction, ou changement à partir d'une échéance ?

Réussi quand :

- [ ] Le départ guidé peut être passé à chaque page et ne revient pas.
- [ ] Le vrai mois du propriétaire donne la bonne somme à avoir et le bon reste à vivre.
- [ ] Sans foyer, « Pour qui » et le compte commun n'apparaissent pas.

## Étape 4 : À deux

À faire : invitation (08), équilibre (09), « Pour qui » (06), compte commun dans l'accueil et le calendrier, objectif et départ du foyer (13).

Réussi quand :

- [ ] Un code relie les deux comptes, et ne marche qu'une fois.
- [ ] Une dépense partagée apparaît chez l'autre, qui peut la modifier.
- [ ] Une dépense privée, un salaire et le solde perso n'apparaissent jamais chez l'autre, même en interrogeant la base directement.
- [ ] Quitter le foyer demande confirmation et suit le cahier des charges.

## Étape 5 : Prévoir

À faire : année (10), bilan (11), rappels (12) avec la mention « Notifications bientôt actives », enregistrement du téléphone coupé par `EXPO_PUBLIC_PUSH_ENABLED=false`, suppression du compte par une Edge Function.

Réussi quand :

- [ ] Les totaux de l'année et du bilan correspondent aux exemples.
- [ ] Les réglages des rappels sont retrouvés après reconnexion.
- [ ] Aucune autorisation de notification n'est demandée.
- [ ] Supprimer son compte n'efface pas le compte commun de l'autre personne.

## Étape 6 : Installer

Demande le compte développeur Apple. À faire : icône, nom et identifiant de l'app, version installable avec EAS, envoi sur TestFlight.

Réussi quand :

- [ ] L'app s'ouvre sur les deux iPhone, Mac éteint.
- [ ] La connexion Google fonctionne dans l'app installée.

## Étape 7 : Notifications

Après la version 1. À faire : fonction d'envoi, tâche planifiée toutes les heures, clé stockée dans Supabase Vault, activation de l'interrupteur. Suivre la partie « Rappels » du cahier des charges.

Réussi quand :

- [ ] Chacun reçoit ses rappels au jour choisi, une seule fois, avec le bon montant.
- [ ] Relancer la fonction n'envoie rien en double.

## Étape 8 : Paysages

Après la version 1. À faire : suivre la partie « Après la version 1 : les paysages » du cahier des charges et les images de `docs/apres-v1/`. Commencer par l'accueil seul, puis les cartes une fois l'accueil validé.

Réussi quand :

- [ ] Janvier de l'exemple montre la montagne et « Pole pole », février des collines.
- [ ] Le chiffre du mois se lit en premier, avec un contraste d'au moins 4,5:1, sur petit et grand iPhone.
- [ ] L'écran reste fluide, et fixe si « Réduire les animations » est activé.
