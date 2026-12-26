# Plan avant publication progressive B1

## Périmètre

Conserver les pages étudiantes existantes et le design DE Exam Center. Première vague proposée : Schreiben et Sprechen Goethe/ÖSD B1 M01–M10, puis Hören M01 uniquement. Aucun B2, aucun changement aux fonctions Campus, Arena ou ADLER. Les évaluations IA restent des estimations pédagogiques.

Les 40 modules de production ont trois tâches et des consignes FR/EN/AR. Les consignes de forum et les choix de présentation ont été complétés dans les brouillons locaux. Les modèles de référence sont le [format Goethe B1](https://bfu.goethe.de/b1_mod/schreiben.php), [Sprechen](https://bfu.goethe.de/b1_mod/sprechen.php) et [ÖSD ZB1](https://osd.at/portfolio-item/osd-zertifikat-b1-zb1/). Une validation éditoriale finale par le responsable reste nécessaire.

Les quatre MP3 M01 ont été lus sur le Mac. Les contrôles automatisés enregistrés indiquent −18,35 à −18,78 LUFS, crêtes de −1,34 à −2,45 dBTP, fidélité minimale des passages justificatifs de 1,00. Leur lecture par le système a réussi. L'écoute humaine et la qualité perçue ne sont pas attestées par ces mesures.

## Protection du catalogue historique

Lecture seule de `public.de_exams_v51` : 102 lignes avec contenu publié, réparties en Lesen 1/2/3 (28/18/20), Sprachbausteine 1/2 (17/19). La table ne porte pas de champ de certification permettant de confirmer à elle seule le sous-ensemble historique de 101 indiqué par le propriétaire. Ne modifier aucune ligne de cette table. Empreinte globale des publications au contrôle : `df85097b3571a65920863a3acdc13244`.

Conserver toutes les publications V8 existantes et leurs droits. Recalculer l'empreinte historique avant et après chaque étape. Vérifier également les révisions V8 par modèle, certification, niveau et compétence.

## Conditions avant exécution

- Free et Campus nécessitent deux sessions distinctes. Safari affiche actuellement PRO · B2 et permet d'ouvrir le catalogue ; Chrome affiche la connexion. Vérifier ensuite catalogue, accès autorisé aux sujets, refus des sujets protégés, niveau B2 vers B1 et absence de corrigés en simulation. Ne pas modifier les rôles.
- La RPC d'édition installée et l'importateur actuel exigent des textes et des réponses à choix multiples même pour Schreiben/Sprechen. Préparer et tester une correction ciblée des réponses libres côté serveur et importateur, conservant les contraintes des QCM et les permissions. Ne pas fabriquer de choix fictifs. Cette correction est un prérequis à l'import par le flux normal ; elle n'est pas encore installée.
- Les deux migrations proposées ne sont pas présentes dans la base. La première adapte la garde de numérotation par compétence ; la seconde ajoute les liaisons et le mécanisme d'autorisation Hören. Vérifier leurs préconditions et leur retour arrière en environnement isolé avant toute exécution autorisée. La seconde ne crée aucun fichier audio dans Supabase.
- L'application et la synchronisation doivent être disponibles dans l'environnement cible. La synchronisation distante a été laissée désactivée. Configurer l'URL HTTPS et un secret de signature dédié côté serveur et producteur, sans exposer les clés. Ne pas activer le lanceur distant avant contrôle de ses cibles et droits.

## Ordre après autorisation

1. Confirmer le périmètre et l'empreinte historique. Préparer les révisions corrigées en brouillon, modèles uniques par certification/compétence/numéro, sans toucher aux lignes historiques ni au correctif d'accès étudiant.
2. Appliquer `202612260000_exam_catalog_skill_number.sql`, puis vérifier la garde et ses droits. Appliquer `202612260001_exam_hearing_auto_availability.sql` après validation des prérequis. Vérifier RLS, droits des RPC, triggers et refus d'un script différent ou incomplet.
3. Déployer uniquement l'application Examens validée et la correction ciblée d'import, sans intégrer les autres chantiers. Importer les 40 modules de production en brouillon ; contrôler puis publier par compétence dans l'administration. Conserver les règles Free/PRO/Campus existantes. Aucun B2 publié.
4. Pour Hören M01, rapprocher les quatre références Cloudinary authentifiées et leurs empreintes avec les scripts des deux certifications. Synchroniser uniquement les métadonnées validées. Autoriser explicitement les deux révisions complètes ; les prochains sujets deviennent disponibles après contrôle de tous leurs audios et autorisation de leur version exacte. Conserver M02–M10 en brouillon tant qu'une piste manque.
5. Vérifier depuis les comptes Free, PRO et Campus les parcours et la lecture audio ; contrôler le catalogue DE Exam Center, les corrections réservées à l'entraînement et les données historiques. Comparer à nouveau l'empreinte des 102 lignes publiées. Arrêter la publication si un contrôle échoue.

## Retour arrière

Arrêter la synchronisation, retirer uniquement les nouvelles publications concernées en conservant leurs révisions et tentatives, puis revenir à la version applicative précédente. Examiner les scripts `.rollback.sql` et leurs préconditions avant toute exécution distinctement autorisée. Conserver les métadonnées et reçus nécessaires à la réconciliation. Ne modifier ni les publications historiques, ni les comptes, ni les abonnements, ni les récompenses.

## Statut

Plan uniquement. Aucune migration, importation ou publication distante n'a été exécutée. L'écoute subjective et les sessions Free/Campus restent à confirmer.
