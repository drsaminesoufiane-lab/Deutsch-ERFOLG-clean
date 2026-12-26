# Intégration Examens B1 / B2 / Hören

Branche codex/exam-integration-final, origin/main 827a40c. Les branches B1, Exam Center B2 et Hören ont été réunies localement. Les composants de navigation Campus de main sont préservés. Une fusion virtuelle avec la branche pédagogique ne présente pas de conflit Git. Cette branche et sa migration restent séparées.

## Contenus

`node --experimental-strip-types scripts/exams/prepare-integration.mjs` produit l’inventaire. Ajouter `--output /chemin/privé/neuf` pour exporter les brouillons structurés hors du dépôt. Le script ne contacte pas Supabase. Il rejette les clés contradictoires et les sources incomplètes. Contrôler les identifiants existants avant tout import dans l’éditeur. Aucun import ni publication n’a été effectué. 30 contenus Lesen B2 exigent une relecture des preuves et 29 contenus Hören B2 nécessitent des scripts avec locuteurs.

La lecture seule du principal a trouvé 20 dernières révisions publiées, aucune Hören publiée. La comparaison des candidats structurés donne 19 modèles déjà présents et 132 candidats nouveaux. Ces nombres ne garantissent pas la validation pédagogique.

## SQL à approuver

Sur le Supabase principal, après vérification des prérequis V8 et sauvegarde restaurable, exécuter dans cet ordre :
1. 202612260000_exam_catalog_skill_number.sql
2. 202612260001_exam_hearing_auto_availability.sql

Si le chantier collaborateur est installé ensuite, réexaminer le garde de publication avant activation. Ne pas exécuter automatiquement les fichiers .rollback.sql. Revenir au code précédent et arrêter la synchronisation avant les retours arrière, dans l’ordre inverse. Les nouvelles métadonnées sont conservées. Le retour du contrôle de numérotation refuse les conflits entre compétences.

## Activation ultérieure

Le nouveau catalogue est désactivé par défaut. Configurer le secret HMAC côté serveur et sur le producteur, l’URL HTTPS de synchronisation et Cloudinary authentifié. Après validation, activer NEXT_PUBLIC_DE_HEARING_AUTO=1 dans un déploiement autorisé. Vérifier les droits Free, PRO et Campus, les liens des anciens audios et les accès en simulation. Les nouveaux fichiers sont soumis à écoute humaine. Un propriétaire autorise le brouillon exact avant sa publication automatique. Les scripts identiques au même niveau réutilisent les pistes validées. Aucun fichier audio dans Supabase. La liste Hören se rafraîchit toutes les cinq minutes lorsqu’elle est visible et au retour sur l’onglet. Le cache par session dure 60 secondes.

## Sauvegarde

Une sauvegarde PostgreSQL 17 chiffrée est dans /Users/phenix/.codex/secure-backups/exam-integration-final, sur le volume FileVault. La clé locale est protégée par permissions et FileVault. Le décodage intégral a réussi. La restauration locale a échoué faute de pg_cron. Une restauration complète sur une instance isolée compatible Supabase reste nécessaire avant autorisation.

## Vérifications

TypeScript et build Next.js avec configuration factice locale réussis. 33 tests Node réussis. Les migrations et retours arrière ont été testés sur PostgreSQL 17 synthétique. Ces vérifications ne remplacent pas des tests authentifiés Free, PRO et Campus. Aucun changement distant, aucune migration et aucun déploiement effectués.
