PORTFOLIO BTS SIO — GUIDE RAPIDE
================================

CONTENU
- index.html      : accueil court (nom, formation, accès E5/E6/veille, CV, LinkedIn)
- apropos.html    : profil, parcours (frise), stages, compétences, certifications, contact
- documents/      : PDF à déposer (voir documents/LISEZ-MOI.txt)
- e5.html         : structure de page pour les compétences / preuves liées à E5
- e6.html         : fiches de réalisations à personnaliser
- entreprise.html : page facultative pour une expérience en entreprise
- veille.html     : structure pour une veille technologique
- style.css       : apparence du site
- script.js       : menu mobile et année automatique
- pages.js        : carte de localisation (page À propos)

OUVRIR LE SITE SUR TON ORDINATEUR
1. Décompresse le fichier ZIP.
2. Ouvre le dossier dans VS Code.
3. Double-clique sur index.html pour l'ouvrir dans un navigateur.
   Tu peux aussi utiliser l'extension Live Server de VS Code si elle est disponible.

PERSONNALISER
1. Remplace [Prénom Nom], [SISR / SLAM], [Établissement], [Années] et les autres champs entre crochets.
2. Remplace les exemples de projets par tes vrais TP et réalisations.
3. Remplace les liens provisoires de veille par des sources que tu as réellement consultées.
4. Ajoute tes documents dans le dossier documents/ (voir documents/LISEZ-MOI.txt).
5. Supprime les sections dont tu n'as pas besoin.
6. Ne publie jamais de mots de passe, identifiants, informations privées ou documents confidentiels.

IMPORTANT POUR LE BTS
Ce modèle est une base de travail visuelle et technique, pas une validation officielle des exigences d'examen. Vérifie les intitulés et les documents attendus pour ta session avec ton professeur / référentiel. N'indique que les compétences que tu peux justifier et expliquer.

PUBLICATION
Le site est statique. Tu peux le publier sur un hébergement de sites statiques compatible avec HTML/CSS/JS. Pour GitHub Pages, crée un dépôt public, ajoute ces fichiers à la racine du dépôt, puis active Pages dans les paramètres du dépôt. Si tu changes la structure des fichiers, vérifie les réglages de déploiement. Les pages ne contiennent pas de formulaire d'envoi de message fonctionnel.

POLICES
Le fichier CSS utilise Google Fonts avec des polices système de secours. Si tu veux éviter les requêtes externes, supprime la ligne @import de style.css.

TABLEAU DE SYNTHÈSE (E5)
Tableau_de_synthese_E5.pdf est le document officiel : ne le refais pas. Pour cocher une case, modifie le PDF avec ton outil habituel puis remplace le fichier (même nom). Dans e5.html, garde les cases du tableau « Preuves » identiques à celles du PDF.

VERSION CONFORME AU GUIDE E5 : menu à 7 entrées (Accueil, À propos de moi, Entreprise, Épreuve E5, Épreuve E6, Veille technologique, LinkedIn). Les champs en jaune [à compléter] sont à remplir avant l'envoi du lien.


VERSION V9 — À FAIRE PLUS TARD
1. CV : dépose CV.pdf à la racine, puis dans index.html et apropos.html retire class="is-soon" aria-disabled="true" tabindex="-1" du bouton et remplace son texte par « Télécharger mon CV ↗ ».
2. URL du portfolio : à écrire dans le PDF officiel quand tu l'auras.
3. Option (SISR / SLAM) : à cocher dans le PDF quand tu auras choisi.
4. N° candidat : à écrire dans le PDF.
5. Stages : mets à jour la rubrique « Stages » de apropos.html et la page Entreprise quand tu auras un stage.
