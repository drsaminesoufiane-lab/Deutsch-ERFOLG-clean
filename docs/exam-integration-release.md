# Examens — publication progressive, 26 décembre 2026

## Décisions par compétence

Exécuter `node scripts/exams/publication-readiness.mjs` pour obtenir les numéros et les motifs par sujet. « Candidat » désigne une préparation technique locale, pas une autorisation de publication. Les droits étudiants et la validation éditoriale restent à confirmer avant toute publication.

| Niveau | Certification | Compétence | État |
| --- | --- | --- | --- |
| B1 | Goethe / ÖSD | Lesen | GO technique pour les 10 sujets de chaque catalogue, conserver les publications existantes |
| B1 | Goethe / ÖSD | Schreiben, Sprechen | GO technique pour les 10 sujets de chaque compétence et certification, avec évaluation pédagogique indicative |
| B1 | Goethe / ÖSD | Hören | GO technique pour M01 seulement, 8 pistes communes sur 40 vérifiées automatiquement |
| B1 | telc | Schreiben, Sprechen | Candidat M01 seulement, contrôle éditorial requis |
| B1 | telc | Lesen, Hören, Sprachbausteine | NO-GO de publication sur la base de cet inventaire, sources et validation à rapprocher |
| B2 | Goethe / ÖSD / telc | Toutes | NO-GO de publication, validation linguistique et formats à confirmer. Aucun audio B2 généré |

Les 1 500 justifications à choix de Lesen/Hören ont été reformulées avec réponse et passage source en DE, FR, EN et AR. Cela ne garantit pas l’absence d’ambiguïté. Les 50 annonces courtes Goethe ont reçu un contexte original traduit. Les dix discussions Goethe conservent quatre voix distinctes dans le plan de génération. Les regroupements des parties, les distracteurs et la qualité linguistique restent à relire avant approbation.

## Production audio

Le contrôle de niveau échouait après limitation des crêtes. La normalisation mesure maintenant le signal limité et ajuste le gain. Une piste non encodable est mise de côté sans arrêter toute la file. Deux WAV déjà présents ont été réencodés sans nouvelle requête TTS. Une piste est validée et envoyée sur Cloudinary avec empreinte contrôlée. L’autre reste en attente de contrôle des changements de voix. Total vérifié 8/40. Le producteur existant a été relancé, puis s’est arrêté au plafond quotidien local. La prochaine exécution reprend avec le registre des demandes. La validation automatique ne remplace pas une écoute humaine. La synchronisation distante du catalogue n’est pas exécutée automatiquement par le lanceur.

## Accès et publication

Safari affiche une session PRO et le catalogue étudiant. Aucune session Free ou Campus identifiée de façon fiable n’a été disponible pour ce contrôle. Les vérifications SQL antérieures ne prouvent pas ces parcours navigateur. Le correctif d’accès étudiant de main reste intégré.

La disponibilité automatique proposée exige les références Cloudinary authentifiées, les contrôles de qualité, les liens au script et l’autorisation explicite du propriétaire. Elle reste désactivée tant que la migration et la configuration ne sont pas autorisées. Aucun fichier audio n’est envoyé à Supabase. La publication par compétence est préparée sans publication distante.

## Limites

Aucune migration distante, aucun déploiement. Les migrations proposées n’ont pas changé depuis la validation précédente. Les sauvegardes et restaurations déjà validées ne sont pas répétées. Campus, Arena et ADLER restent inchangés.
