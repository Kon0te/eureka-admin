# Lecteur du funnel admin

La vue HTML utilise la session du client Supabase Flutter et appelle uniquement admin_internal_product_summary. Le RPC conserve le contrôle d’accès. Le lecteur transmet des sections agrégées au rendu HTML. Les données affichées ne sont pas enregistrées par la vue.

Compiler le projet depuis ce dossier avec la version Flutter correspondant au moteur du portail, après initialisation du répertoire web standard, puis exécuter flutter pub get et flutter build web --release --no-web-resources-cdn. Copier uniquement build/web/main.dart.js vers ../reader.js. Le lanceur ../bridge.js utilise le CanvasKit existant du portail dans un élément isolé. Vérifier la révision du moteur avant toute mise à jour Flutter.

Le seuil de 70 % pour la fin de l’accueil et le minimum de 20 observations sont repris du cockpit existant. Aucune cible n’est appliquée aux branches facultatives ni aux références RevenueCat à J35. Les contrôles de rétention utilisent eligible, returned et pending tels que fournis par le serveur. Les périodes longues reprennent la limite de 90 jours du RPC.
