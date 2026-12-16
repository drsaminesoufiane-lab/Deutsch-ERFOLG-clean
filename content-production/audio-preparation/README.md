# Préparation Hören Goethe et ÖSD B1

Le manifeste décrit 40 enregistrements uniques et 80 références Goethe/ÖSD. Il ne contient aucun audio. Il ne contacte aucun service et ne lit aucune clé.

- `python3 content-production/audio-preparation/prepare_manifest.py --check` vérifie sa reproductibilité.
- `PYTHONDONTWRITEBYTECODE=1 python3 content-production/audio-preparation/test_preparation.py` vérifie références et formats.
- `python3 content-production/audio-preparation/prepare_mp3.py --fingerprint SHA256 --source FICHIER_OU_DOSSIER --output NOUVEAU.mp3` prépare un MP3 de contrôle à partir d'une piste existante. Pour les tours séparés, fournir `turn-001.wav`, `turn-002.wav`, etc. FFmpeg et FFprobe sont nécessaires. La sortie existante n'est jamais écrasée.

Les voix sont des propositions à écouter et valider. La documentation Gemini décrit deux voix au maximum par appel conjoint. Pour trois intervenants, le manifeste prévoit la synthèse séparée des tours puis leur assemblage. Les 136 appels estimés correspondent à ce découpage uniquement. Aucun appel n'est lancé.

Avant toute génération, vérifier dans DE Voice Studio les fichiers Cloudinary déjà validés. Les empreintes locales du manifeste ne sont pas garanties identiques aux empreintes de l'application. Aucun rapprochement automatique ni adaptateur d'import n'est inclus. Après écoute, utiliser les fonctions existantes de DE Voice Studio. Prévoir des ressources Cloudinary `video` et `authenticated`. Aucun fichier audio ne doit être stocké dans Supabase.

Références
- https://ai.google.dev/gemini-api/docs/speech-generation
- https://cloudinary.com/documentation/upload_parameters
