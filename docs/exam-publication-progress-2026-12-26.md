# Examens V8 — préparation de publication progressive

## État constaté

Lecture SQL en lecture seule du catalogue principal le 26 décembre 2026 : 10 Lesen Goethe B1 et 10 Lesen ÖSD B1 publiés, un brouillon Lesen Goethe B1. Aucun autre modèle publié ou brouillon trouvé dans `de_exam_v8.revisions`. Le nombre correspond aux lignes de révision et aux fournisseurs associés, pas aux tentatives étudiantes.

Les nombres ci-dessous décrivent les sources locales. « Candidats » indique une structure préparée, sans attestation de validation humaine ni publication. Les brouillons locaux peuvent aussi correspondre à un modèle déjà publié ; ne pas les importer une seconde fois.

| Niveau | Certification | Compétence | Publiés en base | Candidats / brouillons locaux | Décision |
|---|---|---|---:|---|---|
| B1 | Goethe | Lesen | 10 (+ 1 brouillon en base) | 10 sources | Conserver les 10 publiés ; comparer le brouillon existant |
| B1 | ÖSD | Lesen | 10 | 10 sources | Conserver les 10 publiés |
| B1 | Goethe / ÖSD | Schreiben | 0 / 0 | 10 / 10 candidats | Relecture éditoriale avant import |
| B1 | Goethe / ÖSD | Sprechen | 0 / 0 | 10 / 10 candidats | Relecture éditoriale avant import |
| B1 | Goethe / ÖSD | Hören | 0 / 0 | 10 / 10 scripts ; M01 complet techniquement | M01 après écoute humaine ; autres incomplets |
| B1 | telc | Lesen | 0 | 10 séries proposées et 12 variantes de Teil 3 isolées | Associations et réponses ambiguës à vérifier |
| B1 | telc | Sprachbausteine | 0 | 10 séries proposées | Distracteurs et validation éditoriale à vérifier |
| B1 | telc | Hören | 0 | 10 scripts | Aucun audio validé disponible |
| B1 | telc | Schreiben / Sprechen | 0 / 0 | 10 / 10 propositions, dont M01 du paquet de référence | Validation éditoriale avant import |
| B2 | Goethe | Lesen / Hören / Schreiben / Sprechen | 0 chacun | 10 aperçus chacun | Brouillons, conformité pédagogique à valider |
| B2 | ÖSD | Lesen / Hören / Schreiben / Sprechen | 0 chacun | 10 aperçus chacun | Brouillons, conformité pédagogique à valider |
| B2 | telc | Lesen / Hören / Schreiben / Sprechen / Sprachbausteine | 0 chacun | 10 aperçus chacun | Brouillons, conformité pédagogique à valider |

Hören Goethe/ÖSD B1 : 8 MP3 uniques vérifiés par téléchargement authentifié et SHA-256 sur Cloudinary, partagés entre les deux certifications. M01 : 4/4, M02 : 3/4, M03 : 1/4, M04–M10 : 0/4. Les autres certifications et niveaux n’ont aucun MP3 validé dans ce registre. La base principale ne contient actuellement aucune ligne `hearing_assets`.

La validation automatique ne vaut pas écoute humaine. Les aperçus B2 ne sont pas tous importables : le contrôle local accepte 202 révisions toutes sources confondues et en écarte 10. Ne pas publier automatiquement les aperçus.

## Ordre proposé après autorisation

1. Conserver les publications Lesen existantes. Rapprocher les identifiants et empreintes des candidats locaux avec la base avant tout import. Utiliser le flux de brouillon de l’administration, puis publier seulement les compétences approuvées.
2. Vérifier les collisions de numéros par certification, niveau et compétence. `202612260000_exam_catalog_skill_number.sql` est proposé si la garde actuelle ne distingue pas les compétences. Il modifie la fonction de garde ; contrôler son préflight avant application. Son objet de sauvegarde et sa procédure de retour arrière sont fournis.
3. Pour l’automatisation Hören, la bibliothèque et ses tables existent déjà. `202612260001_exam_hearing_auto_availability.sql` est absent et nécessaire au mécanisme proposé. Examiner ses prérequis, son SQL de retour arrière et les droits avant application. Il ajoute les liaisons, intentions, contrôles et RPC de synchronisation. Ne pas réappliquer les migrations déjà installées.
4. Après autorisation explicite de déploiement, configurer le secret de signature partagé et l’URL HTTPS de la route de synchronisation ; conserver les clés de service côté serveur. Envoyer uniquement les métadonnées des audios contrôlés. Autoriser chaque révision complète dans le flux administrateur. La publication exige tous les scripts et fichiers liés et ne déclenche pas de génération TTS.
5. Vérifier les accès Free/PRO/Campus et l’absence de corrigés en simulation. Surveiller les refus de synchronisation et conserver les brouillons en cas d’échec. Aucun changement distant n’a été effectué lors de cette préparation.

## Navigateur

La session PRO avait été vérifiée précédemment. Chrome affiche la page de connexion et Safari ne fournit aucune session Free ou Campus identifiée distinctement. Deux connexions étudiantes autorisées restent nécessaires pour vérifier ces parcours réels. Ne pas modifier les rôles ni partager de mots de passe.
