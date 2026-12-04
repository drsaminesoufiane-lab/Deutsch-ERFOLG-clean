# DE Original Lesen B1 — Progression

Dernière mise à jour : 2026-12-03

## Inventaire initial

- Source du projet : migration `202612030001_examens_v8.sql`, qui contient `lesen-original-01` (Goethe B1 dans le catalogue final prévu).
- Aucune archive JSON autonome Goethe/ÖSD n’existait dans le projet au démarrage.
- État Supabase réel : **non vérifié**. L’API PostgREST refuse le schéma `de_exam_v8` (`PGRST106`, seuls `public` et `graphql_public` sont exposés). Aucun enregistrement n’a été modifié.
- Le sujet 01 n’est pas recréé. Audit du seed de la migration : 30 questions et traductions FR/EN/AR des consignes, titres, textes, questions, options et justifications présentes. La définition SQL du seed le déclare toutefois pour Goethe et ÖSD (providers = [goethe, oesd]), en contradiction avec l’exigence Goethe seule; aucune migration existante ni donnée de production n’a été modifiée. Le catalogue réel doit être vérifié avant l’import groupé.

## Suivi des Modelltests

Le catalogue a été consulté en lecture seule dans l’administration V8 locale connectée à Supabase : Goethe B1 Modelltest 01 et 02 publiés (30 questions chacun) ; aucun Modelltest ÖSD B1 au moment de la consultation en lecture seule. Le connecteur MCP Supabase n’est pas disponible dans cette session. Aucune donnée personnelle, tentative, résultat ni donnée distante n’a été consultée ou modifiée.

| Certification | N° | Identifiant | État local | Vérifié | Importé | Publié |
|---|---:|---|---|---|---|---|
| Goethe B1 | 01 | `lesen-original-01` | Présent dans la migration, conservé | Oui côté seed : 30 questions et traductions complètes; réserve sur le provider Goethe/ÖSD défini dans la migration | Oui : catalogue lecture seule du 2026-12-03 | Oui : catalogue lecture seule du 2026-12-03 |
| Goethe B1 | 02 | `goethe-b1-lesen-02` | JSON autonome conservé | Oui : structure, 30 réponses, quatre rationales et relecture | Oui : catalogue lecture seule du 2026-12-03 | Oui : catalogue lecture seule du 2026-12-03 |
| Goethe B1 | 03 | `goethe-b1-lesen-03` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 04 | `goethe-b1-lesen-04` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 05 | `goethe-b1-lesen-05` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 06 | `goethe-b1-lesen-06` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 07 | `goethe-b1-lesen-07` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 08 | `goethe-b1-lesen-08` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 09 | `goethe-b1-lesen-09` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| Goethe B1 | 10 | `goethe-b1-lesen-10` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 01 | `oesd-b1-lesen-01` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 02 | `oesd-b1-lesen-02` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 03 | `oesd-b1-lesen-03` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 04 | `oesd-b1-lesen-04` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 05 | `oesd-b1-lesen-05` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 06 | `oesd-b1-lesen-06` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 07 | `oesd-b1-lesen-07` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 08 | `oesd-b1-lesen-08` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 09 | `oesd-b1-lesen-09` | JSON autonome créé | Oui : contrat V8, 30 questions, 4 langues et preuves exactes | Non | Non |
| ÖSD B1 | 10 | `oesd-b1-lesen-10` | JSON autonome créé | Oui : contrat V8, 30 questions, quatre langues et preuves exactes | Non | Non |

## Compteurs

- Modelltests Goethe B1 confirmés dans le catalogue Supabase via administration locale : 2 publiés (01 et 02). Aucun ÖSD B1 présent au moment du contrôle.
- Modelltests créés pour les emplacements manquants : 18 (Goethe 03–10 : 8; ÖSD 01–10 : 10). Goethe 02 reste conservé comme source existante; Goethe 01 reste dans la migration.
- Modelltests validés au total dans les JSON locaux : 19 (Goethe 02–10 et ÖSD 01–10; 570 questions), dont 18 nouveaux sujets destinés aux emplacements manquants.
- Modelltests importés / publiés : état distant non vérifiable; aucune opération distante effectuée.
- Questions nouvelles validées : 540 / 540 (Goethe 03–10 et ÖSD 01–10). Goethe 02 est conservé, hors nouveaux contenus; Goethe 01 est présent dans le seed et ses traductions intégrales sont vérifiées; la définition SQL du provider partagé reste à résoudre côté catalogue, sans toucher à la migration existante.
- Cible de production : 18 nouveaux Modelltests / 90 Teil / 540 questions, en conservant Goethe 01 et 02 (20 sujets / 100 Teil / 600 questions au catalogue final).
- Exercices telc historiques : aucun changement.

