# Mise en place pour développer et tester l’app

24 décembre 2026

À faire une seule fois, dans l’ordre. Tout est gratuit jusqu’à l’installation définitive sur vos iPhone, en dehors de ton abonnement Claude.

## Ce qu’il te faut

| Quoi | Pour quoi faire | Prix |
| --- | --- | --- |
| Un Mac et vos deux iPhone, sur le même Wi-Fi | Développer et tester |  |
| Compte Claude Pro | Claude Code, qui écrit l’app | Déjà payé |
| [Compte Expo](https://expo.dev/signup) | Ouvrir l’app en test sur les iPhone | Gratuit |
| [Compte Supabase](https://supabase.com/dashboard) | Comptes utilisateurs et base de données | Gratuit pour commencer |
| [Compte GitHub](https://github.com) | Sauvegarder le code | Gratuit |
| [Google Cloud](https://console.cloud.google.com) | Connexion avec Google | Gratuit pour cet usage |
| Compte développeur Apple | TestFlight et notifications, plus tard | 99 $ par an |

Le compte Apple n’est pas nécessaire pour les étapes 1 à 5.

## 1. Préparer le Mac

Ouvre l’app Terminal et vérifie ce qui est déjà installé :

```bash
node --version
git --version
claude --version
```

- [ ] **Node.js 22.13 ou plus récent.** Sinon, installe la version LTS depuis [nodejs.org](https://nodejs.org).
- [ ] **Git.** S’il manque, macOS propose de l’installer quand tu lances la commande.
- [ ] **Claude Code.** S’il manque, lance la commande ci-dessous, puis ouvre un nouveau Terminal.

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

Ensuite, décompresse le dossier `depenses-fixes.zip` où tu ranges tes projets et prépare la sauvegarde du code :

```bash
cd chemin/vers/depenses-fixes
git init
git add .
git commit -m "Documents de départ"
```

- [ ] Le dossier est décompressé et le premier commit est fait.
- [ ] Facultatif : crée un dépôt **privé** sur GitHub et envoies-y le code. Claude Code peut t’aider.

## 2. Préparer Supabase

- [ ] Crée un projet dans [Supabase](https://supabase.com/dashboard). Choisis une région en Europe et garde le mot de passe de la base dans ton gestionnaire de mots de passe.
- [ ] Dans **Authentication > Sign In / Providers**, désactive **Confirm email** pendant les essais. Sinon, ta compagne ne pourra pas créer son compte : sans serveur d’envoi, [Supabase n’écrit qu’aux membres de ton organisation](https://supabase.com/docs/guides/auth/auth-smtp).
- [ ] Copie `.env.example` sous le nom `.env` avec les commandes ci-dessous (ces fichiers sont invisibles dans le Finder). Remplis les deux valeurs : l’adresse du projet et la clé **publishable**, visibles avec le bouton **Connect** du projet.

```bash
cp .env.example .env
open -e .env
```

Ne copie jamais la clé secrète (**secret**) dans l’app ou dans une conversation. Ne colle pas non plus le fichier SQL toi-même dans Supabase : Claude Code l’installera avec les bonnes commandes.

Réactive **Confirm email** avant d’ouvrir l’app à d’autres personnes.

## 3. Préparer la connexion Google

Tu peux faire cette partie après le premier essai par e-mail.

- [ ] Dans [Google Cloud](https://console.cloud.google.com), crée un projet, puis configure l’écran de consentement OAuth en mode test. Ajoute vos deux adresses Gmail comme utilisateurs de test.
- [ ] Crée un identifiant OAuth de type **Application Web**.
- [ ] Dans les URI de redirection autorisés, ajoute l’adresse de rappel affichée par Supabase dans **Authentication > Sign In / Providers > Google**. Elle finit par `/auth/v1/callback`.
- [ ] Dans ce même écran Supabase, active Google et colle l’identifiant client et son code secret.

## 4. Préparer les deux iPhone

- [ ] Installe **Expo Go** depuis l’App Store sur les deux iPhone. L’app est gratuite.
- [ ] Sur le Mac, connecte-toi à Expo :

```bash
npx expo login
```

- [ ] Dans Expo Go, touche l’icône de compte en haut à droite et connecte-toi avec **ce même compte Expo**. Fais-le aussi sur l’iPhone de ta compagne : [sur iPhone, Expo Go et le Mac doivent utiliser le même compte](https://docs.expo.dev/troubleshooting/expo-go-sign-in-required.md).

Ce compte Expo sert seulement aux essais. Dans l’app elle-même, chacun crée son propre compte.

## 5. Lancer Claude Code

Dans le dossier du projet, lance `claude`, connecte-toi avec ton compte Claude, puis envoie :

> Lis CLAUDE.md et docs/etapes.md. Vérifie que mon Mac est prêt, puis réalise uniquement l’étape 1.

Claude Code te demandera de te connecter à Supabase dans le navigateur. Avant de modifier la base en ligne, il doit te montrer ce qu’il va faire.

## 6. Tester sur les iPhone

```bash
cd mobile
npx expo start
```

1. Ouvre l’appareil photo de l’iPhone et scanne le QR code affiché dans le Terminal.
2. L’app s’ouvre dans Expo Go. Fais pareil sur le deuxième iPhone.
3. Laisse le Terminal ouvert : l’app s’arrête si tu le fermes.

Quand l’étape est validée, demande à Claude Code de faire un commit. Ouvre ensuite une nouvelle conversation et envoie :

> Lis CLAUDE.md et docs/etapes.md, puis réalise uniquement l’étape 2.

## Si ça bloque

| Problème | Solution |
| --- | --- |
| « Project is incompatible with this version of Expo Go » | Expo Go n’accepte que la [dernière version d’Expo](https://docs.expo.dev/troubleshooting/expo-go-version-mismatch/), la 58 au 24 décembre 2026. Mets Expo Go à jour, puis demande à Claude Code de mettre le projet à niveau. |
| Expo Go demande de se connecter | Vérifie que le Mac (`npx expo whoami`) et l’iPhone utilisent le même compte Expo. |
| L’app ne se charge pas après le scan | Vérifie que le Mac et l’iPhone sont sur le même Wi-Fi, sans VPN. Sinon, essaie `npx expo start --tunnel`. |
| « Email address not authorized » | **Confirm email** est encore activé dans Supabase. |
| La connexion Google ne revient pas dans l’app | Continue avec l’e-mail. Ce point n’est pas confirmé dans Expo Go. |

Pour toute autre erreur, copie le message complet dans Claude Code.

## Plus tard

Pour utiliser l’app sans le Mac allumé, il faudra le [compte développeur Apple](https://developer.apple.com/programs/) à 99 $ par an. Il servira pour TestFlight à l’étape 6, puis pour les notifications à l’étape 7.
