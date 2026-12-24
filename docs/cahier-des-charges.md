# Cahier des charges de l’app de dépenses fixes

24 décembre 2026

## Objectif

L’app dit chaque mois combien il faut avoir sur son compte au début du mois pour couvrir ses dépenses fixes, seul ou à deux. Elle montre aussi ce qu’il reste pour vivre. Elle répartit aussi les dépenses du couple sans créer de dettes ni de remboursements.

La version 1 est destinée à deux personnes, sur iPhone et Android. Les écrans sont dessinés dans [les maquettes](https://claude.ai/artifact/URyYgQTQbvDxMi4aaPgaEH).

**Dans la version 1**

- Dépenses, épargne, versements et entrées d’argent récurrents : semaine, mois, 3 mois, 6 mois, an
- Calendrier du mois avec les totaux par compte
- Création de compte et lien avec son partenaire par un code
- Dépenses privées ou partagées, avec une répartition en pourcentage
- Équilibre du couple sur 12 mois et versements conseillés
- Lissage des grosses dépenses
- Réglages des rappels, prêts pour les notifications push
- Solde de chaque compte saisi à la main, avec une prévision jour par jour
- Catégories avec une icône et une couleur au choix
- Bilan par catégorie, avec l’évolution sur un an
- Présentation au premier lancement et départ guidé, que l’on peut passer

**Hors version 1** : connexion bancaire, envoi réel des notifications push, publication sur les stores, foyers de plus de deux personnes, dépenses du quotidien.

## Règles de calcul

Chaque dépense a un compte débité (le tien, celui du partenaire ou le commun) et un choix « Pour qui ». Le compte débité sert à prévoir l’argent nécessaire ; « Pour qui » sert à calculer l’équilibre.

- **Pour moi** (par défaut) : aucune répartition. Payée depuis son compte perso, la dépense est privée et ne compte pas dans l’équilibre.
- **À deux** : le curseur de répartition apparaît.
- **Pour l’autre** : 100 % pour le partenaire. Cas rare, compté dans l’équilibre.

Tant qu’on n’est lié à personne, « Pour qui » et le compte commun n’apparaissent pas.

### Dates

- Chaque échéance se calcule depuis la première date, jamais depuis l’échéance précédente. Une dépense du 31 tombe donc le 28 février, puis le 31 mars.
- Un trimestre vaut 3 mois.
- Quand on modifie un montant, l’app demande s’il s’agit d’une correction ou d’un changement à partir d’une date. Une correction remplace le montant. Un changement crée une nouvelle version (change\_amount) et garde l’ancienne, ce qui permet de montrer l’évolution.

### Prévision par compte

L’app répond à une question pour chaque compte, le commun compris : y aura-t-il assez, et quand cela risque-t-il de manquer ?

- **Solde jour par jour** : on part du solde saisi, puis on ajoute les entrées et on retire les sorties à leur date. Le même jour, les sorties passent avant les entrées, par prudence.
- **À avoir en début de mois** : la somme qui évite de passer sous zéro un seul jour du mois. C’est le chiffre principal de l’accueil. Il ne couvre que les dépenses fixes, pas les courses ou les sorties du quotidien.
- **Il manque** : ce chiffre moins le solde saisi, si le résultat est positif. Sinon, l’app affiche « Assez » et ce qui restera à la fin du mois.
- **Reste à vivre** : entrées du mois moins sorties du mois, épargne et versement au compte commun compris dans les sorties.
- **Entrées** : salaires et autres revenus. Les versements des deux partenaires sont des entrées du compte commun.

| Exemple des maquettes, janvier | Ton compte | Compte commun |
| --- | --- | --- |
| Solde de départ | 1 150 € | 300 € |
| Entrées | 2 300 €, le 27 | 1 300 €, le 1er (650 € chacun) |
| Sorties | 1 400 € | 1 300 € |
| À avoir le 1er janvier | 1 368 € | 0 € |
| Solde le plus bas | −218 €, le 25 | 300 €, le 15 |
| Affichage | Il manque 218 € | Assez, il restera 300 € |
| Reste à vivre | 900 € |  |

Le total du mois ne suffit pas : ici les entrées dépassent les sorties, mais le salaire arrive après l’assurance.

### Lissage

- Montant lissé = total des échéances des 12 prochains mois ÷ 12.
- « À mettre de côté » ne compte que les dépenses qui reviennent moins d’une fois par mois.
- « Déjà à avoir de côté » = montant × part du cycle déjà écoulée. Pour une assurance de 480 € payée tous les ans, 6 mois après le dernier paiement : 240 €.

### Équilibre

L’équilibre porte sur les 12 prochains mois, car un seul mois peut paraître déséquilibré à cause d’une facture annuelle.

1. Additionner toutes les dépenses partagées, sans les entrées ni les versements au compte commun, qui compteraient deux fois.
2. Calculer la part de chacun : l’objectif du foyer (50/50 par défaut), sauf si la dépense a sa propre répartition.
3. Retirer de cette part ce que chacun paie déjà depuis son compte perso.
4. Diviser le reste par 12 : c’est le versement mensuel conseillé au compte commun.

Exemple des maquettes, avec un objectif de 50/50 :

| Sur 12 mois | Toi | Sam |
| --- | --- | --- |
| Part visée | 8 652 € | 8 652 € |
| Déjà payé depuis son compte | 696 € | 1 008 € |
| Reste à verser au commun | 7 956 € | 7 644 € |
| Versement mensuel conseillé | 663 € | 637 € |

Si le reste est négatif, le versement conseillé est 0 €. L’app propose alors de changer le compte débité d’une dépense.

### Bilan par catégorie

- Le bilan compte la part de la personne, pas le montant total. Les versements au compte commun et les entrées n’y figurent pas.
- Coût par an d’une catégorie : montants en cours, ramenés à l’année.
- Évolution : coût par an d’aujourd’hui comparé à celui d’il y a 12 mois. Le graphique montre le coût lissé par mois sur cette période.
- Avec moins d’un an d’historique, la comparaison part du premier mois connu, et l’app le précise. Le tout premier mois, elle n’affiche pas d’évolution.

## Écrans

Les treize écrans existent en maquette. Il n’y a pas de page de réglages générale : chaque réglage se trouve là où il sert.

| Écran | Ce qu’on y voit | Ce qu’on y fait |
| --- | --- | --- |
| Présentation | Trois pages au premier lancement : combien il faut, partager à deux, grosses dépenses | Avancer ou passer |
| Départ guidé | Après la création du compte, par e-mail ou avec Google : dépenses classiques, montants et dates, solde et salaire | Cocher, remplir, inviter son partenaire, ou passer à tout moment |
| Accueil | Somme à avoir en début de mois, manque éventuel, reste à vivre, état du compte commun, équilibre, prochaines dépenses | Saisir son solde, ouvrir ses rappels et son profil |
| Calendrier | Sorties et entrées du mois pour le compte choisi, icône et couleur de la catégorie, liste | Passer de son compte au commun, changer de mois, filtrer sur un jour |
| Ajouter ou modifier | Dépense ou entrée, nom, catégorie, montant, fréquence, date, rappel, pour qui, compte | Créer, modifier, arrêter |
| Catégories | Liste des catégories, icônes et couleurs | Créer, renommer, changer l’icône ou la couleur |
| À deux, pas encore liés | Explication, création d’un code, saisie d’un code reçu | Inviter ou rejoindre son partenaire |
| À deux, liés | Total partagé, part de chacun, versements conseillés, qui paie quoi | Appliquer les versements conseillés |
| Année | 12 mois en réel ou en lissé, entrées, sommes à mettre de côté, sa part par catégorie | Passer du réel au lissé, ouvrir le bilan |
| Bilan par catégorie | Coût par an, évolution sur un an, graphique, détail des dépenses | Toucher une catégorie pour la voir seule |
| Rappels | Réglages des rappels | Activer, choisir le délai |
| Connexion | E-mail et mot de passe, ou Google | Créer un compte, se connecter, réinitialiser son mot de passe |
| Profil | Prénom, foyer, objectif de répartition | Modifier son prénom, régler l’objectif, se déconnecter, quitter le foyer, supprimer son compte |

Le calendrier ne montre que son compte et le commun. Ce que le partenaire paie depuis son compte pour les deux n’apparaît que dans « À deux ».

Dans le départ guidé, une dépense cochée sans montant n’est pas créée : l’accueil propose de la compléter plus tard. Rien n’est coché d’avance. Les dépenses ajoutées sont « Pour moi » et modifiables ensuite.

**Style** : pastel, bleu ciel et pêche. Les couleurs passent par un thème, jamais écrites en dur dans les écrans. Police : Plus Jakarta Sans. Cartes très arrondies.

| Rôle | Couleur |
| --- | --- |
| Fond | `#F5FAFD` |
| Cartes | `#FFFFFF` |
| Texte, texte secondaire | `#22303C`, `#566471` |
| Carte principale, soi | `#CBE5F5` |
| Partenaire, sommes à mettre de côté, notifications | `#FFDCC8` |
| Mois lourds dans le graphique | `#F2AC82` |
| Compte commun | `#D6ECD9` |
| Boutons et choix actifs | `#2B587C` |
| Entrées, manque d’argent | `#1C6137`, `#A3344A` |

**Icônes** : librairie [Phosphor](https://www.npmjs.com/package/phosphor-react-native), sous licence MIT. Chaque catégorie enregistre le nom d’une icône et d’une couleur.

## Technique

L’app est écrite en TypeScript avec Expo (React Native) et Expo Router. Supabase fournit les comptes utilisateurs et la base de données.

### Connexion

- Deux moyens en version 1 : e-mail avec mot de passe, et Google.
- Google demande un identifiant OAuth créé dans Google Cloud, puis enregistré dans Supabase.
- Google passe par le navigateur (`signInWithOAuth`). À essayer dès l’étape 1 ; si le retour vers l’app bloque dans Expo Go, l’e-mail sert en attendant l’app installée.
- Pendant les essais, la confirmation par e-mail est désactivée : sans serveur d’envoi, Supabase n’écrit qu’aux membres de son organisation. « Mot de passe oublié » a la même limite. Le prénom vient de Google quand il est fourni. Il reste modifiable dans le profil.
- La suppression du compte passe par une Edge Function, car l’app n’a pas le droit de supprimer un utilisateur elle-même.
- Avant une publication sur l’App Store, ajouter Sign in with Apple : une app qui propose Google doit offrir une option équivalente respectueuse de la vie privée.

### Données

La structure complète est dans le fichier `schema.sql`, à placer dans les migrations Supabase.

| Table | Contenu |
| --- | --- |
| `profiles` | Prénom, fuseau horaire, départ guidé fait ou non, réglages généraux des rappels |
| `households` | Le foyer |
| `household_members` | Deux membres au maximum, objectif de répartition de chacun |
| `household_invites` | Codes d’invitation à usage unique |
| `accounts` | Comptes perso et commun, solde saisi |
| `movements` | Dépenses, épargne, versements et entrées, avec fréquence, compte, catégorie, répartition et version précédente |
| movement\_reminders | Rappel d’une dépense, réglé par chaque personne |
| notification\_log | Messages déjà envoyés, pour éviter les doublons |
| push\_tokens | Téléphones à notifier, vide en version 1 |
| categories | Nom, icône et couleur ; 12 catégories créées à l’inscription |

Les montants sont stockés en centimes, en nombres entiers, pour éviter les erreurs d’arrondi.

### Confidentialité

Les règles sont appliquées par la base, pas seulement par l’app :

- Une dépense privée ou un salaire n’est visible que par la personne concernée.
- Le solde d’un compte perso n’est jamais visible par le partenaire.
- Une dépense partagée et tout ce qui touche au compte commun sont modifiables par les deux.
- Quand quelqu’un quitte le foyer, les dépenses payées depuis son compte redeviennent privées et ses versements s’arrêtent. Le compte commun reste à l’autre personne.

### Calculs

Les échéances, la prévision, le lissage et l’équilibre sont calculés dans un module TypeScript séparé des écrans et couvert par des tests. L’app et le serveur d’envoi utilisent ce même module, donc les mêmes montants. L’exemple chiffré des règles de calcul sert de premier test.

### Rappels

En version 1, chacun règle ses rappels dans l’app, mais aucune notification ne part encore. Les réglages enregistrés s’appliqueront quand l’envoi par le serveur sera activé. Il n’y a pas de rappel par e-mail.

| Rappel | Par défaut | Réglage |
| --- | --- | --- |
| Résumé du mois suivant | Activé, le 25 à 9 h | Jour, heure, activer ou non |
| Dépense qui revient tous les 6 mois ou plus | Activé, 7 jours avant | 1 à 7 jours, activer ou non |
| Autre dépense | Désactivé | À activer dans la dépense, 1 à 7 jours avant |
| Dépense partagée ajoutée par le partenaire | Activé | Activer ou non |

- Le réglage d’une dépense passe avant le réglage général.
- Par défaut, le rappel va à la personne dont le compte est débité, et aux deux pour le compte commun. L’autre peut l’activer pour elle-même sur une dépense partagée.
- Une dépense ajoutée trop tard pour son délai déclenche le rappel au prochain envoi, sauf si la date est passée.
- Le résumé donne la somme à avoir et ce qui manque : « Le 1er janvier, il te faut 1 368 € sur ton compte. Il manque 218 €. »
- Un changement de montant garde les rappels déjà réglés et ne compte pas comme une dépense ajoutée.

**À préparer dans l’app dès la version 1**

- L’écran des rappels et le réglage dans chaque dépense, enregistrés dans Supabase.
- Un message « Notifications bientôt actives » tant que l’envoi est coupé.
- L’enregistrement du téléphone (`register_push_token`), derrière un interrupteur `EXPO_PUBLIC_PUSH_ENABLED`, coupé par défaut. L’app ne demande l’autorisation d’envoyer des notifications que lorsqu’il est activé.
- La déconnexion retire le téléphone de la liste.

**Envoi, à activer plus tard**

1. [Une tâche planifiée Supabase](https://supabase.com/docs/guides/functions/schedule-functions) appelle une Edge Function toutes les heures.
2. La fonction cherche les rappels à envoyer selon l’heure locale de chacun, puis calcule les montants avec les données du moment.
3. Elle note l’envoi dans le journal, puis envoie la notification avec le service push d’Expo. En cas d’échec, elle retire la note pour réessayer. Elle supprime les téléphones où l’app est désinstallée.

Pour l’activer, il faut le compte développeur Apple payant, une version installée hors d’Expo Go, la tâche planifiée et l’interrupteur.

## Étapes

Chaque étape donne quelque chose à essayer sur les deux téléphones.

1. **Base** : projet Expo, présentation, connexion Supabase, création de compte par e-mail et avec Google. Réussi quand vous êtes tous les deux connectés dans Expo Go.
2. **Calculs** : module des échéances, de la prévision jour par jour, du lissage et de l’équilibre. Réussi quand les tests passent, y compris le 31 du mois et les années bissextiles.
3. **Seul** : départ guidé, ajouter une dépense ou une entrée, catégories, accueil, calendrier. Réussi quand ton vrai mois de janvier est juste.
4. **À deux** : invitation, compte commun, dépenses partagées, équilibre. Réussi quand chacun voit les dépenses partagées et aucune dépense privée de l’autre.
5. **Prévoir** : écran Année, bilan par catégorie, sommes à mettre de côté, réglages des rappels. Réussi quand les totaux de l’année sont justes et que chacun retrouve ses réglages après reconnexion.
6. **Installer** : app installée sans ordinateur allumé. Sur vos deux iPhone, un Mac permet une installation gratuite par câble ; pour partager l’app par lien, il faut le [compte développeur Apple à 99 $ par an](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid).
7. **Notifications** (après la version 1) : compte Apple, fonction d’envoi, tâche planifiée. Réussi quand chacun reçoit ses rappels au jour choisi, une seule fois, avec le bon montant.

## Plus tard

- Envoi des notifications push par Supabase, première évolution prévue (étape 7)
- Solde lu à la banque (PSD2), avec un fournisseur à choisir et des conditions à vérifier
- Suggestion du compte à débiter pour chaque nouvelle dépense
- Publication sur l’App Store et Google Play
- Abonnement, avec une formule duo moins chère que deux abonnements seuls. Première idée de prix : 2,99 € par mois seul, 4,49 € en duo. Une seule personne paie et tout le foyer en profite.

## Après la version 1 : les paysages

L’accueil montrera un paysage qui prend la forme du mois. On sent si le mois sera chargé avant même de lire le chiffre. Rien de tout cela n’est à construire dans la version 1.

![Aperçu : mois chargé, mois tranquille et cartes](apres-v1/apercu.jpg)

**Accueil**

- **Relief** : sorties du mois ÷ montant lissé. Autour de 1 ou en dessous, des collines douces. À partir de 1,2, une grande montagne au sommet large et enneigé, clin d’œil au Kilimandjaro. Dans l’exemple, janvier donne 1,38 et février 0,91.
- **Soleil** : il part de l’horizon et monte jour après jour, jusqu’à la date du salaire.
- **« Pole pole »** (« doucement » en swahili) : petit message les mois chargés, dès que le relief atteint 1,2. Jamais de ton moqueur ni culpabilisant.
- **Arrivée sur l’écran** : la montagne se forme en douceur, une seule fois par ouverture.

**Style**

- Grain fin, dégradés doux, lumière chaude d’un côté et ombre bleue de l’autre, formes simples. L’inspiration vient des illustrations de Whimsical ; les dessins sont originaux.
- Uniquement les couleurs du thème : bleu ciel, pêche, vert clair. Pas de mauve.
- Le même style revient sur quelques cartes : mois chargé, argent à mettre de côté, compte commun. Pas sur toutes, pour garder l’app calme.

**Lisibilité**

- Le chiffre du mois reste ce qu’on voit en premier.
- Le texte se place sur le ciel ou sur une carte unie, jamais sur le relief ou le soleil. Contraste d’au moins 4,5:1.
- Le dessin ne porte jamais seul une information : le montant et le manque restent écrits.
- Si l’iPhone est réglé sur « Réduire les animations », le paysage est fixe.

**Technique** : [React Native Skia](https://docs.expo.dev/versions/latest/sdk/skia), qui fonctionne dans Expo Go. Vérifier la fluidité et la batterie sur un vrai iPhone. Prévoir une image fixe en secours.

## Questions ouvertes

- [ ] Quel nom pour l’app : Sawa (« d’accord », « égal ») ou Pamoja (« ensemble »), en swahili ? Pamoja apparaît déjà dans le nom d’au moins deux apps de finance. La disponibilité et les marques restent à vérifier pour les deux.
- [ ] Le résumé du 25 à 9 h convient-il, ou faut-il le recevoir plus tôt ?
