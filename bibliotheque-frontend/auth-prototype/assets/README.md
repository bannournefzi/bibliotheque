# Assets

Dossier réservé aux ressources statiques du prototype (logos, favicons, images, etc.).

Actuellement, le prototype est **100 % auto-suffisant** :

- **Typographie** — chargée depuis Google Fonts (Playfair Display + Inter) via `<link>` dans chaque page.
- **Fond « bibliothèque »** — généré en CSS (dégradés, rayonnages, poussière) + JS (livres créés une seule fois au chargement, couleurs issues de la palette).
- **Icônes** — SVG inline dans le HTML (aucun sprite externe).

Aucun fichier n'est donc requis ici. Si vous souhaitez ajouter un logo de marque, déposez-le ici et référencez-le depuis `auth/` avec un chemin relatif (`../assets/…`).