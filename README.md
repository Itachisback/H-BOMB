# H-BOMB — Bot Discord (FR)

Un bot pour embeds simples, tickets (salons privés), logs, niveaux, counting, confessions anonymes, et jeu « film flouté ». Ce guide t'explique tout pas à pas jusqu'au déploiement !

**Sommaire**
- **Prérequis**
- **Discord Developer Portal**
- **Configuration du projet**
- **Fonctionnalités (vue d\'ensemble)**
- **Lancer en local**
- **Déployer & héberger**
- **Ops & bonnes pratiques**

---

## Prérequis (Windows)
- Installe **Node.js LTS** (>= 20) depuis nodejs.org, puis vérifie que ça marche:
  - `node -v`
  - `npm -v`
- Installe **Git for Windows** (facultatif mais franchement pratique):
  - `git --version`
- Si t'as des erreurs avec des modules natifs (sharp/sqlite), installe **Visual Studio Build Tools** (Desktop C++). C'est chiant mais parfois nécessaire.
- Utilise **PowerShell** ou **Windows Terminal** pour taper tes commandes.

## Discord Developer Portal
1. Va sur le Developer Portal → « New Application ». Donne un nom à ton app.
2. Onglet **Bot** → « Add Bot ». Génère le **Bot Token** (garde-le secret, ne le partage JAMAIS).
3. **Privileged Intents**: active au besoin:
   - `GUILD_MEMBERS` (obligatoire pour les joins/leaves)
   - `MESSAGE_CONTENT` (optionnel; utile pour lire les messages)
4. **Installation** → ajoute les scopes `bot` et `applications.commands`. Choisis les permissions minimales (ex: Envoyer messages, Gérer canaux pour tickets). Copie le **Install Link**.
5. Invite le bot sur ton serveur avec ce lien.
6. Note quelque part ton **Application ID** et ta **Public Key** (tu en auras peut-être besoin).

## Configuration du projet
- Variables d'environnement: copie `infra/env.example` en `.env` et complète:
  - `DISCORD_TOKEN` — token du bot (secret)
  - `DISCORD_APP_ID` — Application ID
  - `GUILD_ID` — ID du serveur (pour enregistrer les commandes rapidement)
  - `DATABASE_PATH` — chemin SQLite (ex: `./data/hbomb.sqlite`)
  - `MESSAGE_CONTENT_INTENT` — `true` ou `false`
  - `LOG_RETENTION_DAYS` — rétention pour les logs (par défaut 60)
  - `SENTRY_DSN` — optionnel

- Installe les dépendances:
```powershell
npm install
```

- Enregistre les commandes (guild pour tester vite, global pour la prod):
```powershell
npm run register
```

## Fonctionnalités (vue d'ensemble)
- **Embeds**: `/embed` ouvre un formulaire simple (titre, description, image URL). Le bot poste un bel embed dans le salon.
- **Tickets (salons privés)**:
  - Configure d'abord: `/ticket setup` (choisis la catégorie + le rôle staff)
  - Ouvrir un ticket: `/ticket open` → crée un salon privé visible que par toi et le staff
  - Fermer: `/ticket close` (lance ça dans le salon du ticket)
  - Réouvrir: `/ticket reopen` (au cas où)
- **Logs (opt-in)**:
  - Configure par catégorie: `/log set` (messages/membres/moderation/channels)
  - Désactive si besoin: `/log disable`
  - Rassuré: le bot ne log jamais les DMs. Si `MESSAGE_CONTENT` est off, il log juste qu'un message a été édité/supprimé, pas le contenu.
- **Niveaux**:
  - Les membres gagnent de l'XP en chattant (avec un cooldown de 60s pour éviter le spam)
  - Leaderboard: `/level top`
  - (Système de rôles de récompense à venir)
- **Counting**:
  - Définis le salon de counting: `/count set`
  - Règles: chaque message doit être +1 du précédent, et pas deux fois de suite par la même personne. Le bot réagit ✅ si c'est bon, ❌ et reset à 0 si quelqu'un se plante
- **Confessions**:
  - Les membres soumettent: `/confess` (formulaire)
  - Staff modère: `/confessmod setup` (configure la file de modération + canal de publication), puis `/confessmod approve|reject` pour valider/rejeter
  - Anonymat garanti: on stocke un hash salé de l'userId, impossible de retrouver l'auteur sans la clé
- **Jeu « film flouté »**:
  - Lance une partie: `/movie start` (donne l'URL d'une image + la réponse)
  - Indice visuel: `/movie deblur` (réduit le flou progressivement)
  - Devine: `/movie guess` (propose ton titre)
  - ⚠️ Utilise que des images libres de droits (domaine public/CC0) ou que tu as toi-même, sinon t'auras des soucis de copyright

## Lancer en local
1. Crée ton fichier `.env` (copie `infra/env.example`) et remplis-le avec tes tokens. Vérifie aussi que le bot est bien invité sur ton serveur.
2. Lance le bot en mode dev:
```powershell
npm run dev
```
3. Teste avec `/ping` pour voir s'il répond, puis essaie les autres commandes !

**Si ça marche pas**
- Token invalide → re-génère le token (Bot → Reset Token dans le Dev Portal) et mets à jour `.env`
- Intents manquants → active `GUILD_MEMBERS`/`MESSAGE_CONTENT` dans le Dev Portal
- Permissions insuffisantes → vérifie que le rôle du bot a les bonnes permissions
- Commandes invisibles → lance `npm run register`. Les commandes guild apparaissent tout de suite, les global prennent jusqu'à 1h

## Déployer & héberger
### Option A — Railway (le plus simple)
1. Crée un projet sur Railway et connecte ton repo GitHub.
2. Ajoute tes **Variables d'environnement**: `DISCORD_TOKEN`, `DISCORD_APP_ID`, `GUILD_ID`, `DATABASE_PATH`, etc.
3. Configure les commandes:
   - Build: `npm run build`
   - Start: `npm run start`
4. C'est tout ! Vérifie les logs dans le dashboard pour checker que tout roule.

### Option B — Render (aussi simple)
1. Crée un **Background Worker** depuis ton repo.
2. Ajoute les mêmes variables d'environnement que Railway.
3. Build: `npm run build` — Start: `npm run start`

### Option C — VPS (plus technique mais plus de contrôle)
1. Loue un VPS (type OVH, DigitalOcean...) et installe Node.js LTS + Git.
2. Clone ton repo et configure `.env`.
3. Lance le bot avec un gestionnaire de processus comme **PM2** (ou systemd sur Linux) pour qu'il reste en ligne 24/7.
4. Pense à sécuriser ta machine (firewall, mises à jour auto) et à sauvegarder la base SQLite régulièrement.

## Ops & bonnes pratiques
- **Permissions minimales**: donne au bot uniquement ce dont il a vraiment besoin, pas admin par défaut.
- **Privacy**: le bot ne log jamais les DMs. Active `MESSAGE_CONTENT` seulement si t'en as vraiment besoin.
- **Rate-limit**: évite de spam Discord avec trop de requêtes, sinon ton bot se fait rate-limit. Les cooldowns sont là pour ça.
- **Sauvegardes**: sauvegarde `data/hbomb.sqlite` tous les jours, au cas où.
- **Images licites**: pour le jeu film flouté, utilise que des images libres de droits (CC0/domaine public) ou que tu possèdes, sinon t'auras des problèmes.

---

## Aide rapide
- Réenregistrer les commandes: `npm run register`
- Relancer en prod: `npm run build && npm run start`
- Logs d'erreur: regarde la sortie du terminal (ou branche Sentry avec `SENTRY_DSN` si tu veux tracker les erreurs).