## Format et sources officielles consultées

- Goethe-Institut, Modellsatz Lesen : cinq parties, 65 minutes; Teil 1 = 6 vrai/faux, Teil 2 = 6 QCM sur deux textes, Teil 3 = 7 situations avec une sans correspondance, Teil 4 = 7 avis oui/non, Teil 5 = 4 QCM.
- ÖSD Zertifikat B1 : cinq tâches de compréhension sur textes d’Autriche, d’Allemagne et de Suisse, 65 minutes. Les contenus ci-dessous seront originaux et ne seront pas présentés comme des examens officiels.
- Modèles rédigés selon le format de contenu DE Examens V8 et le cahier des charges de cette mission.

## Erreurs et blocages

- L’API REST ne donne pas accès directement au schéma privé V8; l’inventaire Supabase nécessite une session administrateur via l’application ou une méthode SQL autorisée. Ne pas importer à l’aveugle : comparer les identifiants avant l’import groupé.
- Le validateur non destructif est `validate_models.py`; il exige traductions FR/EN/AR complètes, explication de chaque mauvaise réponse, preuve exacte à surligner et 30 questions réparties 6/6/7/7/4. Contrôle complémentaire ajouté pour les nouveaux Teil 3 : 10 annonces (A–J), option « Keine Anzeige » en 11e position et une seule réponse sans correspondance.
- Vérification du contrat de l’importateur dans `app/administration/examens/page.tsx` : il accepte un objet unique ou un tableau JSON, exige `model`, `level`, `providers` et `content.parts`, puis enregistre les contenus en brouillon par l’action admin `save`. Les lots JSON sont donc conformes à la forme d’entrée, sous réserve du contrôle final à l’écran avant import. L’import de plusieurs éléments est séquentiel et peut être partiel en cas d’erreur; il faut vérifier les brouillons enregistrés avant publication.
- Audit local final : 19 JSON autonomes valides, soit 570 questions incluant Goethe 02 conservé; le seed Goethe 01 ajoute ses 30 questions et porte la cible à 20 sujets / 600 questions. Les 18 nouveaux sujets représentent 540/540 questions. Aucun corps de passage allemand identique n’a été trouvé. Le catalogue V8 consulté en lecture seule dans l’administration montrait initialement deux Goethe B1 publiés (01/02) et aucun ÖSD B1. Le seed SQL Goethe 01 porte encore les providers Goethe et ÖSD; ne pas modifier cette migration ici. Les lots groupés ne contiennent que Goethe 03–10 et ÖSD 01–10.

## Prochaine tâche

1. Les contenus manquants sont produits : Goethe 03–10 et ÖSD 01–10. Relecture supplémentaire : les QCM de Teil 2 et 5 ont des positions de réponse variées sur les 18 nouveaux sujets; ÖSD 10 traite maintenant de santé et de bien-être. Les lots groupés sont des tableaux JSON : Goethe (`bundles/goethe-b1-lesen.json`, 03–10; le fichier `goethe-b1-lesen-missing.json` est conservé comme copie de travail); ÖSD (`bundles/oesd-b1-lesen.json`, 01–10).
2. Avant import depuis l’administration, vérifier le provider réellement enregistré pour Goethe 01 et comparer le catalogue et les identifiants existants; le seed de migration attribue actuellement aussi ce modèle à ÖSD. Importer les deux lots en brouillons puis vérifier chaque résultat, car l’opération multi-éléments est séquentielle et non atomique. La publication reste manuelle.

## Contrôle final des lots après correction

- Une inspection de l’aperçu d’import a révélé un décalage des consignes de Teil entre les clés FR/EN/AR et des paragraphes répétés dans quelques notes. Ces défauts ont été corrigés dans les 18 JSON autonomes, puis les deux lots groupés et la copie Goethe ont été régénérés.
- Le validateur vérifie maintenant également la langue des consignes (français, anglais, arabe) et l’absence de blocs de notes identiques répétés.
- Résultats après correction : 19 JSON autonomes valides / 570 questions (incluant Goethe 02 conservé); lot Goethe 03–10 : 8 sujets / 240 questions; lot ÖSD 01–10 : 10 sujets / 300 questions. Audit de champs des 18 nouveaux sujets : 540 questions avec prompts, options, justifications, notes et rationales DE/FR/EN/AR présents; consignes FR/EN/AR contrôlées.
- Fichiers groupés : `bundles/goethe-b1-lesen.json` et `bundles/oesd-b1-lesen.json`. La copie Goethe `goethe-b1-lesen-missing.json` est synchronisée.
- Le lot Goethe avait d’abord été chargé avant les corrections, sans cliquer sur Importer. Après correction, les deux fichiers groupés ont été chargés séparément dans l’importateur local : Goethe 8 examens validés sans doublon; ÖSD 10 examens validés sans doublon. Le formulaire a ensuite été vidé et ses boutons Valider/Importer sont désactivés. Aucun brouillon, aucune publication, donnée Supabase, tentative, résultat ou donnée personnelle n’a été modifié/consulté.
- État final de production : 18 sujets nouveaux et 540 questions préparés et validés localement; Goethe 01/02 conservés; import groupé et publication restent à effectuer depuis l’administration après rechargement des lots corrigés.

