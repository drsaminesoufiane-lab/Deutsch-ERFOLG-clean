# Intégration Examens — bilan du 26 décembre 2026

## Décision

GO pour conserver la branche et poursuivre les corrections. NO-GO pour une publication globale ou une migration en production. Aucun déploiement ni SQL distant n'a été exécuté.

## Accès étudiant

La branche intègre main et son correctif f3a8112. La migration proposée préserve aussi la correction SQL de `max(points)` vers `max(score)` dans le catalogue, avec contrôle du contrat avant modification. Le retour arrière conserve cette correction.

La matrice SQL précédemment exécutée couvre Free, PRO et Campus, notamment B2 vers B1. Le parcours navigateur authentifié PRO avait été vérifié sur Safari. Un nouveau parcours navigateur distinct Free et Campus reste à vérifier avec des sessions de ces rôles. Une simulation SQL ne remplace pas ces parcours.

## Relecture B2

`node scripts/exams/review-b2.mjs` produit une liste par certification, numéro et compétence. Les 30 Lesen et 30 Hören sont examinés structurellement. Le périmètre demandé de 59 correspond aux 30 Lesen et 29 Hören restant à valider. Les champs de traduction ne suffisent pas à valider leur sens.

Des justifications restent génériques, 50 segments Hören ont moins de 25 mots, et 10 discussions Goethe comportent quatre rôles. L'export ne fusionne plus artificiellement deux intervenants. Ces discussions restent bloquées jusqu'à adaptation du pipeline audio. Les groupes Goethe Hören doivent être présentés en quatre parties de 10, 6, 6 et 8 questions. Les sources de référence sont le [modèle Goethe](https://bfu.goethe.de/b2_mod_2MX6/hoeren.php), le [modèle ÖSD](https://osd.at/portfolio-item/osd-zertifikat-b2-zb2/) et le [guide telc](https://www.telc.net/sprachpruefungen/zertifikatspruefung/deutsch/telc-deutsch-b2/). La relecture linguistique, des distracteurs et des traductions reste nécessaire avant publication.

## Sauvegarde et SQL

La restauration locale isolée avec PostgreSQL Supabase 17 et pg_cron a réussi avec propriétaires et ACL. Le contrôle des données de l'archive a comparé 147 tables, sans table non vérifiée. Les journaux locaux sont dans /private/tmp/exam-full-restore.log et /private/tmp/exam-verify-full.log. Aucun nouvel accès en écriture au principal.

Les migrations proposées et leurs retours arrière restent à autoriser. Sur PostgreSQL 17 synthétique, la migration Hören, la correction du catalogue, les contrôles de publication et le retour arrière ont été testés. La première migration proposée adapte la numérotation par compétence. Les deux fichiers sont 202612260000_exam_catalog_skill_number.sql puis 202612260001_exam_hearing_auto_availability.sql. Vérifier les prérequis et sauvegarder avant exécution autorisée.

## Hören et publication progressive

Le manifeste comporte 40 pistes B1. Les références locales et le dernier journal indiquent 6 pistes distantes sur 40, 34 restantes. Le producteur macOS est arrêté avec un code 1, deux pistes réservées à la réécoute. Ce constat repose sur le dernier journal et les références locales, sans nouvelle génération.

Le mécanisme proposé n'autorise que les scripts liés à un audio contrôlé et approuvé. Une intention explicite de publication par un propriétaire est requise. Les références Cloudinary sont conservées hors des fichiers audio Supabase. L'activation dépend de la migration, de la configuration HMAC et du drapeau NEXT_PUBLIC_DE_HEARING_AUTO. Rien n'a été activé. Les sujets incomplets restent en brouillon.

## Contrôles

35 tests Node réussis. Vérifier les résultats TypeScript et build dans le bilan de livraison. Aucun accès aux données personnelles n'est nécessaire pour les contrôles synthétiques.
