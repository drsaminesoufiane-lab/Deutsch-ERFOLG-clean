# Examens V8 — état de livraison

Date : 15 décembre 2026. Branche de livraison basée sur le dernier `origin/main` disponible.

## Ce qui entre dans cette livraison

- Parcours d'entraînement V8 pour les compétences partagées et Sprachbausteine telc.
- Hören : scripts, player, bibliothèque Cloudinary, import manuel de métadonnées, contrôle de format et garde de publication sans audio validé.
- Schreiben/Sprechen : tâches ouvertes, réponse étudiant et retour d'évaluation pédagogique ; les estimations IA ne sont pas des notes officielles.
- DE Voice Studio et DE AI Monitor.
- Bibliothèque privée de paquets JSON pour l'administration, avec permission collaborateur `exam_drafts` en lecture/téléchargement uniquement.
- Navigation TELC B1 « compétences ou simulateur » ; le simulateur mélange uniquement les groupes telc déjà disponibles et s'identifie comme entraînement, pas comme Modelltest officiel.
- Le code ADLER de production garde sa voix actuelle ; seule la suppression des réactions dans les simulations officielles est intégrée.

## Contenu présent dans l'interface

Le Supabase de production conserve ses 20 révisions publiées Lesen B1 et une révision brouillon préexistante. Aucun des nouveaux paquets locaux n'a été inséré au catalogue : aucun contenu incomplet ou Hören sans audio n'est donc rendu visible aux étudiants.

La bibliothèque administrative contient 25 paquets JSON :

- Goethe B1 : Modelltests 01–10 et un paquet Hören Teil 1 supplémentaire.
- ÖSD B1 : Modelltests 01–10.
- Goethe B2 : Modelltest 01 en brouillon.
- ÖSD B2, telc B1 et telc B2 : paquets partiels en brouillon.

Leurs statuts restent explicites dans l'interface. Les scripts Hören restent « audio pending ». Il n'y a pas d'audio à publier. Les sujets B2 restent en fichiers brouillon.

## Contrôles effectués

- `tsc --noEmit` : réussi.
- Tests Node ciblés : 15 réussis.
- `next build` complet : réussi, 140 pages générées.
- Démarrage local et smoke tests : routes d'administration, TELC B1 et simulateur répondent ; l'API de brouillons renvoie 401 sans authentification.
- JSON : 25 paquets valides ; aucun fichier audio ni fichier d'environnement n'est inclus dans Git.
- Supabase principal : migrations additives appliquées puis vérifiées en lecture seule. Les tables de bibliothèque/évaluations sont vides et le catalogue étudiant reste inchangé.
- Sauvegarde : dump PostgreSQL 17 chiffré sur volume FileVault, permissions 0600, archive listée et vérifiée avant migration.

## Limites qui demeurent

- Aucun audio Hören n'a été généré ou validé : l'activation d'un sujet Hören nécessitera un MP3 Cloudinary approuvé pour chaque partie.
- Les paquets B1/B2 partiels restent brouillons ; seuls les paquets complets peuvent être importés pour travail, et la publication est une action distincte.
- Les évaluations Schreiben/Sprechen fournissent un retour pédagogique indicatif ; elles ne remplacent pas une note officielle et le score global n'agrège pas encore les productions libres.
- Pas de simulation multi-utilisateur de production ni de test de charge de l'application V8 dans cette livraison.
- La lecture authentifiée du portail par le compte collaborateur n'a pas été testée en navigateur ; son accès en base est limité à `exam_drafts`.

## Compatibilité et données

Les changements n'écrivent pas dans les profils étudiants, abonnements, XP, DE coins, récompenses ou données DE Arena. Aucun audio n'est stocké dans Supabase. Les migrations et les procédures de retour arrière sont décrites dans `docs/examens-v8-migrations.md`.
