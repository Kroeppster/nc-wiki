---
title: "Alpha – fonctions en test"
geschuetzt: true
# Kein RSS-Feed (siehe content/fr/mitglieder/_index.md).
outputs: ["html"]
---

Cette page **ne fait pas partie du site public**. On y trouve de nouvelles
fonctions tant qu'elles ne sont pas encore validées – pour les essayer, les
pousser dans leurs retranchements et les évaluer avant qu'elles n'arrivent sur
une vraie page.

Elle est protégée par le même mot de passe que l'espace membres, n'est liée
dans aucun menu, ne figure pas dans le plan du site et n'est pas trouvée par
la recherche. Les moteurs de recherche reçoivent en plus un `noindex`.

*Ce qui figure ici peut disparaître ou changer à tout moment.*

## Générateur d'exercices (mémorisation de figures et faits)

Tire de nouveaux sets pour « Mémorisation de figures » (18 figures) et
« Mémorisation de faits » (15 patient·e·s, 18 questions) – séparément ou les deux
ensemble comme le jour du test : d'abord mémoriser les deux, puis la phase
intermédiaire, puis répondre aux deux. Les cases à cocher permettent de choisir
ce qu'on exerce ; les durées s'adaptent au jour du test.

À évaluer : **difficulté et réalisme.** Les figures sont-elles assez
différentes pour être mémorisées en quatre minutes – et les séries se
distinguent-elles assez les unes des autres ? Les noms, professions,
caractéristiques et diagnostics sonnent-ils comme dans un vrai cahier de test,
et les questions sont-elles claires ? En français en particulier : les
accords (« la patiente nerveuse », « l'avocate ») et les tournures des
questions sont-ils corrects ? Et à l'impression : la feuille de réponses et
le corrigé ressemblent-ils à ceux du cahier de test ?

```baustein
lern-generator
```

## Objets dans l'espace (générateur)

Génère de nouveaux exercices pour « Objets dans l'espace » : un cube transparent
contenant un objet, à gauche la position de départ, à droite après deux
mouvements, avec cinq combinaisons de flèches dont une seule est juste. Les
images sont créées directement dans le navigateur, chaque jeu est nouveau. Des
objets réels (marteau, chaise, tasse, clé, champignon, locomotive, avion,
cactus, clé plate), des blocs de construction, des cubes à lettres et des
billes de métal, ainsi que des formes libres (tube, cristal à pointes, anneaux
entrelacés, molécule, blocs, éclaboussure) – en gris comme dans le cahier ou
en chrome, laiton, bois, pierre et laque de couleur. Trois niveaux : « facile »
avec des formes bien reconnaissables et des mauvaises réponses simples,
« difficile » avec des mauvaises réponses proches de la bonne. À
l'écran avec chronomètre et évaluation, imprimé comme une série d'exercices
avec feuille de réponses et solutions.

À évaluer : **les exercices sont-ils faisables et réalistes ?** Voit-on assez
bien l'objet pour reconnaître sa position ? Les exercices sont-ils trop faciles
ou trop difficiles par rapport à nos séries ? La solution est-elle toujours
juste – et y a-t-il des exercices où deux réponses semblent identiques ?

```baustein
raum-generator
```

## Évaluer une feuille de réponses

Qui a résolu une simulation de test à la maison sur papier photographie la
feuille de réponses et obtient ses points par sous-test – sans comparer à la
main les 144 solutions. La lecture se fait
directement dans le navigateur : la photo ne quitte pas
l'appareil. Fonctionne pour les simulations de test 2022 à 2026, qui ont
toutes la même feuille de réponses – et pour toute autre simulation avec la même
feuille : sous « Propre grille de correction », choisir le PDF du corrigé
(avec la feuille de réponses dont les bonnes cases sont noircies).
« Caméra en direct » cherche les quatre coins noirs déjà dans le viseur et
déclenche toute seule dès que la feuille est immobile dans l'image ;
« Prendre une photo » ouvre l'appareil photo du téléphone, « Choisir une image
ou un PDF » prend une photo ou un scan existant.

À évaluer surtout : **est-ce que ça marche avec de vraies photos de
téléphone** – de travers, à l'ombre, au crayon dur ou tendre, avec des traits
gommés (on marque comme demandé en haut de la feuille : un trait oblique par
case) ? Les marques lues sont-elles correctes ? Les lignes
incertaines (en orange) sont-elles marquées de façon sensée, et faciles à
corriger ? La page lit-elle correctement un test de concentration personnel ?
Et : les indications sont-elles compréhensibles quand une photo
ne convient pas ?

```baustein
antwortbogen-auswertung
```

## Évaluer le test de concentration

La même chose pour le test de concentration : photo (ou caméra en direct,
scan, PDF) de la feuille travaillée, comptée selon la règle de la consigne –
marques correctes moins marques fausses moins signes cibles omis avant le
dernier signe marqué. La feuille n'a pas de coins noirs ; c'est la grille des
1600 signes elle-même qui sert de repère.
On peut choisir tous les tests de concentration du site avec corrigé
(simulations de test 2022, 2023, 2026 et séries d'exercices) – ou un test
personnel : charger l'exercice et le corrigé en PDF.

À évaluer : **est-ce que ça marche avec de vraies photos et différents
stylos ?** Les signes barrés, entourés ou à peine touchés sont-ils bien
reconnus ? Une marque mal lue se corrige-t-elle facilement d'un toucher ?

```baustein
konztest-auswertung
```