### Audit pédagogique approfondi (mise à jour)

- La relecture des champs réellement consommés par l’importateur a découvert des séquences `\\n` littérales dans les annonces de Teil 3 (ÖSD 02–09) et dans les opinions de Teil 4 (ÖSD 01–10). Elles sont maintenant de vrais retours à la ligne, sans changer le contenu des textes.
- Les rationales des mauvaises propositions ont été renforcées : elles citent l’indice du texte dans la langue de l’interface; pour le Teil 3, elles identifient le contenu de l’annonce choisie et la mettent en regard de la situation. La réponse correcte garde un rationale vide, conformément au format de l’éditeur.
- Une question de Goethe 09 Teil 3 était rédigée en français dans le champ allemand. Elle a été remise en allemand, ses rationales ont été régénérées, et le validateur signale désormais ce type d’erreur tout en acceptant les réponses constituées uniquement d’un nom propre.
- Vérifications reprises après corrections : 19 fichiers locaux valides / 570 questions (Goethe 02 inchangé), lot Goethe 03–10 valide / 240 questions, lot ÖSD 01–10 valide / 300 questions; 540 nouvelles questions auditables. Aucune séquence de retour à la ligne littérale restante dans les textes source/traduits et aucune rationale ancienne générique ou manquante dans les 18 nouveaux sujets.
- Les deux lots ont été vérifiés dans le validateur de l’importateur de l’administration locale; aucun import ni aucune publication n’a été effectué. La validation finale a donc confirmé le format accepté et l’absence de doublons sans modifier Supabase. L’importation groupée reste à effectuer dans le passage prévu.

- Contrôle additionnel : après deux essais de chargement du navigateur sans effet, l’importateur local a accepté les lots corrigés Goethe et ÖSD (8/10 examens, aucun doublon) via la sélection de fichier. Le formulaire a été vidé après validation; les boutons Valider/Importer restent désactivés. Aucun changement Supabase n’a été appliqué.

### Import opérationnel depuis l’administration (3 décembre 2026)

- Les deux lots validés ont ensuite été importés depuis l’administration authentifiée : Goethe B1 03–10 (8 brouillons) et ÖSD B1 01–10 (10 brouillons). Les compteurs du catalogue confirment 20 Modelltests au total, 18 brouillons et 2 déjà publiés; les Goethe 01/02 restent présents.
- Le filtre ÖSD confirme les dix cartes 01–10 en brouillon; le filtre Goethe confirme les huit cartes 03–10 en brouillon. Aucun contenu historique, exercice telc, résultat, tentative ou dossier étudiant n’a été consulté ni modifié.
- La publication a été tentée via le contrôle d’administration, mais l’application reçoit l’erreur Supabase PostgREST `Could not find the function public.de_exam_v8_catalog_manage(action, arg) in the schema cache`. Les 18 sujets restent donc des brouillons. Aucun SQL ni changement de schéma n’a été exécuté par cet agent; corriger / exposer la signature RPC de gestion dans Supabase est requis avant publication.
- Les récompenses XP et DE coin n’ont pas été activées ni modifiées. Aucun déploiement, push GitHub ou modification hors de `content-production/de-original-lesen-b1/`.
- Audit local de la cause : la signature appelée par l’administration correspond à la fonction `public.de_exam_v8_catalog_manage(text,jsonb)` créée dans `supabase/migrations/202612030005_examens_v8_catalog_management.sql`. Cette migration précontrôle les tables, l’accès administrateur et les RPC V8, exige le contrat de révision de la migration 004, puis installe contrôle de numérotation, archivage et droits d’appel RPC. Elle modifie aussi les fournisseurs de Modelltests Goethe B1 01/02 partagés vers Goethe uniquement en conservant un snapshot. La migration 005 n’a pas été appliquée depuis cette session; aucune connexion MCP Supabase n’est disponible. Vérifier 004 et autoriser/appliquer 005 sur la base actuelle, puis rafraîchir le cache PostgREST, avant toute publication.
- Requête de précontrôle SQL strictement en lecture seule préparée dans `preflight-catalog-rpc.sql`; elle vérifie le schéma et les signatures/privilèges RPC, sans lire les tentatives ni les résultats étudiants. Elle n’a pas été exécutée faute de connexion Supabase disponible.
- Après la demande explicite « les publier », le catalogue a été actualisé et une nouvelle publication groupée puis un essai unitaire ont été effectués depuis l’administration. La RPC est toujours absente du cache (« Could not find the function public.de_exam_v8_catalog_manage(action, arg) »); aucun des statuts n’a changé : les 18 restent en brouillon et les 2 sujets initiaux publiés restent publiés. Pas de migration SQL appliquée.
- Préflight Supabase en lecture seule sous autorisation de migration : `public.de_exam_v8_catalog_manage(text,jsonb)` et `de_exam_v8.validate_catalog_number()` sont absentes; le trigger de numérotation et la table `catalog_provider_snapshots` sont absents. Les récompenses V8 sont désactivées (`enabled=false`, XP=false, coin=false). Le catalogue contient une révision Goethe B1 01 partagée avec ÖSD (titre existant « Modelltest 01 ») et une tentative rattachée, sans récompense; la migration 005 préserverait les tentatives et créerait un snapshot avant de restreindre les fournisseurs à Goethe. Une collision ÖSD B1 Lesen numéro 01 entre deux modèles est présente actuellement et serait levée par ce changement de fournisseur.
- Le contrat requis par la 005 échoue : `public.de_exam_v8_editor(text,jsonb)` existe, mais `revision_id` est absent de sa définition. `rollback_artifacts` ne contient que les sauvegardes XP et DE coin, aucune sauvegarde de l’éditeur. La migration 004 n’est donc pas appliquée; la liste de migrations MCP est vide et la table de suivi Supabase est absente. La 004 sauvegarde l’éditeur et ajoute son verrou, mais elle supprime aussi les révisions plus anciennes non publiées et non référencées par des tentatives. Conformément à la condition de conservation intégrale et au précontrôle automatique de la 005, aucune migration n’a été exécutée. Il faut d’abord traiter la 004 et son compactage avant de réessayer la 005.


