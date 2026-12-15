# Examens V8 — migrations appliquées en production

État au 15 décembre 2026. Projet modifié : Supabase principal de Deutsch Erfolg. DE Arena indépendant n'a pas été touché.

## Ordre appliqué

Les migrations suivantes ont été exécutées après sauvegarde vérifiée de la base :

1. `202612030003_examens_v8_admin_results.sql` — RPC de résultats, vérifiée sans exécution anon.
2. `202612060001_examens_v8_hearing_script.sql` — RPC d'accès aux scripts, catalogue par compétence, transcription et contrôle technique du chronomètre.
3. `202612060003_examens_v8_open_productions.sql` — stockage des évaluations Schreiben/Sprechen et RPC associées.
4. `202612060004_examens_v8_hearing_library.sql` — références et métadonnées audio Cloudinary, quotas et garde de publication Hören.
5. `202612150002_exam_v8_hearing_rls.sql` — RLS activé sur les cinq tables Hören, sans accès direct anon/authenticated.
6. `202612060005_examens_v8_hearing_import_batch.sql` — import manuel de métadonnées MP3 et liste des audios manquants.
7. `202612150001_exam_drafts_permission.sql` — permission séparée de lecture/téléchargement des brouillons pour l'unique administrateur non-propriétaire.

Aucune migration n'a été exécutée sur le Supabase DE Arena. Aucun audio n'a été stocké dans Supabase. Aucun sujet V8 local n'a été importé au catalogue étudiant.

## Vérifications réelles

- Archive `pg_dump` chiffrée par FileVault, mode fichier `0600`, index d'archive vérifié avant les migrations.
- Les 20 révisions publiées avant la migration sont toujours les seules publiées : Lesen B1. Une révision préexistante reste brouillon.
- Les 7 tentatives et les profils (25 étudiants, 3 administrateurs) restent présents.
- Les tables d'évaluations et de bibliothèque audio sont vides : 0 réponse, 0 fichier audio, 0 lien, 0 génération, 0 compteur de diffusion.
- Les cinq tables Hören ont RLS activé ; anon et authenticated n'ont aucun SELECT direct.
- La recherche d'audio étudiant est exécutable par authenticated ; la production Gemini et l'import MP3 ne le sont pas. La liste audio manquant reste une RPC admin.
- Les contenus publiés ne comportent aucun Hören. Le trigger bloque la publication d'une révision Hören sans audio approuvé.
- La permission `exam_drafts` ne donne pas la permission `courses` ; les changements de catalogue, la publication, les résultats et la gestion des étudiants restent réservés aux droits existants.

La vérification complète reste disponible dans `202612060005_examens_v8_hearing_verify.sql`.

## Retour arrière

Les scripts `*.rollback.sql` associés permettent d'annuler les ajouts de fonctions et tables V8 sans supprimer les tables historiques `de_exam_v8.revisions` ou `de_exam_v8.attempts`. Pour retirer seulement l'accès collaborateur, exécuter `202612150001_exam_drafts_permission.rollback.sql`. Pour désactiver uniquement le durcissement RLS, le script correspondant conserve les privilèges déjà révoqués.

Ne supprimer aucun fichier Cloudinary lors d'un retour arrière SQL. Aucun fichier audio n'a été importé par cette mise en production.
