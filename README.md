# Calcul posé CM2

Application web d'entraînement au calcul posé (CM2), construite sur le modèle de « Calcul mental CM2 » (même architecture, mêmes écrans, même espace enseignant protégé), à partir de la progression, du mémo des leçons et du manuel d'exercices de la classe.

- **S'entraîner** : soustraction : l'élève choisit sa méthode, et la correction montre aussi l'autre (« Voir aussi »). Virgule du résultat : encoche jaune bien visible, où que l'on tape « , » sur la ligne. l'élève pose et effectue une opération **case par case** sur un quadrillage (un chiffre par carreau, colonnes et virgules alignées), retenues comprises. Clavier (chiffres, virgule, flèches, Tab, Entrée) ou pavé numérique à l'écran. *Vérifier* : la case où l'erreur commence est entourée en rouge (les cases justes avant elle en vert), avec un indice qui ne donne jamais la réponse. *Correction pas à pas* : chaque étape du calcul, expliquée. Série de 3 à 15 calculs, bilan.
- **En classe (TNI)** : deux activités. *Calculs posés* : **1, 2 ou 3 calculs projetés ensemble**, chacun avec ses propres réglages (opération, niveau, champ numérique, nombres, méthode…) ; raccourcis de différenciation : « même opération, niveaux 1 · 2 · 3 », « même opération, champs numériques croissants », « opérations différentes (+ · − ·  ×) ». On écrit dans le calcul actif (clic, ou boutons A B C) au clavier ou au pavé numérique (une rangée sous les calculs, cachée pendant la correction). La correction montre toutes les retenues (entourées) ; pour une soustraction, « Voir aussi » montre l'autre méthode. Touches : **Entrée** vérifier · **Espace** correction de tous les calculs, puis écran suivant · **C** correction · **P** étape suivante · **I** indice · **Page préc./suiv.** · **R** vidéos · **F** plein écran · **Échap** quitter. *QCM de révision* : une question par écran, réponses A B C D, réponse sur l'ardoise ; **Espace** montre la réponse et « À retenir », puis question suivante ; **← →**, **F**, **Échap**.
- **Apprendre** : 10 notions ; pour chacune : 1. Je retiens (vocabulaire, mémo, astuce), 2. Ma méthode (À retenir, **la méthode en images** : l'opération après chaque étape, l'étape en surbrillance, le calcul fait de tête dans une bulle ; conseils, erreurs fréquentes), 3. Exemple guidé (l'opération posée pas à pas, avec la bulle), 4. À toi de jouer (5 calculs, niveaux 1 → 3 ; « Terminer » ramène à l'accueil). Soustraction : les deux méthodes (emprunt/cassage et écart constant) sont illustrées. Les ressources (vidéo du manuel) sont sous chaque leçon. Textes : `public/js/content/lecons.js`.
- **Réviser** : QCM (vocabulaire → règle → calcul piège), une ou plusieurs notions, 6 à 20 questions, explication « À retenir » après chaque réponse, bilan. Banque : `public/js/content/qcm.js` (61 questions ; liste à valider : `QCM-a-valider.md`).
- **Ressources** : la vidéo du manuel sous chaque leçon (Apprendre), et l'accordéon « Nos ressources » en bas de l'accueil ; dans En classe, bouton Vidéos / touche **R**. Liens : `public/js/content/ressources.js`.
- **Espace enseignant** (#prof) : comme dans Calcul mental (voir plus bas).

Application 100 % statique, sans compte et sans envoi de données. Les polices (Andika, Playwrite FR Moderne) sont dans `public/fonts/` : aucun appel à Google.

## Réglages du générateur

| Réglage | Choix |
|---|---|
| Opération | addition · soustraction · multiplication · division |
| Niveau | 1 · 2 · 3 (définitions ci-dessous) |
| Champ numérique | < 10 · < 100 · < 1 000 · < 10 000 · < 100 000 · < 1 000 000 · < 1 000 000 000 (multiplication et division : < 1 000 000 au plus). Le début est toujours 0. Termes, facteurs, dividende : tous sous la borne. |
| Nombres | entiers · décimaux · entiers et décimaux (au moins un de chaque), un ou plusieurs choix |
| Décimales | 1, 2 ou 3 au plus : chaque décimal en a de 1 à n, au moins un en a exactement n. Jamais de zéro inutile. |
| Soustraction | cassage (emprunt) · écart constant |
| Multiplication | multiplicateur à 1, 2 ou 3 chiffres ; décalage par zéros écrits ou cases barrées |
| Division | diviseur à 1 chiffre (2 à 9) ; avec reste (entiers) ou division décimale (quotient exact, au plus 2 zéros ajoutés au dividende) |
| Retenues | à écrire (vérifiées) · facultatives |

Les choix impossibles avec les autres réglages sont **grisés** (ex. < 10 avec un multiplicateur à 2 chiffres) : l'application ne propose jamais de calcul absurde. Une série ne contient jamais deux fois le même calcul ; elle est reproductible par une graine (tests).

### Niveaux (vérifiés par les tests sur 10 000 calculs par réglage)
| | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|
| Addition | aucune retenue | au moins une retenue, jamais deux colonnes de suite | retenues en cascade (deux colonnes de suite ou plus) |
| Soustraction | aucune retenue | au moins une retenue, aucune ne traverse un zéro du haut | une retenue traverse un zéro du haut (9 000 − 4 276, 18 − 2,93) |
| Multiplication | aucune retenue dans les produits partiels | retenues, aucun zéro dans les facteurs | retenues, et un zéro dans un facteur (hors premier chiffre) ou des retenues en cascade dans la somme |
| Division | tous les restes intermédiaires sont nuls, 1er chiffre ≥ diviseur | restes intermédiaires non nuls, aucun zéro au quotient, 1er chiffre ≥ diviseur | zéro au quotient, ou 1er chiffre < diviseur (avec un reste intermédiaire) |

« Retenue » en multiplication = ce qui passe au chiffre suivant du multiplicande (5 × 9 = 45 s'écrit directement : pas de retenue).

### Mise en page (méthodes de la classe)
- Addition : retenues au-dessus. Décimaux : virgule du résultat placée d'abord ; **zéros utiles** (0,8 → 0,80, et la virgule d'un entier : 7 → 7,00) dans des cases facultatives : l'élève peut les écrire, ou les traiter de tête — un résultat juste sans eux est juste ; un autre chiffre que 0 y est signalé.
- Soustraction **cassage** : le chiffre du haut est barré, sa nouvelle valeur écrite au-dessus (6 → 16 ; 0 → 9). On attend la valeur finale (2 → 12 → 11 : « 11 »). **Écart constant** : petit 1 en haut dans l'intervalle (+10), « +1 » en bas dans la colonne de gauche.
- Multiplication : en haut le facteur qui a le plus de chiffres ; retenues de chaque produit partiel **à droite**, sur sa ligne ; retenues de la somme **au-dessus du premier produit partiel** (au verso : en petit dans le coin gauche du carreau, sous le trait) ; zéros de décalage écrits (ou cases barrées) ; un chiffre 0 au multiplicateur ne donne pas de ligne (306 : deux zéros sur la ligne des centaines) ; virgule placée en dernier.
- Division : potence, quotient sous le diviseur, produits soustraits écrits (« − 16 ») et restes à gauche, chiffre abaissé à droite du reste ; virgule placée au quotient dès qu'on abaisse les dixièmes ; « 0, » si la partie entière est plus petite que le diviseur.

## Structure
```
public/                   site publié
  index.html, css/style.css, assets/ (logo, favicon), fonts/
  js/app.js               routeur + Accueil, S'entraîner
  js/content/notions.js   les 10 notions de la progression (0 à 9 ; manuel : chapitres 14 à 23)
  js/content/lecons.js    leçons (mémo) · qcm.js : QCM · ressources.js : vidéos du manuel
  js/pose/apprendre.js    Apprendre · reviser.js : Réviser
  js/pose/num.js          décimaux exacts (BigInt), écriture française, aléatoire à graine
  js/pose/layout.js       mise en page des 4 opérations : cases, retenues, traits, ordre du calcul, étapes expliquées
  js/pose/gen.js          générateur : niveaux, bornes, types, décimales, combinaisons possibles
  js/pose/grid.js         quadrillage interactif, pavé numérique, vérification, indices
  js/pose/settings.js     panneau de réglages · train.js (S'entraîner) · classe.js (En classe, TNI)
  js/pose/seyes.js        verso des BEX : opérations en cursive sur Seyès (SVG), zoom adaptatif
  js/pose/bex.js          BEX recto/verso (prototype et espace enseignant)
  js/prof.js, coffre.js   espace enseignant (repris de Calcul mental)
prive/                    JAMAIS publié (.gitignore) : manuel.pdf, manuel.txt, mémo, slides, saisie.mjs (les 100 exercices recopiés),
                          fabriquer.mjs (→ exercices.mjs, corrections calculées), proto.mjs (prototype)
tools/                    chiffrer.mjs, verifier.mjs, bundle.mjs (aperçu en un fichier), proto_bex.mjs (prototype BEX)
tests/                    run.mjs (Node), prof.mjs (manuel), e2e.py et e2e_prof.py (navigateur), apercu.py, bex_pdf.py
```

## Tests (0 erreur exigée)
- `npm test` : 54 réglages × 10 000 calculs = 540 000 calculs, 5 millions de contrôles. Chaque résultat, chaque produit partiel, chaque quotient et reste est **recalculé par un code indépendant** (chaînes de chiffres + BigInt, sans réutiliser le moteur) ; niveau recalculé indépendamment ; bornes, types, décimales, zéros inutiles ; saisie parfaite acceptée ; erreur trouvée à la bonne case ; séries sans doublon et reproductibles ; combinaisons absurdes refusées. Exemples du mémo et du manuel contrôlés.
- `node tests/prof.mjs` : les 100 exercices recopiés sont retrouvés dans le texte du PDF (hors variantes), sans trou ni doublon ; chaque correction est recalculée indépendamment ; typographie (virgule, espaces des milliers, « × », espace insécable avant : ; ! ?).
- `MDP='…' python3 tests/e2e_prof.py` : mot de passe ; les 100 exercices au TNI en 1920×1080 et 1366×768 (question, tout, correction avec opérations posées) sans défilement ni texte < 16 px ; BEX des 100 exercices : recto ≥ 14 pt sans débordement, verso sans débordement (zoom ×1 à ×2,5), chiffres alignés à 0,3 mm, titres rouges ; mobile ; verrouillage.
- `python3 tests/e2e.py` (site servi sur le port 8765 ; `BEX=…/proto-bex.html` pour les BEX) : saisie complète et juste de 8 types d'opérations (retenues comprises) validée ; erreur détectée à la bonne case ; clavier seul et pavé numérique ; TNI 1920×1080 et 1366×768 sans défilement ni texte < 16 px, correction comprise ; mobile sans défilement horizontal ; BEX : recto ≥ 14 pt sans débordement, verso sans débordement (zoom ×1 à ×4), chiffres alignés sur le Seyès à 0,3 mm près, titre rouge ; aucune erreur JS.

## Espace enseignant (#prof) et protection
Identique à Calcul mental : mot de passe (👁, Verr. Maj, « Rester connectée », « Verrouiller »), manuel PDF, sélection « 00, 13, 25 », « 20-25 », « ch1 », liste cliquable, projection TNI (Espace, A, C, ← →, F, Échap), PDF en 3 mises en page, dont la BEX A4 paysage avec correction manuscrite au verso. Clé de stockage `cm2-calcul-pose-prof`, sel `cm2-calcul-pose-prof:`, titre du verso « Calcul posé : {titre du chapitre} ({n°}) ».
Numérotation : **celle de la progression** (chapitres 0 à 9, exercices 00 à 99) ; le manuel les numérote 140 à 239 (exercice 140 = 00, 237 = 97).
`npm run chiffrer` : AES-256-GCM, PBKDF2-SHA256 310 000 itérations, mot de passe affiché en clair puis confirmé, 10 caractères minimum, écrit nulle part. `npm run verifier`. `git ls-files prive` doit rester vide.
**État : étapes 6 et 7 faites.** Les 100 exercices du manuel (00 à 99) avec leur correction : au TNI, la correction montre aussi les opérations posées complètes (retenues comprises) ; au verso des BEX, elles sont écrites en cursive sur le Seyès. Zone Seyès du verso : 277 × 184 mm (23 lignes de 8 mm, marges de 6 mm en haut et en bas) pour que les exercices de trois longues divisions tiennent à ×1. Saisie : `prive/saisie.mjs` ; après modification : `node prive/fabriquer.mjs`, `npm test`, `npm run chiffrer`.

## Déployer (GitHub public + Vercel)

Prérequis sur votre ordinateur : Node 18 ou plus, git, Python 3 + Playwright pour les tests navigateur (facultatif), `pdftotext` (poppler) pour le contrôle de fidélité au PDF (facultatif).

1. Créer sur GitHub un dépôt **public vide** `calcul-pose-cm2`, puis : `git clone https://github.com/VOTRE-COMPTE/calcul-pose-cm2.git`
2. Copier le contenu du zip dans le dépôt (sans écraser `.git`) : `rsync -a --exclude .git calcul-pose/ calcul-pose-cm2/`
3. `cd calcul-pose-cm2`
4. Vérifier que `.gitignore` contient `prive/`, `dist/` et `__pycache__/` : `cat .gitignore`
5. Tests : `npm test` (0 erreur)
6. Créer le coffre avec **votre** mot de passe (10 caractères au moins, affiché en clair, puis o/n) : `npm run chiffrer`
7. `git add .`
8. Contrôle : `git ls-files prive` ne doit **rien** afficher.
9. `git commit -m "Calcul posé CM2"`
10. `git push`
11. `npm run verifier` (le mot de passe ouvre bien le coffre, et c'est la version de GitHub)

Après toute modification de `prive/saisie.mjs` : `node prive/fabriquer.mjs`, `npm test`, `npm run chiffrer`, puis git add / commit / push.
Tester en local : `npm start` (ou `python3 -m http.server -d public 8080`).

## Décisions validées
- Pas d'onglet Ressources : ressources sous la leçon (Apprendre) et accordéon « Nos ressources » sur l'accueil (9 déc.).
- Apprendre : pas de lien « Toutes les notions » ; « Terminer » ramène à l'accueil ; procédures illustrées pas à pas (9 déc.).
- Soustraction : les deux méthodes (écart constant et emprunt) montrées partout, y compris dans S'entraîner (9 déc.).
- En classe : 1 à 3 calculs ensemble, réglages différents par calcul (différenciation) ; correction avec les retenues (9 déc.).
- Retenues de la multiplication à droite ; retenues de la somme au-dessus du premier produit partiel (9 déc.).
- Cassage : nouvelle valeur au-dessus du chiffre barré, valeur finale attendue (2 → 12 → 11 : « 11 ») (9 déc.).
- Multiplicateur avec un 0 (306) : pas de ligne de zéros, deux zéros de décalage sur la ligne suivante (9 déc.).
- Division : on écrit « − 0 » quand le chiffre du quotient est 0 (9 déc.).
- Zéros utiles : tapés par l'élève, mais jamais comptés faux s'il ne les écrit pas et que le résultat est juste (procédure maîtrisée, zéros traités de tête) (9 déc.).
- Facteurs : en haut celui qui a le plus de chiffres ; « aussi possible » au TNI (9 déc.).
- Champ numérique : < 1 000 000 au plus pour la multiplication et la division (9 déc.).
- Numérotation de la progression (0 à 9 ; exercices 00 à 99), pas celle du manuel (14 à 23).
- Soustraction : l'élève choisit la méthode (écart constant, ou cassage dite aussi méthode de l'emprunt).
- Multiplication : retenues à droite ; retenues de la somme des produits intermédiaires au-dessus du calcul.
- Division : diviseur à 1 chiffre ; option « avec reste » ou « division décimale » ; pas de diviseur décimal.
- Champ numérique : borne de fin (début 0) ; pas de < 1 000 000 000 en multiplication ; jamais de calcul absurde.
- Doublons du manuel : remplacés par une variante (même consigne, même contexte), signalée.
- Niveaux : définitions ci-dessus.

## À valider
1. **Verso des BEX** (voir « BEX 100 exercices.pdf ») : taille de l'écriture, place des retenues, traits au crayon sur l'interligne sous la ligne, potence. Exercices de trois longues divisions (87, 88, 98, 99) : pas de ligne libre entre les deux rangées d'opérations. Titre trop long : écrit sur deux lignes.
2. **Addition générée** : l'ordre des deux termes est tiré au hasard (le plus petit peut être en haut, comme 895 + 8 888 dans le manuel).
3. Consigne des exercices 220 et 230 du manuel (« Ecris le résultat en ligne (D = qxd)+r) ») corrigée en « Écris le résultat en ligne (D = (q × d) + r). ».
4. Titre du verso : titres de la **progression** (« Diviser par un nombre à 1 chiffre (1) »), pas ceux du manuel (« Division euclidienne avec un diviseur à un chiffre »).
5. **Variantes des doublons** (remarque « Variante proposée » au TNI) : 06 (144) 7 031 − 2 647 ; 8 000 − 3 158 ; 3 596 + 2 847 · 07 b) 50 104 − 27 368 · 08 a) 6 847 + 7 586 · 09 b) 603 207 − 418 659 · 14 b) 12 + 3,25 · 23 (163) 78,56 + 0,96 ; 72,305 + 9,7 ; 84,37 + 45 · **33 (173)** : le manuel recopie les additions de 162 dans le chapitre des soustractions → mêmes nombres en soustraction : 89,34 − 0,87 ; 83,202 − 8,4 ; 93,29 − 34 · 59 c) 3,625 × 7 · 99 c) 85,248 ÷ 6.
6. **Chapitre 7 (sens de la division)** : la correction ajoute une ligne « Réponse » (ex. 70 : 8 carnets) et une remarque quand il faut un groupe de plus. Les exercices 74 (85 ÷ 10) et 79 (50 ÷ 12) ont un diviseur à 2 chiffres : posés comme les autres, un chiffre par carreau.
7. **Fractions décimales (chapitre 1)** : au verso, la ligne « 18/100 = 0,18 » est écrite à côté de l'opération posée 38 783,00 + 0,18.
8. **Leçons (étape 4)** : textes du mémo (vocabulaire, À retenir, mémo, astuce, conseil, attention). Exemples guidés : ceux du mémo, recalculés. Notion 3 : l'énoncé du mémo est 43,40 − 17,32 (= 26,08), mais le tableau posé du mémo calcule 42,50 − 17,32 = 25,18 → l'appli suit l'énoncé (26,08).
9. **QCM (étape 5)** : 61 questions, voir `QCM-a-valider.md` (à valider notion par notion).

