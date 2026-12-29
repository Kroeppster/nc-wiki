# Entretenir le site – guide détaillé

[Deutsch](WARTUNG-DETAILLIERT.md) · **Français** · [Italiano](WARTUNG-DETAILLIERT.it.md)

Les tâches quotidiennes (textes, actualités, PDF, images, suppression) se trouvent dans le
**[guide rapide](WARTUNG.fr.md)**. Ici figure tout le reste – du menu à l'accueil, l'équipe
et le design jusqu'à la technique. La plupart des sections se font dans le navigateur sur
github.com ; quand il faut son propre ordinateur ou des connaissances en programmation,
c'est indiqué.

Les noms de fichiers, de dossiers et de champs restent en allemand, car ce sont les vrais
noms dans le dépôt.

## Sommaire

1. [Structure du projet](#1-structure-du-projet)
2. [Pages, menu et navigation](#2-pages-menu-et-navigation)
3. [Classeurs Excel en détail](#3-classeurs-excel-en-détail)
4. [Éditeur web (Pages CMS) en détail](#4-éditeur-web-pages-cms-en-détail)
5. [Liens, blocs et contenus programmés](#5-liens-blocs-et-contenus-programmés)
6. [Page d'accueil](#6-page-daccueil)
7. [Équipe et nouvelle saison](#7-équipe-et-nouvelle-saison)
8. [Soutien, dons, sponsors](#8-soutien-dons-sponsors)
9. [FAQ, Uniguide, sous-tests, noms de téléchargement](#9-faq-uniguide-sous-tests-noms-de-téléchargement)
10. [Mode simulation](#10-mode-simulation)
11. [Générateurs d'apprentissage et page Alpha](#11-générateurs-dapprentissage-et-page-alpha)
12. [Espace membres](#12-espace-membres)
13. [Formulaires](#13-formulaires)
14. [Réglages dans hugo.toml](#14-réglages-dans-hugotoml)
15. [Textes fixes (i18n)](#15-textes-fixes-i18n)
16. [Design : couleurs, police, logo, liste des sections](#16-design--couleurs-police-logo-liste-des-sections)
17. [Supprimer toute une rubrique](#17-supprimer-toute-une-rubrique)
18. [Automatisations (GitHub Actions)](#18-automatisations-github-actions)
19. [Vérifier le site](#19-vérifier-le-site)
20. [Services tiers et accès](#20-services-tiers-et-accès)
21. [Où s'arrête le simple remplissage ?](#21-où-sarrête-le-simple-remplissage-)

---

## Que puis-je faire sans connaissances préalables ?

Presque tout ici se fait dans le navigateur sur github.com, comme décrit dans le
[guide rapide, section 11](WARTUNG.fr.md#11-modifier-un-fichier-directement-sur-github) :
ouvrir le fichier, crayon, modifier, enregistrer. Le tableau montre où cela suffit.

| Section | Sans connaissances, dans le navigateur | Demande quelqu'un avec des connaissances techniques |
| --- | --- | --- |
| 2 Pages et menu | créer une page, l'ajouter au menu, la renommer | – |
| 3 Classeurs | récupérer le classeur, le remplir, le téléverser, accepter la proposition | générer les classeurs sur son ordinateur, modifier les scripts |
| 4 Éditeur web | modifier des textes, créer une actualité | l'installer, modifier `.pages.yml` |
| 5 Liens et blocs | poser des liens, déplacer des blocs | créer de nouveaux blocs |
| 6 Accueil, 7 Équipe, 8 Soutenir | tout (le plus simple : par le classeur) | de nouvelles sections sur l'accueil |
| 9 FAQ, Uniguide, sous-tests | tout (FAQ et Uniguide par le classeur) | – |
| 10 Mode simulation | durées et textes | réenregistrer et découper les annonces, changer le comportement |
| 11 Générateurs, page alpha | liste de mots du générateur de faits (Excel) | tout le reste : outils d'évaluation, lecture des solutions, laboratoire caméra |
| 12 Espace membres | créer une page protégée ; changer le mot de passe (demande les droits d'administration sur GitHub) | – |
| 13 Formulaires | créer un témoignage reçu par le formulaire | nouveaux formulaires, nouveaux champs, autre destinataire |
| 14 Réglages, 15 textes fixes | changer une valeur ou un texte (dans les trois langues) | introduire de nouveaux réglages ou de nouvelles clés |
| 16 Design | changer une couleur (clair **et** sombre) | police, logo, mise en page |
| 17 Supprimer une rubrique | oui, avec prudence (les trois langues) | – |
| 18 Automatisations, 19 Vérifier | consulter un déroulement ou le lancer à la main | modifier les déroulements, vérifications sur son ordinateur |

Un doute ? Décrire ce que tu veux faire sous *Issues → New issue*. Et : une modification
peut toujours être annulée
([guide rapide, section 12](WARTUNG.fr.md#12-vérifier-et-annuler)).

---

## 1. Structure du projet

Le site est construit avec [Hugo](https://gohugo.io/) à partir de fichiers texte. Chaque
modification sur `main` déclenche une construction ; une à deux minutes plus tard, la
nouvelle version est en ligne sur GitHub Pages (`kroeppster.github.io/nc-wiki/`).

| Dossier / fichier | Contenu | À toucher ? |
| --- | --- | --- |
| `content/de\|fr\|it/` | toutes les pages, même structure par langue | constamment |
| `data/*.yaml` | listes : FAQ, universités, sous-tests, déroulement du test, sponsors, noms de téléchargement, contact dons/sponsoring, listes de mots | parfois |
| `assets/downloads/` | PDF listés automatiquement | lors d'un téléversement |
| `assets/images/`, `static/images/` | images (titres, logos) ou logo et graphiques fixes | parfois |
| `i18n/de\|fr\|it.yaml` | textes fixes (boutons, formulaires, annonces) | rarement |
| `hugo.toml` | réglages (compte à rebours, Analytics, réseaux sociaux) | rarement |
| `layouts/`, `assets/css/` | apparence et logique | seulement avec des connaissances |
| `.github/workflows/` | automatisations | seulement avec des connaissances |
| `redaktion/` | dépôt pour les classeurs téléversés | lors d'un téléversement |
| `scripts/` | outils (classeurs, vérifications, images) | seulement avec des connaissances |
| `archetypes/`, `docs/vorlage-*.md` | modèles à copier | comme aide |

Dans chaque dossier sous `content/`, **`_index.md`** est la page d'aperçu du dossier ; tout
autre fichier `.md` est une page individuelle. Une nouvelle rubrique a toujours besoin
d'abord d'un `_index.md` – sans lui, le dossier n'existe pas pour Hugo.

Chaque fichier commence par un **en-tête** entre deux lignes `---` (titre, description,
menu, date …), suivi du texte en Markdown (`**gras**`, `[lien](/chemin)`, `- ` pour les
listes, `## ` pour les intertitres).

**Travailler en local** (facultatif) : installer Hugo Extended (version dans
`.github/workflows/hugo.yml`), puis `npm install` et `hugo server -D` – le site tourne sur
http://localhost:1313/. `npm run build` construit comme sur GitHub.

---

## 2. Pages, menu et navigation

### Champs importants de l'en-tête

| Champ | Effet |
| --- | --- |
| `title` | titre de la page |
| `description` | texte sous le titre dans Google ; ~160 caractères max. |
| `draft: true` | la page n'est pas publiée |
| `date` | actualités et rapports annuels : tri |
| `featured_image`, `featured_image_alt` | image de titre, voir guide rapide 6 |
| `menu` | entrée de menu, voir ci-dessous |
| `aliases` | anciennes adresses qui redirigent ici |
| `downloads` | liste de PDF propre (rapports annuels) |
| `download_ordner` | liste de PDF automatique à partir d'un dossier sous `assets/` |
| `leer_hinweis: true` | la page de liste affiche une note tant qu'il n'y a pas encore de sous-pages (rapports annuels) |
| `geschuetzt: true` | protection par mot de passe, voir [12](#12-espace-membres) |
| `simulationsmodus: true` | mode simulation sous le texte de la page (aujourd'hui seulement Simulations de test), voir [10](#10-mode-simulation) |
| `layout` | modèle particulier, p. ex. `spenden` |

### Le menu

Le menu principal est composé **uniquement à partir des en-têtes des pages** – il n'y a
pas de fichier de menu propre. Premier niveau aujourd'hui :

| Entrée | `identifier` | En dessous |
| --- | --- | --- |
| Accueil | `home` | – |
| Actualités | `news` | – |
| EMS | `ems` | Séries d'exercices, Simulations de test (avec le mode simulation), Cours de préparation, Uniguide, Questions fréquentes, Témoignages |
| Nos soutiens | `unterstuetzer-innen` | Soutenir maintenant |
| À propos de nous | `ueber-uns` | Équipe, S'engager, Rapports annuels, Archives |
| Contact | `kontakt` | – |

Toutes les pages n'ont pas besoin d'une entrée de menu : la compensation des désavantages
(`/ems/nachteilsausgleich/`) n'a volontairement pas de bloc `menu` et est liée depuis la page EMS.

Les adresses des pages **ne dépendent pas** du menu : les séries d'exercices sont sous
`/fr/ems/uebungsaufgaben/`, où qu'elles figurent dans le menu. Un groupe sans page propre
serait aussi possible (entrée dans `hugo.toml` sous `[[languages.xx.menus.main]]`) ; il
ouvre son sous-menu au clic. En octobre 2026, la répartition « L'EMS » / « Préparation » a
existé brièvement – abandonnée parce que l'en-tête devenait confus.

```yaml
menu:
  main:
    parent: ueber-uns   # sous quelle entrée
    weight: 5           # ordre, plus petit = plus en avant
    name: "Nom court"   # facultatif, sinon le title
```

- `parent` est l'`identifier` de l'entrée parente (`ems`, `ueber-uns`,
  `unterstuetzer-innen`) ; sans `parent`, la page devient une entrée de premier niveau.
- `weight` peut être décimal (`2.5`) pour glisser une entrée entre deux autres.
- Le bloc de menu doit figurer dans **chaque version linguistique**.
- Le pied de page a son propre menu `legal` (mentions légales, protection des données …),
  construit de la même façon.
- Les sous-menus s'ouvrent à la souris et au toucher ; sur mobile seulement au toucher.
  Rien à régler. En dessous de 1020 px de largeur, le menu devient un menu hamburger.

### Renommer ou déplacer une page

L'adresse change aussi. Pour que les anciens liens fonctionnent encore, au **nouvel**
emplacement :

```yaml
aliases:
  - /ancien/chemin/
```

Les liens internes au site pointent dans le vide tant qu'ils ne sont pas adaptés – la
construction indique chaque endroit.

Les adresses de l'**ancien site WordPress** (`www.nc-wiki.ch/fr/exercices/`, etc.) sont réunies
dans `data/alte-adressen.yaml` : à gauche l'ancienne adresse, à droite la nouvelle page. Si une
page cible est renommée, la construction s'arrête avec une indication ; adapter alors ce
fichier. Ce qui n'y figure pas est redirigé par la page d'erreur selon les règles sous `muster`.

### Rapport annuel et autres documents isolés

1. Téléverser le PDF dans `static/downloads/jahresberichte/2027.pdf`.
2. Nouvelle page `content/fr/ueber-uns/jahresberichte/2027.md` (modèle :
   `archetypes/jahresbericht.md`) :

   ```yaml
   ---
   title: "Rapport annuel 2027"
   date: 2027-01-01
   downloads:
     - path: "downloads/jahresberichte/2027.pdf"   # relatif à static/
       label: "Rapport annuel 2027 (PDF)"
   ---
   Deux ou trois phrases sur l'année.
   ```

   La taille du fichier est ajoutée automatiquement. Idem en DE et IT.

### Listes de PDF automatiques

`download_ordner: "downloads/mitglieder"` dans l'en-tête liste tous les PDF de
`assets/downloads/mitglieder/`. Exercices, simulations et scripts de cours ont leurs
listes intégrées. Pour un nom d'affichage plus joli que le nom de fichier :
`data/downloads.yaml` (le format y est expliqué, avec traductions).

**Titre dans le PDF :** Google et l'onglet du navigateur affichent le titre enregistré dans le
PDF. À la publication, `scripts/pdf-angaben.py` le définit tout seul à partir du dossier et du
nom du fichier : « Diagrammes et tableaux – Série 4 (2025), Corrigé – NCWiki ». L'auteur
indiqué est NCWiki, pas le nom d'une personne. Seule la copie sur le site est modifiée, jamais
le fichier dans le projet ; il n'y a rien à faire tant que le nom du fichier est correct. Les
PDF des releases (voir ci-dessous) ne sont pas concernés.

### Simulations et archives des scripts dans une release GitHub

Les PDF de `assets/downloads/testsimulationen/` et `assets/downloads/archiv-kursskripte/`
se téléversent dans le dépôt comme tous les autres. Le site ne les sert toutefois pas
lui-même : les boutons pointent vers les releases GitHub « testsimulationen » et
« kursskript-archiv » (à droite sur la page d'accueil du dépôt, sous *Releases*). Cela
ménage les limites de GitHub Pages (site de 1 Go, environ 100 Go de trafic par mois)
lorsque beaucoup de monde télécharge la simulation en même temps avant l'EMS.

- **Mise à jour automatique :** avant chaque publication, le job « pdf-release » de
  `.github/workflows/hugo.yml` téléverse les PDF nouveaux ou modifiés, supprime ceux qui
  ont été retirés et vérifie le résultat (`scripts/downloads-release.py abgleichen`). Le
  site n'est publié qu'ensuite. En cas d'échec, la version précédente reste en ligne.
- **Ne jamais modifier les releases à la main.** Le passage suivant les remet à l'état du
  dépôt.
- **Noms dans la release :** les fichiers français et italiens reçoivent `_fr` ou `_it`
  avant `.pdf`. Noms de fichiers uniquement avec lettres, chiffres, point, `_` et `-`
  (sinon la construction s'arrête avec un message).
- **Contrôle à la construction :** `scripts/downloads-release.py links public` signale
  les liens morts, les fichiers non liés et les PDF qui se trouveraient quand même sur le
  site. `… liste` montre quel fichier va où et sous quel nom.
- **Interrupteur :** `downloads_release` dans `hugo.toml`. Supprimer une ligne remet les
  PDF de ce dossier sur le site. On peut ajouter un autre dossier de la même manière.

---

## 3. Classeurs Excel en détail

Déroulement pour la rédaction : [guide rapide 2](WARTUNG.fr.md#2-modifier-les-textes-avec-le-classeur-excel).

### Comment les classeurs sont créés

`.github/workflows/textmappen.yml` crée après chaque modification sur `main` trois
classeurs (`scripts/texte-ausgeben.py`) et les joint à la release GitHub **« Textmappen »** –
volontairement pas sur le site. Ils ne contiennent ni brouillons ni pages protégées.

Structure : feuille de mode d'emploi (dans la langue du classeur), feuille de sommaire
(lien vers chaque page, compteur de modifications, descriptions manquantes, colonnes
Responsable/État/Remarque), puis une feuille par page dans l'ordre de la navigation.
Chaque feuille de page est un **tableau Excel** avec la colonne calculée
« Modification » – si l'on insère une ligne dans Excel, « + nouveau » y apparaît
automatiquement. (LibreOffice, Numbers et Google Sheets ne le calculent pas ; le texte
devient quand même vert.) Des colonnes masquées retiennent à quel paragraphe appartient
une ligne.

### Feuilles « Vue » pour l'accueil et l'équipe

Les feuilles « … – Vue » (onglet orange) sont construites comme le site : en-tête, étapes
de la frise et tuiles côte à côte, pour l'équipe une rangée de cartes par ressort. Seules
les cases blanches sont modifiables (protection de feuille sans mot de passe).

- Équipe : carte vide = nouvelle personne, `!Supprimer!` dans le nom = personne retirée,
  dans le titre du ressort = ressort entier retiré ; deux ressorts vides attendent en bas.
- En FR/IT, le texte allemand figure en commentaire sur la cellule.
- **L'équipe se gère dans le classeur allemand** ; le français et l'italien suivent à la lecture
  (`scripts/texte_team.py`) : personnes nouvelles, retirées ou déplacées, ordre, photo. Les personnes
  sont reconnues à leur nom. Un rôle qui existait déjà reprend sa traduction, « Handover X » est formé
  à partir de X ; ce qui manque figure d'abord en allemand et dans le rapport. On traduit dans le
  classeur FR/IT. Si l'on modifie plusieurs classeurs, les téléverser **ensemble** : ce qui figure
  dans le classeur FR/IT passe alors en premier.
- Si l'équipe est modifiée dans l'éditeur web ou directement dans le fichier, rien ne suit – modifier
  alors les trois langues à la main.

Code : `scripts/texte_ansicht.py`.

### Feuille Uniguide

« Uniguide – Vue » montre tout le tableau de `data/unis.yaml` : une ligne par université,
une colonne par information. Les colonnes existantes, leurs noms et l'endroit où elles
apparaissent sont définis dans `data/uniguide-spalten.yaml` – et se modifient directement
dans la feuille :

- **Renommer une colonne :** écraser le nom à la ligne 4 (vaut pour la langue du
  classeur ; la petite ligne d'aide en dessous peut rester ou disparaître).
- **Supprimer une colonne :** `!Supprimer!` à la ligne 4 – la colonne disparaît avec toutes
  ses valeurs. Les colonnes dont le site a besoin (nom, langue, EMS, filières, bachelor/master
  à, site web, état, source) peuvent seulement être renommées ; le commentaire de l'en-tête
  le signale.
- **Affichage (ligne 5) :** *Tableau* = colonne dans le grand tableau, *Page* = seulement sur
  la page de l'université et dans la comparaison, *masqué* = nulle part (reste dans le
  classeur).
- **Nouvelle colonne :** à droite, trois colonnes grises vides. Inscrire le nom à la ligne 4
  et les valeurs en dessous – cela crée une nouvelle information (texte par langue, sur la
  page de l'université sous « Études & site »). Des valeurs sans nom de colonne ne sont pas
  reprises.
- **En-têtes verts** : textes par langue, valables seulement pour la langue du classeur.
  S'il manque une traduction, le site montre le texte allemand. **En-têtes foncés** :
  valables pour toutes les langues.
- Les valeurs sont du texte libre – aussi pour les places (« non limitées (env. 450
  étudiant·e·s) » est possible). Plusieurs particularités : une par ligne. Listes
  (filières, bachelor à, master à) séparées par des virgules. Langues dans n'importe quelle
  graphie (« allemand, français »). EMS : ja / nein / teilweise (oui/non/partiel). Liens
  avec `https://`.
- Une case vide ne supprime rien, `!Supprimer!` vide le champ. Les saisies invalides ne
  sont pas reprises et sont signalées dans le rapport.
- À la lecture, seul ce champ change dans `data/unis.yaml` ; les commentaires restent.
- N'inscrire que ce qui figure sur une page officielle, et modifier alors aussi « État »
  et « Source ». Une nouvelle université ne s'ajoute pas via le classeur (voir [9](#9-faq-uniguide-sous-tests-noms-de-téléchargement)).

Code : `scripts/texte_uniguide.py`.

### Feuille Questions fréquentes

« Questions fréquentes – Vue » montre toutes les questions de `data/faq.yaml` : une ligne par question avec
catégorie, question, réponse, cible du lien et texte du lien.

- **Nouvelle question :** en bas, cinq lignes vides. Inscrire question et réponse, choisir
  la catégorie dans la liste (ou en écrire une nouvelle). La question apparaît à la fin de sa
  catégorie. Dans les autres langues, le texte allemand s'affiche jusqu'à la traduction –
  dans le classeur FR/IT, la ligne est alors vide et peut être remplie.
- **Supprimer une question :** `!Supprimer!` dans la case « Question » – elle disparaît dans
  toutes les langues.
- **Cible du lien :** chemin d'une de nos pages, p. ex. `/ems/uniguide`, ou une adresse complète avec `https://` (p. ex. Discord). Si notre page n'existe
  pas, le lien n'est pas repris et c'est signalé.
- Les réponses sont du texte brut sans mise en forme (elles vont aussi dans le bloc de
  données pour les moteurs de recherche).

Code : `scripts/texte_faq.py`.

### Ce qui se passe à la lecture

`.github/workflows/texte-einlesen.yml` lit les classeurs téléversés avec
`scripts/texte-einlesen.py`, construit le site à l'essai et ouvre une pull request avec un
rapport. Chaque page modifiée est recomposée à partir des lignes de sa feuille ; les
paragraphes inchangés restent identiques au caractère près, les pages inchangées ne sont
pas touchées. Mieux vaut un message qu'un texte faux :

| Cas | Ce qui se passe |
| --- | --- |
| La page a été modifiée ailleurs entre-temps | page ignorée, le reste arrive – reporter la modification dans un classeur récent |
| Même classeur téléversé deux fois | sans dommage (« déjà repris ») |
| Cellule vide / ligne supprimée | le paragraphe reste – seul `!Supprimer!` supprime (aussi `!Löschen!`, `!Eliminare!`) |
| Tableaux, blocs, code (gris, italique) | restent inchangés ; on les modifie dans le fichier |
| Feuille triée | la page reste, message |
| Cellules déplacées au lieu de lignes entières | détecté grâce à la formule de « Modification » ; la page est reprise telle qu'elle **apparaît**, chaque paragraphe disparu figure dans le rapport |
| Ligne copiée d'une autre page, ligne grise de page supprimée | détecté et signalé |
| Titre et tous les textes avec `!Supprimer!` | la page est supprimée |
| Supprimer une page encore liée | supprimée, le rapport indique les liens (sinon la construction devient rouge) |
| Supprimer une page d'aperçu (`_index.md`) | seulement si toutes les pages en dessous sont aussi marquées |
| Page française/italienne manquante | remplir la feuille → la page est créée avec l'en-tête de la page allemande |
| Champ « nouvelle saison » de la feuille équipe | changement de saison comme en [7](#7-équipe-et-nouvelle-saison) |

« État », « Remarque » et « Responsable » ne vont pas sur le site ; le workflow les
enregistre dans `redaktion/stand.json` (seulement une somme de contrôle par texte), le
prochain classeur les reprend.

### À régler une fois

*Settings → Actions → General → Workflow permissions → « Allow GitHub Actions to create
and approve pull requests »*. Sinon la dernière étape échoue ; le rapport figure alors
dans le résumé de l'exécution. Une pull request ouverte par un workflow ne reçoit pas de
coche de `hugo.yml` (GitHub ne laisse pas un workflow en lancer un autre) – c'est pourquoi
`texte-einlesen.yml` construit lui-même et écrit ✅/❌ dans la pull request.

### Sur son propre ordinateur

```bash
pip install openpyxl pyyaml
python3 scripts/texte-ausgeben.py --uebernehmen redaktion/stand.json   # trois classeurs
python3 scripts/texte-einlesen.py ncwiki-texte-fr.xlsx --probe         # seulement afficher
python3 scripts/texte-einlesen.py ncwiki-texte-fr.xlsx                 # écrire
```

`--sprachen fr` ne crée qu'un classeur. Les classeurs n'ont pas leur place dans le dépôt
(`.gitignore`).

### Qui modifie les scripts

Le découpage d'une page en paragraphes est défini une seule fois, dans
`scripts/texte_bausteine.py`. Ensuite toujours **`python3 scripts/texte-mappe-pruefen.py`** :
il travaille dans une copie du projet comme une rédactrice (modifier, insérer, déplacer,
supprimer, feuilles « Vue », nouvelle saison, conflits …), vérifie chaque page et construit
la copie. Il ne touche pas aux vrais fichiers. Il vérifie aussi les formules des classeurs
en Python (références, plages, pas de fonctions plus récentes qu'Excel 2007). La colonne
« Texte » est au format texte, sinon Excel prendrait « - point » pour une formule.

---

## 4. Éditeur web (Pages CMS) en détail

Utilisation : [guide rapide 3](WARTUNG.fr.md#3-petites-corrections-dans-léditeur-web).

### Installation (une fois)

1. Se connecter sur [app.pagescms.org](https://app.pagescms.org) avec GitHub.
2. *Install GitHub App* et autoriser le dépôt `Kroeppster/nc-wiki`.
3. Ouvrir le dépôt, branche `main`. Les réglages sont dans [`.pages.yml`](../.pages.yml).
4. Inviter les rédacteurs·rices par e-mail sous *Collaborators* – pas besoin de compte
   GitHub.

### Ce qui s'y trouve – et ce qui n'y est volontairement pas

Par langue : **pages** (toute l'arborescence), **actualités**, **témoignages**. Créer est
possible, renommer et supprimer non (cela casse des liens).

Pas dans l'éditeur : **espace membres** et **Alpha** (un commentaire explicatif dans
l'en-tête serait perdu), **`data/*.yaml`** (plein de commentaires que l'éditeur
effacerait), **téléverser des images**.

### Ce que l'éditeur change aux fichiers

À l'enregistrement, Pages CMS réécrit tout le fichier : les guillemets de l'en-tête
disparaissent, les longs textes sont coupés, les listes écrites l'une sous l'autre, `&`
devient `&amp;`, les tableaux sont réalignés. Pour Hugo, c'est la même chose.
`scripts/editor-rundlauf.mjs` enregistre chaque page comme le fait Pages CMS, construit les
deux versions et compare – dernièrement 440 pages sur 440 identiques. Les classeurs Excel
s'en accommodent.

### Qui modifie `.pages.yml`

- **`settings.content.merge: true` doit rester.** Sinon Pages CMS ne réécrit que les
  champs qui y sont nommés – menu, ordre, tags et l'accueil (`hero`, `weg`, `material`)
  disparaîtraient au premier enregistrement.
- Ensuite `node scripts/editor-rundlauf.mjs` (nécessite une fois quelques paquets npm
  dans un dossier à part, voir l'en-tête du script).
- Pages CMS refuse les clés inconnues ; les champs réutilisés sont donc des ancres YAML
  (`&titel`, `*titel`) dans la partie allemande.

---

## 5. Liens, blocs et contenus programmés

### Liens internes

Liens Markdown normaux avec le chemin, sans langue ni `/nc-wiki/` :
`[Uniguide](/ems/uniguide)`. Le hook `layouts/_default/_markup/render-link.html` en fait
l'adresse correcte dans la langue de la page et arrête la construction si la cible
n'existe pas.

**Pas de `{{< ref >}}` ni d'autres shortcodes dans le texte.** L'éditeur web les casse à
l'enregistrement – même si quelqu'un ne change qu'une virgule sur la page.

### Images dans le texte

Image Markdown normale sur une ligne à part, chemin relatif à `assets/images/` :
`![Description](news/neue-website/fr/uniguide.png "Légende")`. Le hook
`layouts/_default/_markup/render-image.html` en fait une `<figure>` avec légende et passe
l'image par `partials/image.html` (WebP en trois tailles). Il arrête la construction si le
fichier manque ou si la description est vide. Pour qu'une image seule sur sa ligne ne
finisse pas dans un paragraphe, `hugo.toml` contient
`wrapStandAloneImageWithinParagraph = false`. L'éditeur web conserve ces images telles
quelles. Exemple : l'actualité « Nouveau site », images par langue sous
`assets/images/news/neue-website/` (DE) ou `…/fr/` et `…/it/`.

### Blocs

Bloc de code avec la langue `baustein` (`layouts/_default/_markup/render-codeblock-baustein.html`) :

| Nom | Quoi | Données |
| --- | --- | --- |
| `testablauf` | tableau du déroulement | `data/testablauf.yaml` |
| `team-leitung` | cartes de l'équipe dirigeante | `ressorts:` dans l'en-tête de la page équipe |
| `lern-generator` | générateur d’apprentissage : figures, faits ou les deux (cases à cocher) | `data/fakten-generator/` |
| `fakten-generator`, `figuren-generator` | anciens noms, affichent aussi le générateur d’apprentissage | – |
| `sponsoring-kontakt` | bouton e-mail/téléphone | `data/sponsoring.yaml` |
| `antwortbogen-auswertung` | évaluer la feuille de réponses par photo (Simulations de test) | `data/antwortbogen.yaml` |
| `konztest-auswertung` | évaluer le test de concentration par photo (Simulations de test, Travail concentré) | `data/konztest.yaml` |
| `mitmachen-aufgaben` | cartes « Ce que tu peux faire chez nous » | `aufgaben:` dans l'en-tête de la page S'engager |
| `offene-rollen` | rôles ouverts (pas intégré pour l'instant, voir section 7) | rôles avec le nom « Vakant » sur la page équipe |

Une faute de frappe dans le nom arrête la construction. Nouveaux blocs : créer un partial
sous `layouts/partials/bausteine/` et ajouter le nom à la liste `$erlaubt` du hook.

### Afficher quelque chose à partir d'une heure donnée

```
{{< reveal-at when="2027-02-10T22:00:00+01:00" >}}
[S'inscrire maintenant](https://...)
{{< /reveal-at >}}
```

Le fuseau horaire est obligatoire (`+01:00` hiver, `+02:00` été) ; sans date valable, le
contenu reste caché. Le masquage se fait seulement dans le navigateur – pas pour du
secret. **Attention :** c'est un shortcode. Ne plus enregistrer la page dans l'éditeur
web ensuite, et retirer le bloc après l'échéance.

---

## 6. Page d'accueil

L'accueil est construit à partir de l'**en-tête** de `content/de|fr|it/_index.md` (modèle
`layouts/index.html`). Les textes se modifient le plus facilement avec la feuille
« … – Vue » de l'accueil dans le classeur ; sinon dans les trois fichiers.

### Ordre des sections

Hero → actualités → « Ce dont tu as besoin, et quand » (frise) → « Le matériel » → les
huit sous-tests → mission → bande de marque → appel aux dons. Réordonner : déplacer les
blocs `<section>` dans `layouts/index.html` et répartir la classe `section-surface` de
sorte que sections claires et teintées alternent.

### Hero

```yaml
hero:
  bild: "testsimulationen/testsimulation-2023.jpg"   # relatif à assets/images/
  bild_alt: "Amphithéâtre plein pendant une simulation …"
```

`bild_alt` est obligatoire dès qu'une image est définie (traduit dans chaque langue). Sans
`bild`, pas de photo. La photo doit montrer que tout ceci est réel – pas d'image
symbolique.

### Frise (`weg:`)

```yaml
weg:
  start: "2026-10-01"            # début de l'axe
  ende: "2027-09-30"             # fin de l'axe
  termine:
    - wann: "Dez. bis 15. Feb."  # texte tel qu'affiché
      titel: "Voranmeldung bei swissuniversities"
      von: "2026-12-01"          # détermine la position sur l'axe
      bis: "2027-02-15"          # sans = un seul jour
      art: "offiziell"           # offiziell | angebot
      fuer: "mit"                # mit | ohne | beide (sélecteur avec/sans EMS)
    - wann: "Februar bis Mai"
      titel: "Technik aufbauen"
      text: "…"                  # affiché seulement pour l'offre
      von: "2027-02-16"
      bis: "2027-04-30"
      art: "angebot"
      fuer: "beide"
      mittel:                    # liens, seulement pour l'offre
        - titel: "Uniguide"
          url: "ems/uniguide/"
```

Quatre phases côte à côte (entrées avec `art: angebot`), et **chaque date officielle se place
automatiquement dans la phase pendant laquelle elle commence** (`von`). La page connaît la date
du jour : en haut « Prochaine échéance », la phase en cours porte « maintenant », l'axe des
mois montre un repère « Aujourd'hui ». Peu avant un délai, on lit « se termine dans … jours » –
une période ne compte comme délai que si son « moment » nomme un jour (« Déc. au 15 fév. », pas
« Sept. à nov. »). Pour essayer un autre jour, ajouter `?heute=2027-03-01` à l'adresse. Un
sélecteur bascule entre les dates pour les universités avec et sans EMS (`fuer`), aussi pour notre offre : ce qui ne vaut qu'avec
l'EMS (techniques, conditions du test, jour du test) est sur `mit` ; une entrée avec son propre
texte pour « sans EMS » figure deux fois, une fois `mit`, une fois `ohne`.
Nouvelle saison : modifier `start`, `ende` et les années des dates, dans les trois langues.
Tout se trouve dans le classeur, feuille « Accueil – Vue », sous forme de tableau (une ligne
par entrée ; **nouvelles entrées** : remplir une des lignes vides en bas, titre et début requis ;
suppression avec `!Supprimer!` dans le titre ; liens « Titre | ems/uniguide/ », une ligne par
lien). Code : `scripts/texte_zeitstrahl.py`. Ne modifier les dates que si elles figurent ainsi chez swissuniversities.
Sur mobile, les phases sont l'une sous l'autre, seule celle en cours est dépliée. Calcul :
`layouts/partials/weg-positionen.html`, affichage `weg-grid.html`.

### Moteurs de recherche (titres, données structurées)

Tout est dans `layouts/partials/head.html` : le titre de la page précède le nom (« Simulations
de test – NCWiki »), la page d'accueil s'appelle « NCWiki – … » (`site_title_home` dans `i18n/`),
les pages suivantes d'une liste portent « (Page 2) ». Données structurées (schema.org) :
association et site sur la page d'accueil, le chemin sur toutes les autres pages, et l'article
avec sa date pour les actualités. À vérifier avec le « Rich Results Test » de Google.

### Outils (`werkzeuge:`)

Quatre cartes sur la page d'accueil qui mènent directement aux outils (générateur d'exercices,
mode simulation, évaluation de la feuille de réponses et du test de concentration). Textes dans
l'en-tête de la page d'accueil et dans le classeur ; `beta: true` affiche la marque « Bêta » –
supprimer la ligne dès qu'un outil est validé. Cible et symbole par `key` :
`layouts/partials/werkzeuge-grid.html`.

### Tuiles du matériel (`material:`)

La tuile « Séries d'exercices » ne figure pas avec les trois autres mais dans la section
suivante, à côté des huit sous-tests (sur mobile, il n'en reste que la phrase avec le nombre) –
elle se gère quand même ici, dans le bloc `material:`.

```yaml
material:
  items:
    - key: uebungsaufgaben        # ne pas traduire
      titel: "Séries d'exercices"
      zahlen: ["uebungen"]        # remplit {1}
      text: "{1} séries pour les huit sous-tests, avec solutions."
```

`key` autorisés : `uebungsaufgaben`, `testsimulationen`, `vorbereitungskurse`, `community`.

**Ne jamais écrire les nombres à la main.** `layouts/partials/angebot-zahlen.html` recompte
à chaque construction : séries sans les PDF de solution, simulations par millésime,
universités et questions depuis les fichiers de données, témoignages par langue. Dans le
texte on met `{1}`, `{2}` …

Les images d'une tuile sont définies dans `layouts/partials/material-grid.html` (bloc
`$quellen`). Les pages de PDF sont toujours montrées **entières** (`papier: true`, fond
blanc, `object-fit: contain`) – les PDF sources sont en partie A4, en partie US Letter. Les
photos peuvent être recadrées. Un nom avec extension est cherché sous `assets/images/`,
sans extension sous `assets/images/angebot/`. Regénérer avec
`python3 scripts/angebot-bilder-erzeugen.py` (nécessite `pip install pymupdf` ; en haut du
script figurent le PDF et la page de chaque image). Le cahier de test, le script du cours, le
tableau Uniguide et le témoignage existent par langue (`testheft.fr.png` …) ; la page prend
l'image de sa langue, sinon l'allemande. Les deux captures d'écran sont créées par
`node scripts/angebot-bildschirmfotos.mjs` (serveur de test sur le port 8123). Le champ Discord n'est pas une
image mais du texte : trois bulles inventées (`mat_chat_1` à `mat_chat_3` dans `i18n/`),
volontairement pas une capture du vrai serveur.

Retirer ou réordonner étapes et tuiles : supprimer ou déplacer l'entrée dans les trois
fichiers. Une tuile entièrement nouvelle nécessite une entrée dans `$quellen` (étape de
développement).

Attention dans le modèle : un commentaire Hugo `{{/* */}}` à l'intérieur d'un `dict` casse
la construction.

---

## 7. Équipe et nouvelle saison

### Équipe dirigeante

Elle figure dans l'en-tête de `content/<langue>/ueber-uns/team/_index.md` sous
`ressorts:` ; le bloc `team-leitung` en fait les cartes.

```yaml
ressorts:
  - titel: "Présidence"
    mitglieder:
      - name: "Prénom Nom"
        rolle: "Co-président"
        foto: "team/prenom-nom.jpg"   # facultatif, relatif à assets/images/
```

L'ordre des blocs = l'ordre sur la page. Sans photo, un cercle coloré avec les initiales
apparaît. Les noms sont identiques dans toutes les langues, `titel` et `rolle` sont
traduits. Le plus simple : la feuille « … – Vue » de l'équipe dans le classeur.

### Nouvelle saison

Deux voies qui font la même chose (`scripts/texte_saison.py`) :

- dans le classeur, feuille « … – Vue » de l'équipe, remplir « Commencer une nouvelle
  saison » et téléverser, **ou**
- sur GitHub *Actions → Neue Saison starten → Run workflow*, inscrire la saison (donne une
  pull request).

Dans les trois langues, la section « Autres responsables … » passe avec une liste de
l'équipe dirigeante dans les archives (`ueber-uns/archiv/`), tout en haut, comme nouvelle
section « Saison … » ; sur la page équipe, les titres portent la nouvelle saison et la
section « Autres responsables » commence avec une phrase provisoire.
L'équipe dirigeante elle-même reste ; les changements se font ensuite. Une seconde
exécution avec la même saison ne fait rien.

### Page S'engager

`content/<langue>/ueber-uns/mitmachen.md` : les cartes « Ce que tu peux faire chez nous » se
trouvent dans l'en-tête sous `aufgaben:` (chacune avec `titel` et `text`, aussi dans le
classeur de textes), suivies du formulaire d'inscription (`mitmachen_form: true`, voir
section 13).

**Afficher les rôles ouverts :** le bloc `offene-rollen` liste tous les rôles de la page
équipe dont le nom est `Vakant` (rôle et ressort). Pour l'instant, tous les rôles sont
pourvus ; il n'est donc pas sur la page. S'il le faut à nouveau : inscrire le rôle ouvert
avec le nom `Vakant` sur la page équipe et ajouter sur la page S'engager (dans les trois
langues), par exemple après les cartes :

````markdown
## Rôles ouverts 2027/28

Pour cette saison, nous cherchons encore des responsables pour :

```baustein
offene-rollen
```
````

Si le rôle est pourvu (un nom au lieu de `Vakant`), il disparaît tout seul ; si plus aucun
n'est ouvert, une phrase indique que tous les rôles sont pourvus.

### Archives

`content/<langue>/ueber-uns/archiv/_index.md` est du texte normal : saisons précédentes,
anciens responsables, anciens scripts de cours (liste automatique depuis
`assets/downloads/archiv-kursskripte/`) et en dessous les anciennes actualités
(`ueber-uns/archiv/news/`).

---

## 8. Soutien, dons, sponsors

### « Soutenir maintenant »

`content/<langue>/unterstuetzer-innen/jetzt-unterstuetzen.md` a `layout: spenden`
(`layouts/_default/spenden.html`) :

- le **premier** intertitre `##` avec son texte figure à gauche du grand code TWINT, en
  dessous le bouton « Faire un don par virement » ;
- le **deuxième** intertitre `##` forme la partie sponsoring avec le bouton « Plus
  d'informations » (vers la page Sponsors).

Les textes restent donc du texte normal (classeur, éditeur). Libellés des boutons : `i18n`,
préfixe `spenden_`. Changer le code TWINT : remplacer
`assets/images/unterstuetzen/twint-qr.png` (carré). Il reste sur fond blanc même en mode
sombre, pour que l'app le lise. Les coordonnées bancaires sont sur
`unterstuetzer-innen/spenden-ueberweisung.md`. Pas encore de paiement par carte.

### Page Sponsors

`unterstuetzer-innen/sponsoren.md` est du texte normal ; à la fin figure le bloc
`sponsoring-kontakt`. E-mail et téléphone dans `data/sponsoring.yaml` – si `telefon` est
vide, aucun bouton téléphone n'apparaît.

### Logos des sponsors

Les logos de « Nos soutiens » viennent de `data/sponsors.yaml` (expliqué champ par champ
dans le fichier) :

1. Téléverser le logo dans `assets/images/sponsors/` (SVG de préférence).
2. Ajouter une entrée :

   ```yaml
   - name: "Nom de l'entreprise"
     logo: "fichier.svg"
     website: "https://exemple.ch/"
   ```

L'ordre dans le fichier = l'ordre des tuiles. Retirer : supprimer l'entrée. Les logos
sombres reçoivent automatiquement un fond clair (`.sponsor-logo`).

**Sponsors principaux dans le pied de page :** la ligne « Avec le soutien de » au-dessus de
« © NCWiki » (sur chaque page) affiche toutes les entrées avec `hauptsponsor: <nombre>`,
triées selon ce nombre. Supprimer la ligne `hauptsponsor` = le sponsor n'apparaît plus que
sur « Nos soutiens » ; si aucune entrée ne l'a, la ligne disparaît. Les logos y sont colorés
en blanc et de même taille selon leur surface (fichier `layouts/partials/hauptsponsoren.html`).
Un PNG/JPG à fond blanc deviendrait un rectangle blanc : indiquer alors avec
`logo_einfarbig: "fichier.png"` une version à fond transparent (comme pour swimsa).

---

## 9. FAQ, Uniguide, sous-tests, noms de téléchargement

### FAQ (`data/faq.yaml`)

Le plus simple : la feuille « Questions fréquentes – Vue » du classeur ([3](#3-classeurs-excel-en-détail)). Dans le fichier :

```yaml
- id: "identifiant-unique"
  category: { de: "…", fr: "…", it: "…" }
  question:
    de: "…?"
  answer:
    de: "…"
  link:
    href: "ems/uniguide/"
    label:
      de: "…"
```

La page regroupe par catégorie, dans l'ordre du fichier. La question « Quels sont les
sous-tests ? » ajoute automatiquement la liste de `data/subtests.yaml`
(`dynamic: subtests`) ; la phrase qui précède (« 9 sous-tests ») est fixe dans la FAQ.

### Uniguide (`data/unis.yaml`, `data/uniguide-spalten.yaml`)

Les valeurs sont dans `data/unis.yaml` ; les informations existantes, leurs noms, si elles
apparaissent comme colonne du tableau, seulement sur la page de l'université ou nulle part,
et dans quelle section de la page, sont dans `data/uniguide-spalten.yaml` (description des
champs en tête du fichier). Tableau, comparaison et page de l'université s'en construisent
tout seuls – une nouvelle colonne ne demande pas de code. Chaque université a besoin en plus
d'une page presque vide `content/<langue>/ems/uniguide/<slug>.md` avec `title` et
`uni_slug`. Le plus simple : la feuille « Uniguide – Vue » du classeur ([3](#3-classeurs-excel-en-détail)).

Une valeur simple (`semestergebuehr: "CHF 850"`) vaut pour toutes les langues, sinon par
langue (`de:`/`fr:`/`it:`). Les noms des langues d'enseignement viennent de `i18n`
(`sprache_…`). « Lieu d'études » est la ville ; l'avantage du domicile a sa propre colonne ;
« Bachelor à » et « Master à » indiquent où se font les deux niveaux.

**Ne rien estimer.** Un champ reste `null` jusqu'à ce que la valeur figure sur une page
officielle – alors modifier aussi `stand` (date) et `quelle` (lien). Les places proviennent
des capacités d'accueil de swissuniversities (mention de source dans le champ `hinweis` de
la colonne). Les champs vides n'apparaissent pas ; les colonnes avec `fehlt: true` figurent
alors dans le cadre « Ces informations manquent encore » de la page de l'université.

`berichte_ort` doit correspondre exactement à l'`ort:` des témoignages ; les trois plus
récents apparaissent alors sur la page de l'université. La comparaison permet jusqu'à quatre
universités côte à côte (`var MAX = 4` dans `layouts/partials/uniguide-table.html`).

### Sous-tests (`data/subtests.yaml`)

Alimente les tuiles des sous-tests. **L'ordre = l'ordre le jour du test** et doit
correspondre à `data/testablauf.yaml`. `slug` = nom du dossier sous
`content/<langue>/ems/uebungsaufgaben/` ; `number` n'est pas affiché. En réordonnant,
adapter aussi le `weight` des pages d'exercices. Le site a 8 pages d'exercices, car
« Figures & faits » regroupe deux sous-tests officiels – le vrai EMS en a 9.

Une remarque supplémentaire près des téléchargements d'une page d'exercices :
`downloads_notice: "Nouvelle mise en page !"` dans l'en-tête (par langue).

### Noms de téléchargement (`data/downloads.yaml`)

Les séries d'exercices et les simulations de test apparaissent regroupées par année (la plus
récente est dépliée). Pour les séries, l'intitulé (« Série 2 », boutons « Exercices » et
« Corrigé ») est créé automatiquement à partir du nom de fichier. Si le corrigé se trouve
dans le même PDF, le nom du fichier va sous `mit_loesung:` – le bouton s'appelle alors
« Exercices avec corrigé ». Tous les autres fichiers (cahiers de test, évaluations, scripts
de cours) reçoivent sous `overrides:` un nom avec traductions, sans l'année pour les
simulations de test. Le format est expliqué en tête du fichier.

**Corrigés uniformes (depuis décembre 2026) :** chaque série a un PDF d'exercices sans
corrigé et, à côté, `_Loesung.pdf` au format de l'outil de mise en page – tableau des
solutions et grille de correction sur la vraie feuille de réponses (seule la colonne du
sous-test en noir), suivis d'éventuelles anciennes pages d'explication. Les tests de
concentration ont le corrigé type (□/■) dans la mise en page de la feuille, les simulations de
test la grille de correction en première page de leur PDF de corrigé. Les nouvelles séries
se téléversent donc toujours avec le PDF de corrigé de l'outil. La conversion s'est faite avec
`scripts/loesungen-vereinheitlichen.py <dossier> --schreiben` (lit les anciennes listes,
construit via `werkzeug/loesungen_nachbauen.py` de l'outil, cas particuliers dans
`VON_HAND`) ; `mit_loesung:` est vide depuis et ne sert plus que si une série contient de
nouveau son corrigé dans le même PDF.

**Des fichiers par langue :** les séries d'exercices, les simulations de test, les scripts de
cours et les archives des scripts existent par langue. Les fichiers allemands sont
directement dans le dossier, les français dans le sous-dossier `fr/`, les italiens dans
`it/` – avec le même nom. Chaque version linguistique n'affiche que ses propres fichiers
(`layouts/partials/download-list.html`), et les chiffres de la page d'accueil ne comptent
que ceux-ci (`angebot-zahlen.html`). Sous `mit_loesung:`, les fichiers français et italiens
sont précédés de `fr/` ou `it/`. Les anciennes séries de figures tubulaires (sous-test
jusqu'en 2024) se trouvent sous Objets dans l'espace, nommées
`<année>_schlauchfiguren_S<numéro>.pdf`, et apparaissent avec leur propre intitulé.

---

## 10. Mode simulation

Section de `/ems/testsimulationen/`, sous les cahiers de test : lit les consignes à voix
haute, affiche une horloge plein écran et dit « Stop » – pour un sous-test ou toute la
journée sans pauses. Les exercices viennent des PDF. Activé avec `simulationsmodus: true`
dans l'en-tête, modèle `layouts/partials/simulationsmodus.html`, titre et introduction dans
`i18n/*.yaml` (`pm_titel`, `pm_einleitung`, `pm_so_gehts`).

Jusqu'en octobre 2026, il s'appelait « mode examen » et avait sa propre page
`/ems/pruefungsmodus/`. Celle-ci redirige (`aliases` sur la page Simulations de test) ;
`layouts/alias.html` conserve la partie après `#`, pour que les déroulements partagés
(`#ablauf=…`) restent valables.

### Durées et ordre

Tout dans **`data/testablauf.yaml`** : blocs dans l'ordre du jour du test avec `minuten`,
nombre d'exercices, points et noms dans les trois langues. Le fichier alimente le tableau
sur `/ems/` (bloc `testablauf`), le mode simulation et les durées par défaut des générateurs.
Le temps total est additionné. **Modifier avec soin** – un chiffre faux signifie des mois
d'entraînement avec une mauvaise durée.

### Déroulement personnalisé

- **Normal :** choisir sous-tests et nombre d'exercices ; le temps se calcule au rythme du
  vrai EMS (7 exercices « Muster zuordnen » = 6:13). En interne, on calcule en
  **secondes**.
- `aufgaben_fest: true` (mémoriser figures/faits) : c'est le **temps** qui est réglable au
  lieu du nombre.
- **Mode expert :** minutes et pauses libres. Un lien partagé qui en a besoin l'active
  lui-même. Format du temps dans le lien `6m13` (un nombre seul vaut des minutes, les
  anciens liens restent valables).
- La composition se partage par lien ; rien n'est enregistré sur un serveur.

### Annonces

Textes dans `i18n/*.yaml`, préfixe `pm_` – courts, sans parenthèses ni abréviations, car
ils sont prononcés. Vouvoiement (IT : voi), comme un·e surveillant·e. Pour les trois
langues, 31 enregistrements chacune se trouvent sous `assets/audio/simulationsmodus/<langue>/`
(liste avec texte et voix dans le README, créés avec Google AI Studio) ; un enregistrement
a priorité sur la synthèse vocale du navigateur. Déroulement de la simulation complète comme
en salle : accueil, « Fin de la partie A » avant la partie B, lecture des instructions avant
le test de concentration (aussi quand on l'exerce seul). Dans le déroulement personnalisé avec
temps ou nombre d'exercices modifié, l'annonce courte est jouée (seulement le nom, les chiffres
sont à l'écran). Après une modification d'un texte `pm_`, refaire l'enregistrement : un
enregistrement par langue avec toutes les phrases, puis `scripts/ansagen-schneiden.py`
(mode d'emploi dans le README). Vrais enregistrements de l'association : écraser le fichier
de même nom.

### Technique à connaître

- L'horloge retient une **heure de fin** au lieu de compter les secondes (les navigateurs
  ralentissent les onglets en arrière-plan).
- Wake-Lock garde l'écran allumé ; le plein écran n'est qu'un bonus.
- Pas d'attente entre les blocs, aucune heure de fin affichée, la pause est marquée
  « seulement pour s'entraîner ».
- Nombre d'exercices/temps modifié → la phrase est lue au lieu de l'enregistrement (qui
  cite les vraies valeurs). `{dauer}` utilise `pm_dauer_min`/`pm_dauer_min_sek`.
- Ne pas retirer `safeJS` dans `layouts/partials/simulationsmodus.html` – sinon le mode
  simulation reste muet.

---

## 11. Générateurs d'apprentissage et page Alpha

Le matériel pour « Figures & faits » ne sert qu'une fois – deux générateurs tirent donc
toujours de nouveaux sets. Les deux se jouent à l'écran avec horloge ou s'impriment comme
cahier de six pages (consigne, page de mémorisation, questions, feuille de réponses,
corrigé ; en-tête, numéro de page, logo CC-BY-NC). Durées et pause (le vrai intervalle le
jour du test) viennent de `data/testablauf.yaml`.

**État actuel :** les deux générateurs sont publics, comme générateur d'exercices sur la page
« Figures & faits » (bloc `lern-generator`, dans les trois langues) et sur la page d'accueil.
Les vérifications (`fakten-generator-pruefen.mjs`, `figuren-generator-pruefen.mjs`, `verhalten-pruefen.mjs`,
`wortliste-pruefen.py`) tournent sur cette page.

### Format du cahier

Mesures tirées de l'**outil de formatage NCWiki** privé (`vorlage/ems.typ`). Cadre commun :
`layouts/partials/bausteine/ems-heft.html`, styles dans `assets/css/style.css`
(« EMS-Heft »). Modifier une mesure d'abord dans l'outil, puis reprendre le même chiffre.
**Ne reprendre que le format, jamais le contenu** – l'outil est privé, le site public.
Avant de toucher aux règles d'impression, lire le commentaire à `@media print` (les pages
du cahier vont dans un conteneur à part sous `<body>` ; règles attachées à
`body.fg-druckt`).
État : `ems.typ` après l'alignement sur les fichiers InDesign du Probelauf 2026 (marges
15 mm, première ligne de base 98.66, cadre, flèche et STOP, grille des figures, questions
de faits sur deux colonnes à places fixes, grille de correction). Les consignes suivent le
texte du cahier officiel dans `i18n` (`fg_anl_*`, `fig_anl_*`, `ems_*`). Pour vérifier :
imprimer un set (« Enregistrer en PDF ») et comparer la position des textes et des lignes
avec la feuille de l'outil (p. ex. avec `pymupdf`) ; écarts tolérés sous 1 pt (le
navigateur arrondit aux pixels).

### Générateur de faits

Listes de mots dans `data/fakten-generator/<langue>.yaml` (`de.yaml`, `fr.yaml`, `it.yaml` ;
s'il en manque une, le générateur affiche une remarque). FR et IT ont `grammatik: fr|it` :
caractéristiques avec une forme par genre (`{ m: "nerveux", w: "nerveuse" }`), article devant
les professions (`fragen.artikel_beruf` : L'avocate, Lo psicologo), « d' » devant les
diagnostics (`fragen.praep_de`), en italien diagnostics avec article sous `dativ` ; professions
uniquement avec une forme féminine visiblement différente. L'Excel ci-dessous n'existe qu'en
allemand ; ses noms et groupes de noms sont toutefois repris aussi en FR et en IT lors de
l'importation. Professions, maladies et traits FR/IT : modifier directement dans le YAML, puis
`node scripts/fakten-generator-sprachen-pruefen.mjs`. Ne pas dissoudre
les catégories : une vraie série donne à chaque groupe d'âge trois professions d'**un**
domaine et trois maladies de **trois** sortes. Les questions naissent de modèles de phrases
(`fragen`), plus `namensgruppen`, `dativ`, `nicht_attributiv`. Le navigateur retient les
groupes de noms tirés en dernier et ne les reprend qu'une fois les autres épuisés (avec 69
groupes : 13 sets sans répétition) – plus il y a de groupes, plus il y a de variété.
`scripts/fakten-listen-auslesen.py` extrait des mots des PDF mais n'écrase pas le YAML. Les
catégories sont validées (novembre 2026). Les trois
langues ont environ 80 entrées par liste (professions, maladies, traits) ; les noms et
groupes de noms sont identiques dans les trois langues (243 noms, 69 groupes) - ajouter un nouveau nom dans les trois fichiers.

**Gestion par Excel** (fichier propre, pas les classeurs de textes) : `ncwiki-wortliste-fakten-generator.xlsx`,
toujours à jour sous *Releases → Textmappen* (https://github.com/Kroeppster/nc-wiki/releases/download/textmappen/ncwiki-wortliste-fakten-generator.xlsx).
Une feuille par liste (Namensgruppen, Einzelne Namen, Berufe, Krankheiten, Merkmale, Dativ-Plural), plus
« Anleitung » et « Übersicht » (compte par formules si les quantités minimales sont atteintes). Modifier,
enregistrer, téléverser dans `redaktion/` (le nom commence par `ncwiki-wortliste`) : `wortliste-einlesen.yml`
vérifie le fichier avec `scripts/wortliste.py` et ouvre une pull request avec rapport (nouveau / supprimé /
remarques). **En cas d'erreur**, rien n'est repris et aucune pull request n'est ouverte ; l'exécution devient
rouge et son résumé nomme chaque erreur avec feuille et ligne (trop peu de mots, mot en double,
forme féminine ou masculine d'une profession manquante, caractères `< > & { }`). Quantités minimales : 15 noms isolés ; au moins 5 champs professionnels avec au
moins 3 professions chacun ; au moins 3 types de maladies et 15 maladies ; au moins 15 caractéristiques en
minuscules. L'Excel remplace la liste **entière** (instantané) ; si elle repose sur un état plus ancien, le
rapport avertit. Seuls les blocs de mots sont remplacés – le commentaire explicatif, les groupes d'âge et les
modèles de questions restent. Un nouveau champ ou type naît en saisissant un nouveau nom (court, minuscules,
sans espace ; « Technik und Bau » donnerait un NOUVEAU champ `technik_und_bau`, donc utiliser la liste de
choix). En local : `python3 scripts/wortliste.py ausgeben` ou `einlesen FICHIER [--probe]` ; après des
modifications du script `python3 scripts/wortliste-pruefen.py`.

### Générateur de figures

Pas de fichier de données, libellés dans `i18n` (préfixe `fig_`). Chaque **série** tire
d'abord son style (angles, dentelure, taille, construction libre/moyeu/bandes), les 18
figures le suivent – sinon toutes les séries se ressembleraient. Trois **niveaux de
difficulté** (choix dans le générateur d'apprentissage, `STUFEN` et `serienstil` dans le
script) : « moyenne » est l'état mesuré sur les vraies séries, « facile » prend des
contours marquants et des champs de tailles inégales, « difficile » des galets lisses aux
champs presque égaux. Les niveaux sont mesurés sur ces grandeurs, pas étalonnés sur des
personnes. (Les faits ont les mêmes trois niveaux, sans listes de mots propres : noms,
écart d'âge, diagnostics par groupe et distracteurs – tableau dans `fakten-generator.html`.)
Mesurer plutôt qu'estimer :
`python3 scripts/figuren-vergleichen.py 30 [--original <PDF>] [--stufe=leicht|schwer]` (nécessite
`pymupdf numpy scipy pillow` ; le PDF d'exemple officiel de swissuniversities n'est pas
dans le dépôt). Avant de toucher au dessin, lire l'en-tête de commentaires de
`layouts/partials/bausteine/figuren-generator.html` – les erreurs passées y figurent
(identifiants de clip en double, champs qui se fragmentent, contours lissés séparément,
lettres au centre de gravité, logo mesuré comme figure).

### Page Alpha

`content/de/alpha/` est l'établi des nouvelles fonctions : protégée par mot de passe, liée
nulle part, dans les trois langues (`content/de|fr|it/alpha/`). Une section par fonction, qui dit ce qu'il faut
évaluer. Une fois validée, le bloc passe sur la vraie page.
Actuellement : les générateurs « Objets dans l'espace » et test de concentration. Les fonctions validées disparaissent d'ici ; leurs vérifications tournent sur la vraie page (outils d'évaluation et laboratoire caméra sur « Simulations de test », générateur d'exercices sur « Figures & faits »).

**Générateur Objets dans l'espace** (bloc `raum-generator`, `layouts/partials/bausteine/raum-generator.html`,
script `assets/js/bausteine/raum-generator.js`) : génère des exercices avec un cube de verre sur trois niveaux
(`STUFEN` dans le script). Treize types (`BAUARTEN`) : petites pièces dispersées (`KLEIN` : vis, seringue, os …, dont
on vérifie par calcul qu'elles ne se touchent jamais), objets entiers (`GEGENSTAENDE`), arbre vasculaire, fils, blocs
de construction, cubes à lettres, billes de métal et formes libres. L'angle de vue, le verre, les gris et le
remplissage du cube ont été mesurés sur nos séries (décembre 2026, 219 images) ; niveaux de gris uniquement.
- **Réponses :** on tire d'abord cinq suites de mouvements menant à cinq positions différentes, puis on tire au
  sort celle qui est juste. Jamais l'inverse : si l'on construit les fausses à partir de la bonne, celle-ci se
  trahit par ses points communs (auparavant 60 % de réussite sans les images, au hasard 20 %).
- **Objet :** la position la plus lisible parmi plusieurs positions au hasard, puis ajusté exactement au cube. Si
  une mauvaise réponse semble identique à la bonne par symétrie, un nouvel objet est tiré.
- **Code** sur la feuille = valeur de départ et niveau, recrée le même jeu. Modifier l'ordre des tirages, les types
  ou les niveaux rend les anciens codes invalides.
- **Images :** shader WebGL maison sans bibliothèque 3D, dessinées en double taille puis réduites ; plus
  grossières automatiquement sur les appareils lents.
- **Flèches** comme dans les instructions du cahier : → la face gauche vient devant, ← la droite, ↓ celle du haut,
  ↑ celle du bas.

Vérification : `scripts/raum-generator-pruefen.mjs` (aussi la nuit dans le banc d'essai).

**Générateur de tests de concentration** (bloc `konztest-generator`, `layouts/partials/bausteine/konztest-generator.html`,
script `assets/js/bausteine/konztest-generator.js`) : génère un test de concentration à partir d'une famille de
signes et d'une règle (`FAMILIEN` dans le script : drapeaux, colonnes, balances, escaliers, maisons, trois à cinq règles
chacune ; textes des règles `kg_regel_…` dans `i18n`). **Volontairement aucun signe de l'outil de mise en forme
privé** – de nouvelles familles seulement si elles n'y existent pas. Deux types de règles : le signe
seul (`ziel`) ou avec le signe suivant à droite (`paar`, dans trois tests sur quatre – comme 17 de nos 23 tests de
concentration ; le dernier signe d'une ligne n'est alors jamais une cible). Chaque ligne contient exactement 10 cibles
(comme nos séries) ; un code sur la feuille recrée le même test. Sur ordinateur, une ligne tient en largeur ; sur
tablette et téléphone, elle est coupée (20 ou 10 signes), le décompte reste le même. Imprimé : instructions avec ligne d'exemple, page de test dans la
grille des vrais tests de concentration en magenta, feuille de solutions avec cases – « Évaluer le test de
concentration » lit ce PDF comme test personnel. Chaque signe doit être une seule tache, centrée dans le champ
(l'outil caméra trouve les colonnes par le centre des signes). Vérification : `scripts/konztest-generator-pruefen.mjs`
(aussi la nuit dans le banc d'essai).

### Évaluer la feuille de réponses

Une photo de la feuille de réponses remplie d'une simulation est lue dans le navigateur et
comparée aux solutions – la photo ne quitte pas l'appareil. Le procédé est celui de l'outil
de formatage (`werkzeug/auswertung.py`), transposé en JavaScript
(`layouts/partials/bausteine/antwortbogen-auswertung.html`, lire le commentaire d'en-tête ; les scripts de tous ces blocs se trouvent sous le même nom dans `assets/js/bausteine/*.js` ;
le commun – image, chargement, PDF, caméra en direct – est dans `bausteine/bild-lesen.html`).
La **caméra en direct** cherche les quatre coins noirs dès le viseur et déclenche seule dès que
la feuille ne bouge plus ; sinon reste « Prendre une photo » (appli caméra). Au déclenchement,
elle prend une vraie photo là où le navigateur le permet (Chrome sur Android) ; sinon (iPhone,
Firefox …) jusqu'à cinq images vidéo en 2,5 s au plus, alignées entre elles (tuiles, transformation
affine) puis moyennées – moins de bruit, les traits de crayon fins restent (`stapeln` dans
`bild-lesen.html` ; testé dans `antwortbogen-pruefen.mjs`). L'image du résultat montre par défaut
une **vue scan** (redressée, papier blanc, `scan` dans `bild-lesen.html`) ; « Afficher la photo
originale » bascule sur la photo. La lecture se fait toujours dans l'image originale.
Toutes les simulations depuis 2022 ont la même feuille. Les solutions sont dans
`data/antwortbogen.yaml` et ne se modifient **pas à la main** : pour une nouvelle
simulation, téléverser le PDF des solutions comme d'habitude, l'inscrire dans
`scripts/antwortbogen-loesungen.py` et lancer `python3 scripts/antwortbogen-loesungen.py
--schreiben` (s'arrête s'il ne trouve pas exactement 144 solutions). Pour les simulations qui
ne sont pas sur le site, il y a « Eigener Lösungsschlüssel » : le PDF des solutions de l'outil
(ou une photo de la page de la grille de correction) est lu comme une feuille remplie, les
cases noires sont les solutions ; les lignes sans case ne comptent pas. Les générateurs (figures, faits, objets dans l'espace) impriment eux aussi la feuille de réponses et la grille de correction dans ce grand format (`grosserBogen` dans `bausteine/ems-heft.html`, mesures de `ems.typ` ; jusqu'à 18 exercices, sinon la petite feuille) – on remplit la colonne du sous-test, et la grille du set se téléverse ici. Si un tel PDF ne contient qu'une courte liste (le tableau d'une seule série, « 1 B … 18 D »), la feuille qui suit prime – sinon la série atterrirait dans la colonne « Muster zuordnen ». **Série d'exercices (une colonne)** : choisir le sous-test et la série, seule la colonne de ce sous-test est évaluée. Les solutions sont dans `data/uebungsserien-loesungen.yaml` (seules celles de la langue de la page sont intégrées), générées par `python3 scripts/loesungen-vereinheitlichen.py <dossier> --nur-daten` à partir des PDF des solutions, **jamais à la main**. Les PDF sont ouverts
par pdf.js depuis `static/vendor/pdfjs/` (volontairement pas depuis un CDN : rien ne doit
quitter l'appareil ; pour mettre à jour, remplacer les deux `.mjs` du paquet npm
`pdfjs-dist`). À l'AMS, on marque **au crayon, un trait oblique par case** (consigne en
haut de la feuille), pas avec des croix. La lecture mesure donc une obscurité graduée au lieu
de « encre oui/non », avec des seuils tirés de la photo elle-même (bruit de fond) – volontairement
autrement que dans l'outil de mise en forme, où un trait de crayon fin disparaissait souvent.
Après une modification
de la lecture : `python3 scripts/antwortbogen-testbilder.py /tmp/ab` (photos de test aux
traits de crayon connus) puis `node scripts/antwortbogen-pruefen.mjs /tmp/ab`.

### Évaluer le test de concentration

Comme la feuille de réponses, mais selon le procédé de `werkzeug/konztest_auswertung.py` : la
feuille n'a pas de marques de repérage, la grille des 1600 signes sert elle-même de repère
(taches magenta → grille → position par la ressemblance des signes identiques → transformation
→ encre par signe). Comptage selon la consigne : justes moins faux moins signes cibles omis
avant le dernier signe marqué (valeur brute) ; une barre violette montre ce dernier. Toucher l'image inverse une marque.
Encre par signe : de combien c'est plus sombre que le papier juste à côté (les ombres ne gênent donc
pas), moins ce que le même signe sans marque a au même endroit. Le seuil « marqué » se déduit de chaque
image ; si les traits ne ressortent pas nettement (trop de cas douteux, reflet), la page demande une
nouvelle photo au lieu d'un résultat incertain. Partial
`layouts/partials/bausteine/konztest-auswertung.html`. Grille, position et solution de tous les
tests de concentration du site avec feuille de solutions dans `data/konztest.yaml`, généré par
`python3 scripts/konztest-loesungen.py --schreiben` : dessiner la page du test, trouver les
40 × 40 signes comme taches, regrouper les signes identiques en classes ; dans la feuille de
solutions, chercher les cases remplies et les poser sur la grille. Contrôles : 40 × 40 trouvés,
solution univoque, « 10 par ligne » là où c'est prescrit, et l'épreuve de la règle (chaque
règle ne dépend que du signe et d'un voisin). Un nouveau test va dans la liste `KONZTESTS` du
script, son numéro en français et en italien dans `NUMMERN` (les séries françaises 2025 sont
décalées d'une unité : FR S02 = DE S03 ; le script compare chaque feuille à l'allemande).
Absents : simulations 2024 et 2025 (pas de feuille de solutions
sur le site), 2025 S18 (les signes se touchent), 2021 S03 (cases posées à la main, pas univoques), 2022 S02 (signes imprimés en
noir – un test de concentration a toujours les signes en couleur ; la page refuse les tests
chargés imprimés en noir). **Propre test :** dans la
liste, « Propre test de concentration », charger l'énoncé et la feuille de solutions en PDF (un
ou deux fichiers) ; le bloc `konztest-lesen.html` les lit avec le même procédé dans le
navigateur et les garde en mémoire. Si le procédé change, adapter les deux –
`scripts/konztest-pruefen.mjs` compare navigateur et script sur des PDF du site. Vérifier :
`python3 scripts/konztest-testbilder.py /tmp/kt` puis `node scripts/konztest-pruefen.mjs /tmp/kt`
(depuis le dossier du dépôt).

---

## 12. Espace membres

`content/<langue>/mitglieder/` – pas dans le menu, chiffré par mot de passe à la
publication (StatiCrypt, `scripts/encrypt-protected-pages.mjs`).

### Ce que la protection apporte

Elle tient à l'écart moteurs de recherche et visites fortuites, mais **n'est pas un
login** : un mot de passe commun ; la page chiffrée est publique et peut être attaquée
hors ligne ; **les PDF liés ne sont pas protégés** (qui connaît l'adresse peut les
télécharger). Donc seulement de l'interne sans risque – pas de données personnelles,
relevés bancaires, candidatures.

### Nouvelle page protégée

Comme toute page, plus `geschuetzt: true` dans l'en-tête (dans les trois langues). Cela
met `noindex`, retire la page de la recherche, du sitemap et du RSS et la chiffre. Liste de
PDF : `download_ordner: "downloads/mitglieder"`.

### Mot de passe

- Valable **deux heures** après le dernier accès, pour toutes les pages membres et langues
  (`MERKDAUER_MINUTEN` dans `scripts/passwort-vorlage.html`). Le navigateur garde une
  valeur de contrôle salée, pas le mot de passe. Se déconnecter : ajouter
  `?staticrypt_logout` à l'adresse.
- **Changer :** *Settings → Secrets and variables → Actions →* `MITGLIEDER_PASSWORT` →
  nouveau mot de passe (au moins 16 caractères aléatoires) → puis *Actions → Deploy Hugo
  site to GitHub Pages → Run workflow*. Nouveau mot de passe dans le gestionnaire et aux
  membres. Le `SALZ` du script reste.
- **Construction rouge avec « Kein Passwort gesetzt » :** le secret manque – la
  construction s'arrête volontairement au lieu de publier en clair. Pour les pull requests,
  seulement un avertissement.
- En local : `npm run build && STATICRYPT_PASSWORD='test' npm run schuetzen`, résultat dans
  `public/mitglieder/`.

---

## 13. Formulaires

Le site n'a pas de serveur ; les formulaires passent par **Formhook** (formhook.app, données
chez Hetzner en Allemagne, offre gratuite : 5 formulaires, 250 envois par mois). Les adresses
se trouvent dans **`data/formulare.yaml`** – une nouvelle adresse se saisit uniquement là.

| Formulaire | Où | Formulaire Formhook | va à | Fichier |
| --- | --- | --- | --- | --- |
| Contact | `/fr/kontakt/` | « Kontakt » | PR | `layouts/partials/contact-form.html` |
| S'engager (inscription) | `/fr/ueber-uns/mitmachen/` | « Mitmachen » | présidence | `layouts/partials/mitmachen-form.html` |
| Témoignage | `/fr/ems/erfahrungsberichte/bericht-einreichen/` | « Erfahrungsbericht » | IT | `layouts/partials/experience-form.html` |
| Signaler une erreur | séries d'exercices (aperçu et sous-pages) | « Fehler melden » | QK | `layouts/partials/report-error-general.html` |
| Demande de sponsoring | `/fr/unterstuetzer-innen/sponsoren/` | « Sponsoring » | finances | `layouts/partials/sponsoring-form.html` |

**Qui reçoit quoi :** Formhook envoie chaque soumission par e-mail à l'adresse du compte
(Gmail de l'association). L'offre gratuite ne permet pas une adresse par formulaire ; des
filtres Gmail selon le nom du formulaire transfèrent à la personne responsable. Dans
Formhook, pour chaque formulaire : notification par e-mail activée, « Origines autorisées »
`https://kroeppster.github.io`, `https://nc-wiki.ch`, `https://www.nc-wiki.ch`, Turnstile
désactivé (sinon un script de Cloudflare se charge chez tous les visiteurs). Formhook ne
supprime jamais rien de lui-même : supprimer de temps en temps les soumissions traitées
dans le tableau de bord.

**Protection anti-spam :** chaque formulaire a un champ `_gotcha` invisible pour les humains.
Si un robot le remplit, le site n'envoie rien mais affiche « Merci ».

**Les témoignages arrivent par e-mail :** chaque soumission avec tous les champs, plus
`dateiname` (chemin dans le dépôt, dans le dossier de la langue du formulaire) et
`dateiinhalt` (le fichier prêt, avec les intertitres de cette langue). Vérifier le
témoignage, puis le créer : dans l'éditeur web sous « Témoignages » de la langue, une
nouvelle entrée avec les champs de l'e-mail, ou sur GitHub avec « Add file » sous le chemin
de `dateiname` et le contenu de `dateiinhalt`. Qui choisit « Avant » comme année n'a pas
d'entrée `jahr:` – sans année, le témoignage n'apparaît pas dans l'aperçu : demander et
compléter. Rien n'est public avant la création.

L'envoi en arrière-plan est assuré par `layouts/partials/formular-senden.html` (contact,
s'engager, sponsoring), un script dans `experience-form.html` et un dans
`layouts/partials/footer.html` (formulaires avec la classe `report-error`). Un nouveau
formulaire à un nouvel endroit relève du développement ; compléter ensuite la déclaration
de protection des données (section formulaires) et `scripts/verhalten-pruefen.mjs`.

---
## 14. Réglages dans hugo.toml

Sous `[params]` :

| Champ | Effet |
| --- | --- |
| `ems_exam_date = '2027-07-09T08:00:00+02:00'` | cible du compte à rebours de l'accueil (fuseau obligatoire). Une fois la date passée, le compte à rebours disparaît et la construction avertit jusqu'à ce que la prochaine date soit saisie. Le texte au-dessus du compte à rebours reprend la date d'ici : s'il contient `{datum}` (classeur, page d'accueil, « Compte à rebours »), elle y est insérée en toutes lettres. La frise, les Q&R et la page « AMS » citent la date séparément – à adapter à la main. |
| `google_analytics_id` | Google Analytics ; vide = désactivé |
| `google_site_verification` | validation pour la Google Search Console (sur la page d'accueil) ; vide = aucune |
| `social_instagram`, `social_discord`, `social_linkedin` | boutons du pied de page ; vide = pas de bouton |
| `hinweis_fenster` | fenêtre lors de la première visite (texte : `alpha_notice_…` dans `i18n`) ; `false` = désactivée, `true` = s'affiche une fois par navigateur |
| `newsletter_url` | interrupteur de la newsletter : vide = masquée (pas de bloc dans le pied de page, pas de bouton sur la page d'accueil, pages newsletter absentes de la recherche et du sitemap) ; rempli (par ex. `'/newsletter-einschreiben/'`) = en ligne. Voir `docs/NEWSLETTER-BREVO.md` |

Google Analytics ne se charge **que** si « Accepter » a été choisi dans la bannière cookies.
Le lien « Paramètres des cookies » sous « Mentions légales » rouvre la bannière ; « Refuser »
coupe Analytics aussitôt et supprime ses cookies (lien affiché seulement avec
`google_analytics_id`).
Textes de la bannière : `i18n`, préfixe `cookie_`.

### llms.txt pour les assistants IA

`/llms.txt` et `/llms-full.txt` (ainsi que `/fr/…` et `/it/…`) décrivent le site pour les
assistants IA comme ChatGPT, Claude ou Perplexity (proposition de llmstxt.org, pas une norme
établie ; il n'est pas confirmé que les grands fournisseurs lisent le fichier). Hugo les
reconstruit à chaque publication, **rien à maintenir à la main** : `llms.txt` = brève
description et toutes les pages publiques avec la description de leur en-tête, `llms-full.txt` =
le texte complet de toutes les pages publiques, plus les questions fréquentes et les données des
universités tirées de `data/`. Introduction = texte d'accueil de la page d'accueil. Textes fixes :
`i18n`, préfixe `llms_`. Modèles : `layouts/index.llms.txt`, `layouts/index.llmsfull.txt`, choix
et ordre des pages `layouts/partials/llms/seiten.html` ; activé dans `hugo.toml` (`[outputs]`).
Les pages protégées, `noindex` et les pages newsletter masquées en sont absentes, comme dans le
sitemap. `scripts/ausgabe-pruefen.py` vérifie avant chaque publication que tous les liens sont
valides. Pleinement utile seulement après le passage à nc-wiki.ch (on cherche
`nc-wiki.ch/llms.txt`).

---

## 15. Textes fixes (i18n)

`i18n/de.yaml`, `fr.yaml`, `it.yaml` contiennent tous les textes qui n'appartiennent pas à
une page : boutons, formulaires, bannière cookies, annonces, libellés. À gauche la clé, à
droite le texte ; **les trois fichiers ont les mêmes clés**. Toujours modifier un texte
dans les trois fichiers. Une nouvelle clé n'agit que si elle est utilisée dans `layouts/`.

---

## 16. Design : couleurs, police, logo, liste des sections

### Couleurs

Tout dans `assets/css/style.css`, en haut sous forme de variables. Il y a **deux
palettes** : `:root{…}` (claire) et `:root[data-theme="dark"]{…}` (sombre) – toujours
modifier une couleur dans les deux.

- `--color-signal` est la couleur des liens et de la marque, `--color-btn-bg` le fond des
  boutons pleins. En mode sombre elles diffèrent volontairement (lien clair, mais assez de
  contraste pour le texte blanc des boutons) – adapter les deux.
- `--cta-from`/`--cta-to` et `--color-avatar-0…5` n'existent qu'en clair, car du texte blanc
  s'y pose – ne jamais les rendre trop clairs.
- Profondeur : `--shadow-sm|md|lg`, `--glow-*`, `--band-*`, `--color-section-alt`. Les ombres
  sont plus fortes en mode sombre.
- Avant tout changement de couleur, vérifier le contraste (« WCAG contrast checker ») :
  texte 4.5 : 1, grands titres 3 : 1, dans les deux modes.

### Police

**Poppins** (titres) et **Inter** (texte), servies depuis `static/fonts/` (pas chargées chez
Google – protection des données). Licence : SIL Open Font License, le texte se trouve dans
`static/fonts/OFL.txt` et doit accompagner les fichiers. Remplacer : déposer le `.woff2` là **et** adapter le bloc
`@font-face` ainsi que `--font-display`/`--font-body`, et les trois lignes
`rel="preload"` dans `layouts/partials/head.html` (sinon la page saute au changement de
police).

### Logo et favicon

Logo : `static/images/logo.webp` (en-tête, hero, bande de marque ; 28 Ko, généré à partir
du fichier source `logo.svg`, trop lourd à afficher avec 214 Ko). Il est dessiné en foncé et
devient blanc par filtre en mode sombre et dans la bande sombre (`--logo-filter`,
`.brand-band-logo`). Un nouveau logo multicolore a besoin d'une solution propre. Le favicon
(`static/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`) n'est pas généré
automatiquement – avec un nouveau logo, le refaire avec un outil d'image ou de favicon et le
téléverser sous les mêmes noms.

### Liste des sections (« Sur cette page »)

Naît automatiquement des intertitres `##` (à partir de deux) et des titres venant de
modèles (pages Uniguide, Q&R, mode simulation, encadré des téléchargements). Hugo la remplit
dès la construction (`layouts/partials/abschnitte.html`) pour que rien ne saute après le
chargement ; un nouveau titre de modèle a besoin pour cela d'un `id` et doit être généré à
l'avance dans `single.html`/`list.html` (voir `vorlagen-html`). Dès 1100 px à droite du texte,
en dessous repliée au-dessus du texte. Code : `layouts/partials/seiten-uebersicht.html`,
grille `.seite-raster`/`.mit-liste` dans `single.html`/`list.html`, libellé
`auf_dieser_seite`. Ne pas revenir à : bloc entre titre et texte, barre qui n'apparaît qu'au
défilement, rangée horizontale défilante. Le script attend `DOMContentLoaded`, reconstruit la
liste à partir de tous les titres, prend sa place dans la marge (`--rand-ausbruch`) et a
besoin de `--sprung-abstand`/`--kopf-hoehe` pour que les ancres ne finissent pas sous
l'en-tête.

---

## 17. Supprimer toute une rubrique

- Supprimer `_index.md` et toutes les pages en dessous, **dans les trois langues**. L'entrée
  de menu disparaît avec.
- La construction reste rouge tant que des liens pointent vers la rubrique – adapter ces
  endroits.
- PDF et images sous `assets/` ou `static/` ne sont pas supprimés avec.
- Alternative dans le classeur : marquer le titre et tous les textes avec `!Supprimer!`.

---

## 18. Automatisations (GitHub Actions)

| Workflow | Quand | Quoi |
| --- | --- | --- |
| `hugo.yml` | chaque modification de `main`, chaque pull request | construire, espaces insécables (`scripts/typografie.mjs` : FR avant ! ? : ;, DE dans « z. B. », dates, CHF), recherche (Pagefind), vérifier les liens internes (bloque), chiffrer l'espace membres, définir les titres des PDF (`scripts/pdf-angaben.py`), vérifier le site terminé (`scripts/ausgabe-pruefen.py` : adresses sans chemin du projet, titre/description/h1/langue, pages protégées chiffrées et nulle part en clair ; bloque), publier (seulement `main`) |
| `links-extern.yml` | une fois par semaine, à la main (*Run workflow*) | vérifier les liens vers d'autres sites ; rouge si l'un est cassé (ne change rien au site) |
| `pruefstand.yml` | chaque nuit, à la main (*Run workflow*) | construire et parcourir le site dans un navigateur (`scripts/verhalten-pruefen.mjs`, `seiten-pruefen.mjs`, `antwortbogen-pruefen.mjs`, `konztest-pruefen.mjs`) ; rouge si quelque chose ne fait pas ce qu'il doit (ne change rien au site) |
| `textmappen.yml` | chaque modification de `main` | classeurs récents dans la release « Textmappen » |
| `texte-einlesen.yml` | classeur téléversé dans `redaktion/` | lire, construire à l'essai, pull request avec rapport |
| `wortliste-einlesen.yml` | `ncwiki-wortliste*.xlsx` téléversé dans `redaktion/` | vérifier, lire, construire à l'essai, pull request avec rapport ; en cas d'erreur pas de pull request, exécution rouge |
| `neue-saison.yml` | à la main (*Run workflow*) | changement de saison en pull request |

Une construction ratée ne met pas le site hors ligne ; la dernière bonne version reste.
Version de Hugo : fixée dans `hugo.yml` – en l'augmentant, tester aussi en local.

---

## 19. Vérifier le site

**Sans ordinateur à soi :** le déroulement « Prüfstand » construit le site chaque nuit et
le parcourt dans un navigateur (mode sombre, choix de langue, recherche, formulaires, mode
simulation, outils d'évaluation). S'il est rouge, le journal de l'étape rouge contient une
ligne avec « FEHLT ». Le lancer à la main : *Actions → Prüfstand → Run workflow*.
« Externe Links prüfen » vérifie une fois par semaine tous les liens vers d'autres sites ;
s'il est rouge, il indique le lien mort et la page où il se trouve. La suite ne concerne
que le travail sur son propre ordinateur.

La construction vérifie elle-même les liens internes et le site terminé (`scripts/ausgabe-pruefen.py`,
voir l'en-tête du fichier). Il existe en plus des scripts de
vérification (en local, avec le site construit sous `public/`) :

```bash
npm run build
npx http-server public -p 8099 -s &
BREITEN=1280,768,390 MODI=light,dark node scripts/seiten-pruefen.mjs  # mise en page, contraste, images
python3 scripts/struktur-pruefen.py                                  # doublons, pages inaccessibles, liens morts
python3 scripts/ausgabe-pruefen.py public                            # adresses, titres, h1, langue (comme la construction)
npx pagefind --site public && node scripts/verhalten-pruefen.mjs     # utilisation, formulaires (Formhook intercepté)
node scripts/fakten-generator-pruefen.mjs                            # 150 sets + PDF
node scripts/fakten-generator-sprachen-pruefen.mjs                    # sets FR/IT + impression
node scripts/figuren-generator-pruefen.mjs                           # 12 sets + PDF
node scripts/raum-generator-pruefen.mjs                              # Objets dans l'espace : flèches, solutions, impression
python3 scripts/antwortbogen-testbilder.py /tmp/ab && node scripts/antwortbogen-pruefen.mjs /tmp/ab  # photos de feuilles
python3 scripts/konztest-testbilder.py /tmp/kt && node scripts/konztest-pruefen.mjs /tmp/kt              # photos du test de concentration
ADRESSE=http://127.0.0.1:8123/fr node scripts/antwortbogen-pruefen.mjs /tmp/ab        # (fr/it : mêmes vérifications)
python3 scripts/texte-mappe-pruefen.py                               # classeurs
python3 scripts/wortliste-pruefen.py                                 # liste de mots (Excel)
node scripts/editor-rundlauf.mjs                                     # éditeur web
```

Autre port : `ADRESSE=http://127.0.0.1:8123` devant. Attendu : exactement 15 pages
inaccessibles (espace membres, Alpha et les trois pages « Inscription confirmée » ; si la
newsletter est masquée, `newsletter_url` vide, s'y ajoutent les six pages
« S'inscrire »/« Se désinscrire », soit 21). Tester d'abord une nouvelle vérification sur une
vraie erreur connue et supprimer les fausses alertes – sinon plus personne ne la lit.

---

## 20. Services tiers et accès

| Service | Pour quoi |
| --- | --- |
| GitHub Pages / Actions | hébergement et automatisation. Passage à `www.nc-wiki.ch` : préparé, étape par étape dans `docs/DOMAIN-UMZUG.md` (en allemand). |
| Domaine `nc-wiki.ch` | Enregistré chez **Hostpoint**, DNS (serveurs de noms) chez **Servertown** – modifier donc les entrées DNS (site, Brevo, mail) chez Servertown, pas dans le panneau Hostpoint. Entrées Brevo (DKIM, DMARC) depuis décembre 2026 ; ne rien y supprimer. |
| Formhook | formulaires ([13](#13-formulaires)) |
| Pages CMS | éditeur web ([4](#4-éditeur-web-pages-cms-en-détail)) |
| Pagefind | recherche, tourne entièrement dans le navigateur |
| Google Analytics | seulement après consentement |
| Instagram, Discord | simples liens |

**Les accès n'ont jamais leur place dans le dépôt** – même les fichiers supprimés restent
lisibles dans l'historique. Ils vont dans un gestionnaire de mots de passe commun de
l'association, au minimum : owners/admins du dépôt, `MITGLIEDER_PASSWORT`, login Formhook
(quel formulaire pour quoi, filtres Gmail de transfert), admins
d'Instagram/Discord, registraire et accès du domaine `nc-wiki.ch`, la boîte
`sponsoring@nc-wiki.ch`.

---

## 21. Où s'arrête le simple remplissage ?

**À faire soi-même :** tout ce qui se décrit comme « mettre le champ X du fichier Y à la
valeur Z », où Y est l'un des fichiers cités ici.

**Demander de l'aide** (quelqu'un qui connaît Hugo/le web ou un assistant IA avec accès au
dépôt) :

- nouvelle sorte de page, section, formulaire ou élément interactif ;
- modifications sous `layouts/`, `assets/css/` ou `.github/workflows/` ;
- nouvelle police, nouveau favicon ;
- tout ce qui touche plusieurs endroits à la fois (variables de couleur,
  `data/testablauf.yaml`, `data/subtests.yaml`).
