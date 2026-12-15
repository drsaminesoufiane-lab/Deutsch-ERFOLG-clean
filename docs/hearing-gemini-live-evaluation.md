# Évaluation de Gemini 4 Live comme source audio Hören

Essais limités réalisés le 6 décembre 2026. Les essais sont restés sur les modèles gratuits indiqués par le propriétaire du projet. Aucun réglage de facturation n'a été modifié et le moteur principal Hören n'a pas été changé. Les fichiers générés sont temporaires dans `/private/tmp`.

## Synthèse

Gemini 4 Live a généré les quatre contenus. Deux sessions simultanées ont réussi. Les transcriptions de sortie correspondent exactement aux scripts normalisés pour les quatre cas. Pour B2, la transcription n'était pas présente à `turnComplete`; une répétition avec deux secondes de marge l'a reçue, exacte.

Le débit Live ne suit pas le débit pédagogique demandé de façon fiable : les échantillons vérifiables sont de 150 à 192 mots/minute, malgré les consignes de 115 mots/minute en B1. Live permet de sélectionner une voix et une langue, mais ne fournit pas ici une voix indépendante par personnage. Le TTS permet de régler une voix par intervenant et a accepté un dialogue à trois voix distinctes.

**Décision : ne pas remplacer ni promouvoir Gemini TTS comme moteur principal par Live.** Garder TTS configurable et la génération Hören actuelle. Les essais montrent une bonne latence de premier audio et une bonne fidélité sur plusieurs transcriptions, mais le débit, l'absence de transcription B2 et la gestion vocale des personnages ne répondent pas encore aux besoins d'une épreuve publiée. Le débit B1 du TTS a lui aussi été trop rapide; une consigne de style seule ne suffit pas à garantir la vitesse pédagogique.

## Essais Gemini 4 Live

Les temps sont mesurés du début de connexion à la fin de réponse; le premier audio est indiqué séparément. L'audio Live est PCM mono 24 kHz. Le débit est calculé à partir du nombre de mots de la transcription de sortie et de la durée du PCM.

| Script | Durée audio | Temps total | Premier audio | Débit | Transcription exacte | Tokens retournés |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Monologue B1 | 28,16 s | 29,63 s | 1,31 s | 192 mots/min | Oui | 985 |
| Monologue B2 | 46,59 s | 47,66 s | 0,99 s | 152 mots/min estimés depuis le script | Oui, répétition avec marge de 2 s | 1 493 |
| Dialogue, 2 personnes | 27,04 s | 28,31 s | 1,15 s | 164 mots/min | Oui | 973 |
| Discussion, 3 personnes | 27,28 s | 28,66 s | 1,40 s | 150 mots/min | Oui | 962 |

Deux sessions (monologue B1 et monologue B2) ont été ouvertes simultanément. Toutes deux ont terminé; leurs premiers audios sont arrivés en environ 1,0–1,3 s. Cet essai ne démontre qu'une concurrence de deux sessions, pas une capacité supérieure ni une garantie de service simultané.

Un petit témoin supplémentaire, d'environ 15,3 secondes de PCM, a répondu avec la même transcription que son texte. La répétition de B2 avec une marge de deux secondes a rendu une transcription exacte après 45,80 secondes d'audio, en 48,93 secondes au total (1 414 tokens). Le total Live des essais documentés est de 6 351 tokens, selon les compteurs renvoyés par l'API.

La voix `Kore` et `de-DE` étaient configurées. Les résultats de transcription montrent une bonne intelligibilité automatisée pour trois cas. Cela ne remplace pas une écoute humaine : l'intonation et l'articulation n'ont pas fait l'objet d'une évaluation auditive indépendante. Le débit demandé par instruction n'est pas une commande de vitesse déterministe.

## Comparaison Gemini TTS

Le test a utilisé `gemini-3.8-flash-lite-tts`, voix `Kore` pour les monologues, et des voix par réplique pour les dialogues. Les durées sont mesurées sur le WAV PCM reçu avant conversion; les fichiers de comparaison ont été exportés en MP3 mono 64 kbit/s. Le débit est le nombre de mots du script fourni divisé par la durée finale, pauses comprises. La TTS reçoit le script exact; aucune ASR indépendante n'a été appliquée à ces fichiers.