### Erreurs relevées dans le mémo (le mémo fait foi : à corriger de votre côté)
- Ch. 17 : énoncé 43,40 − 17,32, mais le tableau calcule 42,50 − 17,32 = 25,18 (43,40 − 17,32 = 26,08).
- Ch. 14 : 248 + 325, deux retenues dessinées, une seule existe (8 + 5 = 13).
- Ch. 18 : exemple guidé « 5 9 6 0 » au lieu de 4 960 et « 2 4 0 » au lieu de 1 240.
- Ch. 22 : 1 074 ÷ 7 = 153, reste **3** (le mémo écrit 4).
- Ch. 23 : 148,4 ÷ 5 = **29,68** (ligne finale manuscrite : 29,65).
- Ch. 20 : « À retenir » et « Entraîne-toi 191 » repris du ch. 19.

### Anomalies du manuel (étape 6)
Doublons 146 = 144 ; 163 = 162 ; 173 = 162 (additions dans le chapitre des soustractions) ; 147 a = b et c = 148 a ; 149 a = b ; 154 a = b ; 199 b = c ; 239 b = c → variantes. Zéros inutiles 156 b (6,30), 158 b (4,750), 170 b et c : gardés, signalés en remarque au TNI. Typographie corrigée (« 6000,09 », « 1469 x 6 », « page.Combien », « diviseur un chiffre »). Lettres a) b) c) ajoutées (224 à 229, 234 à 239).


