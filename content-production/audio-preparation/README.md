# Préparation Hören Goethe et ÖSD B1

Le manifeste décrit 40 enregistrements uniques et 80 références Goethe/ÖSD. Il ne contient aucun audio. Les commandes de vérification du manifeste restent hors ligne.

- `python3 content-production/audio-preparation/prepare_manifest.py --check` vérifie sa reproductibilité.
- `PYTHONDONTWRITEBYTECODE=1 python3 content-production/audio-preparation/test_preparation.py` vérifie références et formats.
- `python3 content-production/audio-preparation/prepare_mp3.py --fingerprint SHA256 --source FICHIER_OU_DOSSIER --output NOUVEAU.mp3` prépare un MP3 de contrôle à partir d'une piste existante. Pour les tours séparés, fournir `turn-001.wav`, `turn-002.wav`, etc. FFmpeg et FFprobe sont nécessaires. La sortie existante n'est jamais écrasée.

Les voix sont des propositions à écouter et valider. La documentation Gemini décrit deux voix au maximum par appel conjoint. Pour trois intervenants, le manifeste prévoit la synthèse séparée des tours puis leur assemblage. Les 136 appels estimés correspondent à ce découpage uniquement. Aucun appel n'est lancé.

Avant toute génération, vérifier dans DE Voice Studio les fichiers Cloudinary déjà validés. Les empreintes locales du manifeste ne sont pas garanties identiques aux empreintes de l'application. Aucun rapprochement automatique ni adaptateur d'import n'est inclus. Après écoute, utiliser les fonctions existantes de DE Voice Studio. Prévoir des ressources Cloudinary `video` et `authenticated`. Aucun fichier audio ne doit être stocké dans Supabase.

Références
- https://ai.google.dev/gemini-api/docs/speech-generation
- https://cloudinary.com/documentation/upload_parameters

## Production et validation

Une piste de contrôle M01 Teil 2 est générée localement. Son bilan non secret figure dans `validation-sample.json`. Les fichiers audio et reçus locaux sont ignorés par Git dans `local-audio/`. L’écoute humaine reste nécessaire avant la génération du lot. Aucun audio n’est publié automatiquement.

- `python3 content-production/audio-preparation/produce_queue.py` affiche le plan sans accès réseau.
- Écouter le MP3 de contrôle puis enregistrer la décision avec `python3 content-production/audio-preparation/cloudinary_review.py approve --fingerprint EMPREINTE --note "Commentaire de l’écoute"`. Cette commande est réservée à une validation humaine réelle.
- `python3 content-production/audio-preparation/cloudinary_review.py upload --fingerprint EMPREINTE --env-file CHEMIN_ENV` envoie uniquement un MP3 validé, en mode authentifié. Le contrôle du forfait et de l’empreinte distante précède l’enregistrement de la référence dans `cloudinary-references.json`.
- `python3 content-production/audio-preparation/produce_queue.py --run --env-file CHEMIN_ENV --lame CHEMIN_LAME --max-calls 2 --wait` prépare les pistes restantes après validation de l’extrait. Le chemin LAME désigne le fichier existant `lamejs/lame.all.js`. Les limites locales par défaut sont de 8 requêtes/jour et 2/minute, avec réserve pour les autres usages. Les quotas réels du projet restent partagés.
- La file reprend les tours déjà enregistrés, bloque les tentatives incertaines et ne réessaie pas automatiquement après une erreur. Les pistes à trois voix nécessitent des appels par tour. Les fichiers générés sont contrôlés automatiquement avant envoi. Les références sont locales et peuvent être rapprochées manuellement dans DE Voice Studio.

Tests hors ligne avec `PYTHONDONTWRITEBYTECODE=1 python3 content-production/audio-preparation/test_production.py`. Aucun service payant ni stockage Supabase n’est utilisé.

## Production validée et reprise

La validation technique du premier extrait est consignée dans `production-authorization.json`.
Les MP3 sont normalisés vers −18 LUFS, avec contrôle de crête après décodage. Les mesures
utilisent une pondération K et une porte de mesure de 400 ms. Les crêtes sont estimées
par suréchantillonnage local. La validation automatique compare la transcription et tous
les passages justificatifs. Les nombres et les abréviations allemands sont normalisés
avant comparaison. Les fichiers non conformes restent locaux pour examen.

`run_production.py --run --daily 8 --env-file CHEMIN_ENV --lame CHEMIN_LAME` reprend
un lot, contrôle les pistes, envoie les fichiers validés en accès authentifié et met
à jour `cloudinary-references.json`. Il conserve les prises intermédiaires des dialogues.
Les limites locales sont de 8 requêtes TTS par jour et 2 par minute, avec remise à zéro
du compteur journalier à minuit heure du Pacifique. Le quota partagé réel peut varier.
Les réponses ambiguës ne sont pas relancées automatiquement. Un refus HTTP 429 peut
être repris après le changement de journée, au plus deux fois. La transcription utilise
un modèle texte gratuit et peut être différée en cas d'erreur. Les pauses et nombres
d'écoutes des exercices restent décrits dans les sujets sources, sans modification de
l'application ou de Supabase.

## Production et contrôles des pistes

Le script `run_production.py` reprend les prises présentes, contrôle la fidélité
des passages justificatifs par transcription et envoie les seuls MP3 conformes
en accès Cloudinary authentifié. La validation de chaque piste est automatique.
Une écoute humaine reste recommandée avant utilisation pédagogique.
Les rapports non secrets figurent dans `audio-quality.json` et les références
dans `cloudinary-references.json`. Les MP3, WAV et reçus locaux sont exclus de Git.

`playback-plans.json` décrit les écoutes par Teil et les temps de préparation
des sujets sources. Au Teil 1, chaque annonce est générée séparément pour
permettre deux lectures de chaque texte. Les repères de la première piste ont
été contrôlés par transcription séparée dans `verified-cues.json`. Les autres
repères sont calculés à partir des prises PCM et du facteur de traitement.
Le plan reste une métadonnée de production, sans modification de l'application.

Les 10 pistes de Teil 1 prévoient cinq requêtes chacune, sauf la première piste
déjà générée. Avec les pistes à trois voix assemblées par tour, le budget total
est de 172 requêtes pour les 40 pistes avant éventuels échecs. La limite locale
est de 8 par jour et 2 par minute. Les appels de transcription utilisent un modèle
distinct du TTS. Les erreurs ambiguës ne sont pas relancées automatiquement.