| Script | Durée audio | Débit effectif | Génération | Usage renvoyé |
| --- | ---: | ---: | ---: | ---: |
| Monologue B1 | 29,21 s | 185 mots/min | 8,77 s | 845 tokens |
| Monologue B2 | 52,36 s | 135 mots/min | 10,95 s | 1 474 tokens |
| Dialogue, 2 personnes | 30,08 s | 148 mots/min | 7,69 s | 860 tokens |
| Discussion, 3 personnes | 25,76 s | 158 mots/min | 8,41 s | 739 tokens |
| Discussion, 3 voix distinctes | 24,50 s | 167 mots/min | 7,93 s | 708 tokens |

Le test additionnel à trois voix distinctes (`Kore`, `Puck`, `Charon`) a réussi. Le TTS permet donc une sélection de voix par rôle au-delà de deux intervenants dans ce court échantillon. Le total TTS mesuré est de 4 626 tokens; deux tentatives supplémentaires n'ont pas fourni de compteurs exploitables. Aucun coût n'est affiché dans ces réponses. Le modèle Lite et les limites gratuites déclarées ont été utilisés; aucune activation de facturation n'a été faite.

Le B2 TTS est proche de la cible annoncée de 130 mots/minute. Les B1 et les dialogues dépassent les cibles de style de l'adaptateur. Les scripts B1 étaient denses, mais les résultats confirment qu'un simple champ `style` ne verrouille pas le débit. Pour l'examen, il faudra calibrer le contenu et les pauses, puis vérifier l'audio avant publication; ne pas supposer que la consigne de génération garantit le débit.

## Corrections d'implémentation repérées pendant l'essai

- Les requêtes TTS à une seule voix doivent utiliser la forme de configuration monovoix documentée; les requêtes multi-voix utilisent `speech_config.speakers`. L'adaptateur Hören a été ajusté en conséquence.
- L'entrée principale du paquet `lamejs` déclenchait `ReferenceError: MPEGMode is not defined` dans Node. Le transcodeur utilise désormais la distribution autonome du paquet dans un contexte VM isolé. Encodage synthétique local validé : sortie MP3 mono à 64 kbit/s.
- Ces corrections ne changent ni le modèle principal ni la configuration de facturation.

## Quotas et portée

Les valeurs du tableau de bord indiquées par le propriétaire sont : Gemini 4 Live, 65 000 TPM; Gemini 3.8 Flash-Lite TTS, 3 RPM, 10 000 TPM et 10 RPD. Les TTS comparatifs ont été espacés de 25 secondes. La documentation Google précise que les limites de débit s'appliquent au projet et que la capacité réelle peut varier; le tableau public de Gemini 4 Live affiche 65 000 TPM et « Not set » pour RPM/RPD, ce qui ne garantit pas une concurrence illimitée. [Limites Gemini](https://ai.google.dev/gemini-api/docs/rate-limits)

Google décrit Live comme adapté à l'audio conversationnel interactif, alors que TTS est explicitement destiné à la récitation d'un transcript exact avec commandes de style et prise en charge de plusieurs locuteurs. [Guide TTS](https://ai.google.dev/gemini-api/docs/speech-generation), [Capacités Live](https://ai.google.dev/gemini-api/docs/live-api/capabilities)

## Limites restantes

1. Live B2 a nécessité une seconde requête pour recevoir une transcription complète après la fin audio; le client doit tolérer un court délai de transcription avant de conclure à son absence.
2. L'articulation n'a pas été validée par une écoute humaine indépendante. Les transcriptions Live sont une vérification automatisée associée au modèle, pas une expertise phonétique externe.
3. Le débit B1 n'est pas assez régulier, pour Live comme pour le TTS, avec les seules consignes actuelles.
4. La concurrence réelle n'a été mesurée qu'à deux sessions Live. Aucun engagement ne peut être déduit pour 10 à 1 000 utilisateurs.
5. Il faudra produire d'autres scripts de démonstration avec un débit B1 calibré avant toute décision de changement de moteur.

## Fichiers audio temporaires

- `/private/tmp/live_b1_30s.wav` et `/private/tmp/live_b2_45s.wav`
- `/private/tmp/live_duo.wav` et `/private/tmp/live_trio.wav`
- `/private/tmp/live_b1_30s-tts.mp3` et `/private/tmp/live_b2_45s-tts.mp3`
- `/private/tmp/live_duo-tts.mp3` et `/private/tmp/live_trio-tts.mp3`
- `/private/tmp/live_trio-3voices-tts.mp3`

Les fichiers ne sont pas dans Supabase et ne sont pas destinés à être commités.
