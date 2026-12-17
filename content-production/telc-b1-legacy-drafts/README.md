# Brouillons telc B1 · Lesen Teil 3

Douze variantes de travail adaptées des exercices transmis sous les noms Karla, Viktor, Mara, Petra, Nicole, Sophie, Annika 1, Miroslav 2, Nadja / Claudia, Thomas / Anna, Sonja et Corina. Chaque ensemble comprend douze annonces, dix situations, un corrigé et dix justifications en allemand, français, anglais et arabe. Les annonces ont été condensées et les coordonnées retirées. Ces versions ne sont donc pas des transcriptions à l'identique.

Les noms sont conservés comme repères de source. Ils ne déterminent ni l'identité d'un exercice déjà publié ni un numéro de catalogue. Comparer le contenu avec le catalogue avant tout import. Certaines réponses exigent une relecture, notamment Petra 6 pour les qualifications et Karla 8 pour l'ouverture le lundi. Les textes ne sont ni importés ni publiés.

`PYTHONDONTWRITEBYTECODE=1 python3 content-production/telc-b1-legacy-drafts/test_drafts.py` vérifie la reproductibilité, les réponses et les quatre langues. Le script `prepare.py` régénère les fichiers JSON locaux. Pour la validation applicative, utiliser `validateContent('lesen-3', contenu)` dans `lib/examsV51.ts`.

Ces douze ensembles ne constituent pas un catalogue telc B1 complet. Les réponses portant sur une précision absente de l’annonce, notamment Nadja / Claudia 7 et Miroslav 2 9, restent à revoir avant publication. Aucune donnée de production, aucun B2 et aucun service externe n'ont été modifiés.

Andreas 2 reprend le contenu de Karla dans un autre ordre. Thomas / Anna et Jennifer ont des annonces et situations identiques dans les fichiers transmis et sont préparés une seule fois sous Thomas / Anna.

## Sonja

Le brouillon Sonja reprend les douze annonces et les dix situations transmises, avec traductions et justifications. Les réponses 3, 7 et 8 restent prudentes lorsque la musique en direct, les places en terrasse ou la date précise du concert chanté ne sont pas établies par l'annonce. Vérifier ces points avant tout import. Aucune publication n'a été effectuée.

## Corina

Variante de Karla avec situations réordonnées et précisions différentes pour les annonces. L'annonce du restaurant précise les horaires du lundi. Les deux sources restent séparées et doivent être comparées au catalogue avant import.

## Export local

Les 12 paquets (120 questions) sont disponibles dans `content-production/de-original-skills-multi/telc-b1-lesen-teil-3-drafts/`. `export_import_drafts.py --check` compare les exports aux sources. `node --experimental-strip-types content-production/telc-b1-legacy-drafts/test_import_drafts.mjs` vérifie le parseur, les identifiants, les passages et les traductions. Les paquets restent des brouillons à relire et à importer explicitement.

## Import groupé V8

Le fichier `content-production/de-original-skills-multi/telc-b1-import-drafts.json`
regroupe les 12 brouillons Lesen Teil 3 et les deux modules Schreiben/Sprechen M01
déjà fournis. Il est accepté par le parseur d’import V8. Les douze lectures sont
des Teil isolés, à relire et compléter avant publication. L’import crée des brouillons
et ne modifie aucune donnée à lui seul. Utiliser l’éditeur V8 et son contrôle de
collisions avant toute importation. Aucun import distant n’est exécuté ici.