### Complément Goethe 01 et lots complets (4 décembre 2026)

- Le seed `lesen-original-01` a été exporté en JSON autonome, avec provider Goethe seul; les consignes FR/EN du Teil 3 ont été corrigées dans cette copie locale, sans modifier Supabase. Le validateur V8 passe pour ce sujet (30 questions).
- Lot Goethe complet 01–10 assemblé dans `bundles/goethe-b1-lesen-complet.json` (300 questions). Le lot ÖSD 01–10 existant reste inchangé (300 questions). Chaque lot passe le validateur V8.
- Contrôle Supabase en lecture seule : contrat migration 004 absent, trigger de verrouillage absent, RPC migration 005 absente; les récompenses restent désactivées. Aucun sujet supplémentaire publié. La migration 004 reste à exécuter manuellement avant 005 et publication.

### État final vérifié (4 décembre 2026)

Les entrées précédentes décrivent la progression au moment où elles ont été écrites. Leur statut « à faire » est historique; le contrôle final ci-dessous fait autorité.

- Le contrôle SQL confirme `migration_004_ok = true` : `public.de_exam_v8_editor(text,jsonb)`, le verrou `exam_v8_attempt_revision_lock` sur `attempts` et la clé étrangère des tentatives vers les révisions sont présents. Les dépendances de la migration 005 sont également présentes : RPC `public.de_exam_v8_catalog_manage(text,jsonb)`, trigger de contrôle des numéros et table `de_exam_v8.catalog_provider_snapshots`.
- Les 18 nouveaux sujets ont été importés et publiés. Le catalogue actif contient Goethe B1 01–10 et ÖSD B1 01–10 : 20 sujets, 10 révisions publiées actives par certification, 600 questions, aucun doublon de publication active.
- Vérification côté étudiant depuis l’espace étudiant local connecté : les dix Modelltests Goethe B1 et les dix Modelltests ÖSD B1 sont affichés. La page de choix du mode Lesen charge également un sujet Goethe.
- Le validateur local `python3 content-production/de-original-lesen-b1/validate_models.py --all` passe : 20 Modelltests, 600 questions, contrat V8 complet.
- L’unique tentative préexistante reste présente et référence toujours une révision. Aucune tentative, aucun résultat et aucune donnée d’étudiant n’ont été créés ou modifiés pendant les contrôles.
- Les récompenses restent désactivées (`enabled=false`, `xp_enabled=false`, `coins_enabled=false`); aucune ligne de récompense n’est créée.
- Le catalogue telc historique est conservé : 36 exercices au total, dont 35 avec contenu publié, mêmes compteurs qu’avant l’installation/publication V8. Aucun contenu ni droit d’accès telc n’a été modifié.
- Aucun déploiement Vercel ni push GitHub n’a été effectué. Les sauvegardes existantes et les autres modules n’ont pas été modifiés par cette mission.
