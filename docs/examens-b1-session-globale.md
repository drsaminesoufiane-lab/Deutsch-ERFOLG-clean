# Session globale B1 Goethe et ÖSD

La simulation associe les révisions publiées de Lesen, Hören, Schreiben et Sprechen qui portent le même numéro de Modelltest. Une association ambiguë, incomplète ou de durée incompatible est exclue. Les parcours par compétence restent accessibles séparément.

Les durées prévues sont 65 min, 40 min, 60 min et 15 min pour les quatre modules. Sprechen comporte aussi 15 min de préparation. Une pause de 15 min est affichée entre les modules écrits. Références [Goethe B1](https://www.goethe.de/pro/relaunch/prf/am/Durchfuehrungsbestimmungen_B1.pdf) et [ÖSD ZB1](https://osd.at/wp-content/uploads/2023/09/ZB1-Durchfuhrungsbestimmungen_10_2023.pdf).

Les tentatives et réponses utilisent les mécanismes existants. Le regroupement des tentatives et les pauses sont mémorisés sur l’appareil, par utilisateur et certification. Une session globale ne peut donc pas être retrouvée automatiquement sur un autre appareil. Le bilan utilise les évaluations pédagogiques enregistrées de Schreiben et Sprechen. L’analyse acoustique reste désactivée.

## Écoute en simulation

Pour le premier Teil, chaque extrait doit être entendu deux fois. Les repères de découpage sont associés à l’empreinte SHA-256 du fichier effectivement contrôlé. Si une piste n’a pas de repères vérifiés, le préchargement refuse de démarrer la simulation. Vérifier les passages de chaque extrait avant d’ajouter une empreinte à `lib/exams/hearing-cues.ts`. Les plans de lecture et les audios restent dans la branche dédiée à la production Hören. Les autres parties utilisent les règles de répétition du lecteur.

## Validation locale

Exécuter `node --test tests/exams/*.test.mjs`, `npx tsc --noEmit` et `npm run build`. Les tests navigateur de cette livraison utilisent des services simulés et des tailles de fenêtre de 360, 390, 430, 768 et 1440 px. Ils ne valident pas les accès à une base de production. Aucun changement SQL n’est nécessaire.
