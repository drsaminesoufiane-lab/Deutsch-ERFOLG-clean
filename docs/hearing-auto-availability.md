# Disponibilité automatique Hören — proposition locale

Aucune migration distante, configuration ni publication n’est effectuée par cette préparation.

## Fonctionnement

Le producteur transmet uniquement les références et les reçus de contrôle, par HTTPS avec signature HMAC. Le serveur contrôle la signature, le script, les voix, les critères QA et l’empreinte du MP3 téléchargé par accès Cloudinary authentifié. Les fichiers restent sur Cloudinary. Les métadonnées sont enregistrées dans Supabase de façon idempotente. Les scripts partagés entre certifications sont vérifiés séparément.

Un administrateur autorise explicitement une fois la publication automatique du brouillon enregistré, après contrôle éditorial. Le contenu autorisé est figé par empreinte JSON. La publication intervient uniquement lorsque tous les Teil disposent d’un fichier validé et lié. Une modification ultérieure exige une nouvelle autorisation. Les brouillons sans autorisation ne sont jamais publiés. Les révisions déjà publiées ne sont visibles dans les nouveaux catalogues qu’après vérification de leurs liens. Le catalogue Hören se rafraîchit au retour sur l’onglet et toutes les 300 secondes tant qu’il est visible.

## Conditions avant activation

1. Faire approuver la migration SQL et vérifier la présence des migrations V8 et de la bibliothèque Hören antérieures. Faire une sauvegarde. Appliquer uniquement après autorisation explicite.
2. Déployer une fois le code du récepteur et du catalogue. Configurer côté serveur un secret dédié aléatoire d’au moins 32 caractères sous `DE_HEARING_SYNC_SECRET`, ainsi que la configuration Cloudinary authentifiée et la clé serveur Supabase existantes. Ne jamais rendre ces secrets publics.
3. Sur le Mac producteur, définir `DE_HEARING_SYNC_URL` sur l’URL HTTPS exacte de `/api/internal/hearing/sync` et le même secret dans l’environnement sécurisé du service. Aucun secret dans Git. Le producteur doit avoir accès aux métadonnées QA et références déjà produites. Cette intégration doit être reportée dans sa branche active en coordonnant les modifications du producteur. Ne pas démarrer un second producteur.
4. Vérifier que chaque paquet importé contient `content.exam_group_id` identique au `package_id` du manifeste et un seul modèle Hören par certification et niveau. Le numéro de Teil du manifeste commence à 1, celui de la base à 0. Les révisions doivent déjà exister dans Supabase. Aucun import de sujet ni autorisation éditoriale n’est déduit d’un titre.
5. Autoriser les brouillons depuis l’éditeur après sauvegarde et contrôle éditorial. Une première synchronisation des références existantes se fait au prochain passage du producteur, même si aucune génération n’est nécessaire. Si le producteur est arrêté après achèvement, lancer une fois `python3 sync_availability.py` dans son environnement sécurisé ou conserver son passage de synchronisation planifié. Ce script ne génère aucun audio.
6. Vérifier avec un compte étudiant Free/PRO et un compte admin que les droits et les écouteurs restent corrects. Contrôler particulièrement les anciens contenus publiés avant activation du catalogue filtré. Un échec de synchronisation laisse le contenu caché et sera réessayé sans nouvelle génération.

La synchronisation est désactivée par défaut. Les contrôles automatiques placent les nouveaux fichiers en attente d’écoute humaine. La validation depuis la bibliothèque audio déclenche la publication des brouillons autorisés lorsque toutes les pistes sont approuvées. Les pistes rejetées restent en attente.

## Retour arrière

Désactiver les deux variables de synchronisation pour arrêter les envois. Revenir à la version applicative précédente si nécessaire. Ne pas supprimer les fichiers Cloudinary ni les références ou tentatives existantes. Les nouvelles tables restent privées. Toute désactivation d’une publication déjà effectuée doit être décidée par l’administrateur. Aucune commande de retour arrière n’est exécutée automatiquement.

## Validation locale

`node --test tests/hearing-auto/sync.test.mjs` vérifie les signatures, les reçus et la correspondance des scripts du manifeste B1. La migration doit également être testée sur un PostgreSQL isolé avec les dépendances V8 avant son application réelle.

Les tests SQL de `tests/hearing-auto` utilisent un schéma synthétique minimal. Dans une base PostgreSQL 17 locale vierge, créer les rôles `anon`, `authenticated` et `service_role` puis exécuter `fixture.sql`, la migration proposée et `integration.sql` avec `ON_ERROR_STOP=1`. Ils ne remplacent pas une validation sur une copie complète du schéma V8.
