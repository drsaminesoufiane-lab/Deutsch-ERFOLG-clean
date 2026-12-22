# Brouillons pédagogiques telc B1

Travail local, sans import Supabase ni publication. Les fichiers de la bibliothèque d’administration sont des brouillons. Les références audio sont absentes pour telc.

## Inventaire

| Bibliothèque | Contenu |
| --- | --- |
| telc-b1-import-drafts.json | 22 variantes nommées de Lesen Teil 3, 220 situations provenant des sources transmises, dont 10 associées aux séries complètes et 12 isolées |
| telc-b1-other-teils-drafts.json | 4 parties isolées Alex und Cora |
| telc-b1-lesen-teil1-2-drafts.json | 10 séries de Lesen Teil 1 à 3, 200 tâches |
| telc-b1-sprachbausteine-drafts.json | 10 séries de Sprachbausteine, 200 lacunes |
| telc-b1-hoeren-drafts.json | 10 séries Hören, 200 questions et scripts, audios en attente |
| telc-b1-schreiben-sprechen-drafts.json | 9 nouveaux Schreiben et 9 nouveaux Sprechen, plus M01 déjà présent dans le paquet de référence ; trois parties par oral |

Les nouvelles séries s’appuient sur les textes originaux du projet, adaptés aux exercices telc. Les modèles M01 à M10 partagent leur numéro de catalogue. Les 22 variantes nommées de Lesen Teil 3 restent archivées comme sources. Dix sont associées aux séries M01–M10 selon la proposition explicite de reading_groups.py ; cette association éditoriale reste à valider. Les 12 autres restent des parties isolées. Les fichiers individuels ne sont pas chargés par la bibliothèque. Les exports individuels sous exports/ servent de références et ne sont pas chargés par la bibliothèque d’administration.

Les noms des sources sont conservés. Andreas 2 diffère de Karla notamment sur l’ouverture du restaurant le lundi. Comparer les contenus et les horaires avant de fusionner des variantes proches. Les réponses X des sources sans information explicite restent à valider. Pour Lesen Teil 2 Alex und Cora, la source présente deux conseils défendables. Les nouvelles lacunes et leurs distracteurs doivent aussi recevoir une validation pédagogique avant publication. Les traductions et justifications sont fournies en FR, EN et AR.

Hören est préparé avec scripts et consignes d’écoute. Les pistes doivent être générées et validées dans DE Voice Studio avant publication. Aucun fichier audio n’est stocké dans Supabase. Les évaluations Schreiben et Sprechen sont des estimations pédagogiques.

## Vérification locale

Depuis la racine du dépôt

```sh
export PYTHONDONTWRITEBYTECODE=1
for f in prepare_hoeren.py prepare_productive.py prepare_reading.py prepare_language.py export_import_drafts.py export_other_teils.py; do
  python3 "content-production/telc-b1-legacy-drafts/$f" --check
done
python3 content-production/telc-b1-legacy-drafts/test_drafts.py
for f in test_telc_b1_completion.mjs test_import_drafts.mjs test_other_teils.mjs; do
  node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types "content-production/telc-b1-legacy-drafts/$f"
done
```

Pour régénérer les exports, exécuter les scripts prepare_hoeren.py, prepare_productive.py, prepare_reading.py, prepare_language.py, export_import_drafts.py et export_other_teils.py sans --check. Les imports de l’éditeur créent uniquement des brouillons. Vérifier les collisions dans le catalogue avant tout import.

## Coordination

Le parcours V8 est développé sur codex/hoeren-schreiben-sprechen-v8 et le producteur Hören sur codex/exam-v8-audio-prep. Le regroupement est préparé sur codex/exam-v8-integration-prep. Les migrations et les fichiers partagés nécessitent une coordination séparée. Aucun changement de base ni déploiement n’est effectué ici.
