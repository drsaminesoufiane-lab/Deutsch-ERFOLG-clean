# Brouillons telc B1

Les exercices transmis sont préparés pour l’éditeur V8. Aucun import distant ni aucune publication n’a été effectué.

## Contenu

- Lesen Teil 3 : 21 variantes, 210 situations, avec annonces, corrigés, justifications et traductions FR/EN/AR. Les annonces sont condensées. Les noms de source sont conservés comme repères.
- Lesen Teil 1 : Alex und Cora, 5 textes et 10 titres.
- Lesen Teil 2 : Alex und Cora, 1 article et 5 questions.
- Sprachbausteine Teil 1 et 2 : Alex und Cora, 10 lacunes par partie.
- Schreiben et Sprechen : deux modules déjà préparés pour M01.

Les 23 révisions du fichier `telc-b1-import-drafts.json` comprennent les 21 variantes Lesen Teil 3 et les deux modules productifs. Les exports individuels et le module M01 sont conservés dans exports/, hors de la bibliothèque d’administration pour éviter les doublons d’affichage. Les quatre autres parties sont dans `telc-b1-other-teils-drafts.json`. Ce sont des parties isolées, sans numéro de catalogue attribué. Elles ne constituent pas 21 Modelltests complets.

Les variantes de nom Thomas / Anna et Jennifer, Nadja / Claudia et Moritz/Jan, Annika 1 et Andreas 1/Annika 2, Petra et Alicia, et Karla et Andreas 2 partagent des contenus proches. Comparer les versions et leurs détails avant fusion ou import. Andreas 2 diffère notamment de Karla sur les horaires du restaurant du lundi et reste une variante distincte. Une répétition de titre ne suffit jamais à prouver un doublon.

## Contrôle avant publication

Importer uniquement après comparaison avec le catalogue existant. L’éditeur vérifie les identifiants de modèle, mais cette vérification ne détecte pas un même contenu sous un autre identifiant. Les textes, les réponses et les traductions restent des brouillons pédagogiques. Vérifier les détails discriminants, en particulier les réponses X lorsque les horaires ou qualifications ne sont pas précisés. Lesen Teil 2, question 2, présente deux conseils défendables dans la source. Une décision éditoriale est nécessaire avant publication. Les durées des parties isolées sont des valeurs de travail à vérifier lors de leur association à un vrai catalogue.

## Vérification locale

```sh
PYTHONDONTWRITEBYTECODE=1 python3 content-production/telc-b1-legacy-drafts/test_drafts.py
PYTHONDONTWRITEBYTECODE=1 python3 content-production/telc-b1-legacy-drafts/export_import_drafts.py --check
PYTHONDONTWRITEBYTECODE=1 python3 content-production/telc-b1-legacy-drafts/export_other_teils.py --check
node --experimental-strip-types content-production/telc-b1-legacy-drafts/test_import_drafts.mjs
node --experimental-strip-types content-production/telc-b1-legacy-drafts/test_other_teils.mjs
```

Pour régénérer les exports après modification des sources, exécuter `prepare.py`, puis `export_import_drafts.py` et `export_other_teils.py`. Les imports de l’éditeur créent des brouillons et demandent une action explicite. Ne pas publier une simulation incomplète ou un module Hören sans audio validé.

## Préparation de l’intégration V8

La branche `codex/hoeren-schreiben-sprechen-v8` porte les parcours et le simulateur, la branche `codex/exam-v8-audio-prep` porte les références et la production Hören, et la branche `codex/telc-b1-content` porte ces brouillons. Lors d’une future intégration autorisée, vérifier les conflits et conserver la configuration Campus et Arena déjà en place. Contrôler les droits d’administration, l’intégrité des identifiants et le statut des audios avant publication. Les fichiers SQL, les paramètres de production et les données des étudiants restent inchangés ici.