### Ressources complémentaires et vidéos
Mécanisme de l'app d'histoire (liste par notion, nouvel onglet, 🎬 / R au TNI) ; les liens sont ceux du manuel, et seulement eux. **Titres non vérifiés** : YouTube et Canopé n'ont pas pu être consultés d'ici ; les titres sont lus sur les vignettes du manuel (ex. « Revoir la soustraction posée, Maître Lucas, 10 min 39 »). La même vidéo sert pour les notions 1, 2 et 3 (« Additionner et soustraire des nombres décimaux ») et pour 5 et 6 (« Multiplier des nombres décimaux »), comme dans le manuel. Notion 9 : la vidéo traite d'une « division décimale de 2 entiers » (remarque affichée). Le lien « additions à imprimer » (pages-informatique.com), présent en tête de chaque chapitre, est proposé une fois, pour toutes les notions. **À faire** : ouvrir chaque lien une fois.

## Pont avec « Dans ma classe ! »
Trois changements seulement : `public/js/pont-prof.js` (commun à toutes les applis), `public/js/pont-appli.js` (propre à cette appli) et une ligne d'import dans `public/js/app.js`.
Le pont est inactif quand l'appli est ouverte normalement. Il n'obéit qu'à l'adresse écrite dans `ORIGINES` (`pont-prof.js`), et ne donne les exercices qu'avec le mot de passe de l'espace enseignant, qui n'est enregistré nulle part.
La fiche (PDF, modelage) et la projection d'un exercice sont celles de l'appli : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI » (`#pprint`, `#pplay`) et la classe `.xex`. Garder ces noms si `prof.js` change.
Tests : `node tests/pont.mjs`.
