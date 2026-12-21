# Dialogues 11 à 20 : contenu à intégrer dans l'app

LÉGENDE (valable pour tous les tableaux)
- Chaque dialogue = id `dialogue_module_N`, `titleFr`, `contextFr`, lignes `dlg_N_01`…`dlg_N_10`.
- Lignes impaires : speaker `kasia` (une seule réplique, pas de choix).
- Lignes paires : speaker `learner` (3 choix). ✅ = bonne réponse, id `dlg_N_XX_a`. Les deux ❌ qui suivent = `_b` puis `_c`.
- Le texte après « → » est le `whyWrongFr` du choix ❌ correspondant.
- Colonne « Polonais » → champ polonais (`textPl`). Colonne « Français » → champ français (`textFr`). Deux champs séparés, toujours.
- Les textes polonais sont à reprendre EXACTEMENT, sans « correction ». Ne rien inventer.
- Traductions anglaises (anglais britannique) : à écrire dans `module_N.json`, clé `dialogues`, même structure que `module_3.json` (ou `module_10.json`).
- Dans `contextFr`, « Ta fiche » = ce que sait l'élève et qui justifie chaque réponse.

TITRES (FR / EN)
11 « Un pantalon noir » / « A pair of black trousers »
12 « Un déjeuner demain » / « Lunch tomorrow »
13 « Une table pour vendredi » / « A table for Friday »
14 « Un billet pour Varsovie » / « A ticket to Warsaw »
15 « À la réception » / « At the hotel reception »
16 « Faire connaissance » / « Getting to know each other »   (partnerNameFr : « Ewa », identique en FR et EN)
17 « Au guichet de la banque » / « At the bank counter »
18 « Un sirop sans miel » / « A syrup without honey »
19 « Samedi ou dimanche ? » / « Saturday or Sunday? »
20 « Une soirée cinéma manquée » / « A missed cinema night »

Seul le dialogue 16 a `partnerNameFr`. Dans tous les autres, Kasia garde son nom.

---

## Dialogue 11 : « Un pantalon noir »
contextFr : « Boutique de vêtements à Cracovie. Ta fiche : tu cherches un pantalon noir, le premier est trop grand, et tu le prends s'il te va bien. Kasia est la vendeuse. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_11_01 | Kasia | Dzień dobry! Czy mogę pomóc? | Bonjour ! Je peux vous aider ? |
| dlg_11_02 | Julien | ✅ Dzień dobry! Szukam czarnych spodni. | Bonjour ! Je cherche un pantalon noir. |
| | | ❌ Dzień dobry! Szukam czarne spodnie. | → Après « Szukam », « czarne spodnie » devient « czarnych spodni ». |
| | | ❌ Dzień dobry! Biorę to. | → Tu n'as encore rien vu : « Biorę to » = je le prends. |
| dlg_11_03 | Kasia | Mam czarne spodnie. Są ładne i bardzo wygodne! | J'ai un pantalon noir. Il est joli et très confortable ! |
| dlg_11_04 | Julien | ✅ Czy mogę przymierzyć? | Puis-je l'essayer ? |
| | | ❌ Biorę to, dziękuję! | → Tu ne l'as pas encore essayé : demande d'abord « Czy mogę przymierzyć ? » |
| | | ❌ Czy jest w innym kolorze? | → Tu cherches du noir : la couleur est la bonne. |
| dlg_11_05 | Kasia | Oczywiście! Przymierzalnia jest tutaj. | Bien sûr ! La cabine d'essayage est ici. |
| dlg_11_06 | Julien | ✅ Spodnie są za duże. Czy jest inny rozmiar? | Le pantalon est trop grand. Y a-t-il une autre taille ? |
| | | ❌ Spodnie są za małe. Czy jest inny rozmiar? | → Ta fiche : il est trop grand, pas trop petit. |
| | | ❌ Spodnie są za duże. Biorę to! | → Trop grand, et tu le prends quand même ? |
| dlg_11_07 | Kasia | Mam inny rozmiar. Proszę bardzo! | J'ai une autre taille. Voilà ! |
| dlg_11_08 | Julien | ✅ Teraz są dobre! Ile to kosztuje? | Maintenant, il va bien ! Combien ça coûte ? |
| | | ❌ Teraz są za małe! Ile to kosztuje? | → Ta fiche : cette taille te va bien. |
| | | ❌ Teraz są brzydkie! Ile to kosztuje? | → Il te va bien et te plaît : pas « brzydkie » (moche). |
| dlg_11_09 | Kasia | Sto dwadzieścia złotych. Spodnie są na wyprzedaży: osiemdziesiąt złotych! | Cent vingt zlotys. Le pantalon est en solde : quatre-vingts zlotys ! |
| dlg_11_10 | Julien | ✅ Super! Biorę to. | Super ! Je le prends. |
| | | ❌ To jest bardzo drogie! Biorę to. | → Avec les soldes, le prix a baissé : « drogie » contredit « Biorę to ». |
| | | ❌ Nie, dziękuję. Szukam czarnych spodni. | → Tu viens de les trouver ! |

---

## Dialogue 12 : « Un déjeuner demain »
contextFr : « Kasia t'invite à déjeuner chez elle demain. Ta fiche : demain matin tu as ton cours de polonais, tu n'es libre qu'à partir de 14 h, et tu adores les pierogi. »
(Piège authentique : « wpół do drugiej » = 13 h 30, pas 14 h 30.)

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_12_01 | Kasia | Cześć, Julien! Jak się masz? | Salut, Julien ! Comment vas-tu ? |
| dlg_12_02 | Julien | ✅ Dobrze, dziękuję. A ty? | Bien, merci. Et toi ? |
| | | ❌ Przepraszam. A ty? | → Rien à te faire pardonner : Kasia prend de tes nouvelles. |
| | | ❌ Nie ma za co. A ty? | → « Nie ma za co » répond à un merci. |
| dlg_12_03 | Kasia | Nieźle, dziękuję! Jutro obiad? | Pas mal, merci ! Déjeuner demain ? |
| dlg_12_04 | Julien | ✅ Zgoda! Jutro po południu? | D'accord ! Demain après-midi ? |
| | | ❌ Zgoda! Jutro rano? | → Ta fiche : le matin, tu as ton cours de polonais. |
| | | ❌ Zgoda! Wczoraj po południu? | → « Wczoraj » = hier : on parle de demain. |
| dlg_12_05 | Kasia | Po południu? Dobrze! Wpół do drugiej? | L'après-midi ? D'accord ! À une heure et demie ? |
| dlg_12_06 | Julien | ✅ Przepraszam, nie mogę. Druga? | Pardon, je ne peux pas. Deux heures ? |
| | | ❌ Super! Zgoda, wpół do drugiej! | → « Wpół do drugiej » = 13 h 30 (la moitié avant la deuxième heure). Tu n'es pas libre avant 14 h. |
| | | ❌ Przepraszam, nie mogę. Pierwsza? | → « Pierwsza » = une heure : encore plus tôt ! |
| dlg_12_07 | Kasia | Druga? Dobrze! Mam zupę i pierogi. | Deux heures ? D'accord ! J'ai de la soupe et des pierogi. |
| dlg_12_08 | Julien | ✅ Super! Uwielbiam pierogi! | Super ! J'adore les pierogi ! |
| | | ❌ Super! Mam pierogi! | → « Mam » = j'ai. C'est Kasia qui a les pierogi. Toi, tu les adores : « Uwielbiam ». |
| | | ❌ Przepraszam, nie mogę. | → Tu viens d'accepter le déjeuner, et tu adores les pierogi ! |
| dlg_12_09 | Kasia | Super! Jutro, druga. Do zobaczenia! | Super ! Demain, à deux heures. À bientôt ! |
| dlg_12_10 | Julien | ✅ Do zobaczenia jutro, Kasiu! | À demain, Kasia ! |
| | | ❌ Do zobaczenia wczoraj, Kasiu! | → « Wczoraj » = hier. |
| | | ❌ Dobry wieczór, Kasiu! | → Tu pars : « Do zobaczenia ». « Dobry wieczór » = bonsoir. |

---

## Dialogue 13 : « Une table pour vendredi »
contextFr : « Tu passes devant un restaurant de Cracovie et tu veux y dîner avec une amie vendredi soir, vers 19 h. Si ce n'est pas possible, samedi à 19 h te convient aussi. Kasia travaille à l'accueil du restaurant. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_13_01 | Kasia | Dzień dobry! | Bonjour ! |
| dlg_13_02 | Julien | ✅ Dzień dobry! Czy jest stolik w piątek wieczorem? | Bonjour ! Y a-t-il une table vendredi soir ? |
| | | ❌ Dzień dobry! Czy jest stolik w piątek rano? | → Tu veux dîner : le soir (« wieczorem »), pas le matin. |
| | | ❌ Dzień dobry! Czy jest stolik wczoraj wieczorem? | → « Wczoraj » = hier : tu veux réserver pour vendredi. |
| dlg_13_03 | Kasia | Przepraszam, w piątek nie ma. W sobotę wieczorem jest stolik. | Désolée, vendredi il n'y en a pas. Samedi soir, il y a une table. |
| dlg_13_04 | Julien | ✅ Zgoda! Sobota, siódma. | D'accord ! Samedi, sept heures. |
| | | ❌ Zgoda! Sobota, ósma. | → Ta fiche : tu dînes à 19 h, soit « siódma ». |
| | | ❌ Zgoda! Niedziela, siódma. | → Kasia propose samedi, pas dimanche. |
| dlg_13_05 | Kasia | Sobota, siódma. Jesteście dwoje? | Samedi, sept heures. Vous êtes deux ? |
| dlg_13_06 | Julien | ✅ Tak, jesteśmy dwoje. | Oui, nous sommes deux. |
| | | ❌ Tak, jestem dwoje. | → « Jestem » = je suis (toi seul). Pour « nous » : « jesteśmy ». |
| | | ❌ Tak, jesteś dwoje. | → « Jesteś » = tu es. Pour « nous sommes » : « jesteśmy ». |
| dlg_13_07 | Kasia | Dobrze. Jak masz na imię? | D'accord. Comment t'appelles-tu ? |
| dlg_13_08 | Julien | ✅ Mam na imię Julien. | Je m'appelle Julien. |
| | | ❌ Jestem Francuzem. | → Kasia demande ton prénom, pas ta nationalité. |
| | | ❌ Mieszkam w Paryżu. | → Kasia demande ton prénom, pas où tu habites. |
| dlg_13_09 | Kasia | Super! Sobota, siódma, Julien. Do zobaczenia w sobotę! | Super ! Samedi, sept heures, Julien. À samedi ! |
| dlg_13_10 | Julien | ✅ Do zobaczenia w sobotę! Dziękuję! | À samedi ! Merci ! |
| | | ❌ Do zobaczenia w piątek! Dziękuję! | → Vendredi, il n'y avait plus de table. |
| | | ❌ Do zobaczenia w marcu! Dziękuję! | → « Marzec » = mars (un mois) : tu viens samedi. |

---

## Dialogue 14 : « Un billet pour Varsovie »
contextFr : « Gare de Cracovie, 7 h 15. Ta fiche : tu veux prendre le train de 7 h 30 pour Varsovie, sans correspondance, avec un billet aller-retour, et tu paies par carte. Kasia est au guichet. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_14_01 | Kasia | Dzień dobry! | Bonjour ! |
| dlg_14_02 | Julien | ✅ Dzień dobry! Poproszę bilet powrotny do Warszawy. | Bonjour ! Je voudrais un billet aller-retour pour Varsovie. |
| | | ❌ Dzień dobry! Poproszę bilet w jedną stronę do Warszawy. | → Ta fiche : tu rentres ce soir : « bilet powrotny ». |
| | | ❌ Dzień dobry! Gdzie jest peron? | → Tu es au guichet : d'abord le billet. |
| dlg_14_03 | Kasia | Dzisiaj? Jest pociąg wpół do ósmej. Jest bez przesiadki. | Aujourd'hui ? Il y a un train à sept heures et demie. Il est sans correspondance. |
| dlg_14_04 | Julien | ✅ Tak, dzisiaj! Poproszę pociąg wpół do ósmej. | Oui, aujourd'hui ! Je prends le train de sept heures et demie. |
| | | ❌ Tak, jutro! Poproszę pociąg wpół do ósmej. | → Tu pars aujourd'hui : « dzisiaj ». |
| | | ❌ Tak, dzisiaj! Poproszę pociąg wpół do dziewiątej. | → Ta fiche : 7 h 30 = « wpół do ósmej ». |
| dlg_14_05 | Kasia | Sto czterdzieści złotych. Karta czy gotówka? | Cent quarante zlotys. Carte ou espèces ? |
| dlg_14_06 | Julien | ✅ Płacę kartą. | Je paie par carte. |
| | | ❌ Płacę gotówką. | → Ta fiche : tu paies par carte. |
| | | ❌ Płacę karta. | → Après « płacić », « karta » devient « kartą ». |
| dlg_14_07 | Kasia | Proszę bardzo! Peron numer trzy. Pociąg jest opóźniony. | Voilà ! Quai numéro trois. Le train est en retard. |
| dlg_14_08 | Julien | ✅ Naprawdę? Szkoda! Kiedy jest pociąg? | Vraiment ? Dommage ! Quand est le train ? |
| | | ❌ Naprawdę? Super! Kiedy jest pociąg? | → « Super » = génial : un retard n'est pas une bonne nouvelle. |
| | | ❌ Naprawdę? Szkoda! Gdzie jest pociąg? | → « Gdzie » = où. Tu veux savoir quand il part : « Kiedy ». |
| dlg_14_09 | Kasia | Za kwadrans. Peron numer trzy. | Dans un quart d'heure. Quai numéro trois. |
| dlg_14_10 | Julien | ✅ Dobrze, dziękuję. Do widzenia! | D'accord, merci. Au revoir ! |
| | | ❌ Nie ma za co. Do widzenia! | → « Nie ma za co » répond à un merci ; c'est toi qui remercies. |
| | | ❌ Dobrze, dziękuję. Peron numer cztery! | → Kasia a dit « trzy » (3), pas « cztery » (4). |

---

## Dialogue 15 : « À la réception »
contextFr : « Tu arrives à un hôtel de Cracovie, fatigué par un long voyage. Il est 22 h. Ta fiche : tu as réservé une chambre double pour deux nuits au nom de Julien Dupont, ta valise est lourde et ta chambre est au deuxième étage. Kasia est à la réception. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_15_01 | Kasia | Dzień dobry! Czy mogę pomóc? | Bonjour ! Je peux vous aider ? |
| dlg_15_02 | Julien | ✅ Dzień dobry! Mam rezerwację. | Bonjour ! J'ai une réservation. |
| | | ❌ Dzień dobry! Czy jest wolny pokój? | → Tu as déjà réservé : « Mam rezerwację ». |
| | | ❌ Dzień dobry! Poproszę klucz. | → Tu n'as pas encore donné ton nom : la clé vient après. |
| dlg_15_03 | Kasia | Dobrze. Jak się pan nazywa? | Très bien. Comment vous appelez-vous ? |
| dlg_15_04 | Julien | ✅ Nazywam się Julien Dupont. | Je m'appelle Julien Dupont. |
| | | ❌ Mam na imię Dupont. | → « Mam na imię » = mon prénom. Dupont est ton nom de famille : « Nazywam się ». |
| | | ❌ Jestem z Francji. | → Kasia demande ton nom, pas ton pays. |
| dlg_15_05 | Kasia | Julien Dupont… Jest rezerwacja na dwie noce. Pokój dwuosobowy, tak? | Julien Dupont… Il y a une réservation pour deux nuits. Chambre double, c'est bien ça ? |
| dlg_15_06 | Julien | ✅ Tak, pokój dwuosobowy na dwie noce. | Oui, une chambre double pour deux nuits. |
| | | ❌ Tak, pokój dwuosobowy na trzy noce. | → Ta fiche : deux nuits, pas trois. |
| | | ❌ Tak, pokój dwuosobowy na dwa noce. | → « Noc » est féminin : « dwie noce ». |
| dlg_15_07 | Kasia | Dobrze! Pokój numer osiem, drugie piętro. Proszę, klucz. | Parfait ! Chambre numéro huit, deuxième étage. Voici la clé. |
| dlg_15_08 | Julien | ✅ Dziękuję! Czy jest tutaj winda? | Merci ! Y a-t-il un ascenseur ici ? |
| | | ❌ Dziękuję! Gdzie jest kuchnia? | → Ta fiche : valise lourde, deuxième étage. Demande plutôt l'ascenseur. |
| | | ❌ Dziękuję! Gdzie jest balkon? | → Ta fiche : valise lourde, deuxième étage. Demande plutôt l'ascenseur. |
| dlg_15_09 | Kasia | Tak, winda jest tam. Dobranoc! | Oui, l'ascenseur est là-bas. Bonne nuit ! |
| dlg_15_10 | Julien | ✅ Dziękuję bardzo! Dobranoc! | Merci beaucoup ! Bonne nuit ! |
| | | ❌ Dzień dobry! | → « Dzień dobry » = bonjour : il est 22 h. |
| | | ❌ Dziękuję bardzo! Do widzenia! | → Tu ne pars pas : tu loges ici deux nuits. Le soir : « Dobranoc ». |

---

## Dialogue 16 : « Faire connaissance »   (partnerNameFr : « Ewa »)
contextFr : « Soirée chez des amis à Cracovie. Tu rencontres Ewa, une amie de Kasia. Ta fiche : tu travailles dans un bureau à Paris, tu vas au cinéma presque tous les week-ends, et tu te lèves à 6 h tous les jours, car ton bureau est loin. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_16_01 | Kasia | Cześć! Jestem Ewa. Znam Kasię. A ty? Czym się zajmujesz? | Salut ! Je suis Ewa. Je connais Kasia. Et toi ? Que fais-tu dans la vie ? |
| dlg_16_02 | Julien | ✅ Cześć, Ewa! Jestem Julien. Pracuję w biurze. | Salut, Ewa ! Je suis Julien. Je travaille dans un bureau. |
| | | ❌ Cześć, Ewa! Jestem Julien. Jestem studentem. | → Ta fiche : tu travailles dans un bureau. |
| | | ❌ Cześć, Ewa! Jestem Julien. Idę do pracy. | → « Idę do pracy » = je vais au travail. Tu es à une soirée ! |
| dlg_16_03 | Kasia | W biurze? Super! A co robisz wieczorem? | Dans un bureau ? Super ! Et que fais-tu le soir ? |
| dlg_16_04 | Julien | ✅ Często idę do kina. Lubię filmy. | Je vais souvent au cinéma. J'aime les films. |
| | | ❌ Często idę do kina. Lubię film. | → Un goût en général : le pluriel « filmy ». |
| | | ❌ Nigdy nie idę do kina. Lubię filmy. | → Ta fiche : tu y vas souvent. « Nigdy » = jamais. |
| dlg_16_05 | Kasia | Kino? Naprawdę? Ja idę do kina rzadko. | Le cinéma ? Vraiment ? Moi, j'y vais rarement. |
| dlg_16_06 | Julien | ✅ A ja często! Idę do kina w weekend. | Moi, souvent ! J'y vais le week-end. |
| | | ❌ A ja rzadko! Idę do kina w weekend. | → Tu viens de dire « często » : tu te contredis. |
| | | ❌ A ja często! Idę do kina codziennie. | → Ta fiche : seulement le week-end. « Codziennie » = tous les jours. |
| dlg_16_07 | Kasia | W weekend? Ja w weekend zawsze śpię! | Le week-end ? Moi, le week-end, je dors toujours ! |
| dlg_16_08 | Julien | ✅ Naprawdę? Ja zawsze wstaję o szóstej! | Vraiment ? Moi, je me lève toujours à six heures ! |
| | | ❌ Naprawdę? Ja nigdy nie wstaję o szóstej! | → Ta fiche : tu te lèves à 6 h tous les jours. « Nigdy » = jamais. |
| | | ❌ Naprawdę? Ja zawsze śpię o szóstej! | → « Spać » = dormir. Toi, tu te lèves : « wstawać ». |
| dlg_16_09 | Kasia | O szóstej?! Ja nigdy nie wstaję o szóstej! | À six heures ?! Moi, je ne me lève jamais à six heures ! |
| dlg_16_10 | Julien | ✅ Muszę! Praca jest daleko. | Je dois ! Le travail est loin. |
| | | ❌ Nie mogę! Praca jest daleko. | → « Nie mogę » = je ne peux pas. Ici, c'est une obligation : « Muszę ». |
| | | ❌ Chcę! Praca jest daleko. | → « Chcę » = je veux. Tu n'as pas le choix : le bureau est loin. |

---

## Dialogue 17 : « Au guichet de la banque »
contextFr : « Banque à Cracovie. Ta fiche : tu as un compte dans cette banque et tu veux retirer 500 zlotys au guichet, car tu as oublié ta carte bancaire. Mais tu as ta carte d'identité. Kasia est la guichetière. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_17_01 | Kasia | Dzień dobry! | Bonjour ! |
| dlg_17_02 | Julien | ✅ Dzień dobry! Chcę wypłacić pieniądze. | Bonjour ! Je veux retirer de l'argent. |
| | | ❌ Dzień dobry! Robię przelew. | → « Przelew » = virement. Tu veux retirer de l'argent : « wypłacić ». |
| | | ❌ Dzień dobry! Gdzie jest bankomat? | → Tu as oublié ta carte : le distributeur ne t'aidera pas. |
| dlg_17_03 | Kasia | Czy ma pan konto w banku? | Avez-vous un compte dans cette banque ? |
| dlg_17_04 | Julien | ✅ Tak, mam konto w banku. | Oui, j'ai un compte dans cette banque. |
| | | ❌ Tak, mam konto w bank. | → Après « w », « bank » devient « banku ». |
| | | ❌ Tak, mam kartę. | → Ta fiche : tu as oublié ta carte bancaire. |
| dlg_17_05 | Kasia | Dobrze. Ile pan chce wypłacić? | Très bien. Combien voulez-vous retirer ? |
| dlg_17_06 | Julien | ✅ Pięćset złotych, proszę. | Cinq cents zlotys, s'il vous plaît. |
| | | ❌ Dwieście złotych, proszę. | → Ta fiche : 500 zlotys (« pięćset »), pas 200. |
| | | ❌ Pięćdziesiąt złotych, proszę. | → Ta fiche : 500 zlotys (« pięćset »), pas 50. |
| dlg_17_07 | Kasia | Poproszę dowód osobisty. | Votre carte d'identité, s'il vous plaît. |
| dlg_17_08 | Julien | ✅ Proszę bardzo. | Voilà. |
| | | ❌ Dziękuję bardzo. | → Tu lui tends ton document : « Proszę bardzo ». Tu la remercieras ensuite. |
| | | ❌ Nie ma za co. | → « Nie ma za co » répond à un merci, et personne ne t'a remercié. |
| dlg_17_09 | Kasia | Dziękuję. Proszę podpisać formularz. | Merci. Signez le formulaire, s'il vous plaît. |
| dlg_17_10 | Julien | ✅ Gdzie mam podpisać? | Où dois-je signer ? |
| | | ❌ Gdzie jest formularz? | → Kasia vient de te le donner. |
| | | ❌ Gdzie mam zadzwonić? | → « Zadzwonić » = appeler. Pour signer : « podpisać ». |
| dlg_17_11 | Kasia | Tutaj, proszę. Pięćset złotych. Proszę bardzo! | Ici, s'il vous plaît. Cinq cents zlotys. Voilà ! |
| dlg_17_12 | Julien | ✅ Dziękuję bardzo! Do widzenia! | Merci beaucoup ! Au revoir ! |
| | | ❌ Nie ma za co! Do widzenia! | → « Nie ma za co » répond à un merci. C'est toi qui remercies. |
| | | ❌ Przepraszam! Do widzenia! | → Tu n'as rien à te faire pardonner : on remercie. |

(Le dialogue 17 compte 12 lignes : 6 de Kasia, 6 de l'élève. C'est voulu.)

---

## Dialogue 18 : « Un sirop sans miel »
contextFr : « Cabinet médical à Cracovie. Kasia est la doctoresse. Ta fiche : tu as mal à la gorge, tu tousses et tu as de la fièvre ; tu es allergique au miel ; tu as une assurance ; tu travailles dans un bureau et il te faut un arrêt maladie d'une semaine. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_18_01 | Kasia | Dzień dobry! Proszę usiąść. Gdzie pana boli? | Bonjour ! Asseyez-vous. Où avez-vous mal ? |
| dlg_18_02 | Julien | ✅ Boli mnie gardło i mam kaszel. | J'ai mal à la gorge et je tousse. |
| | | ❌ Boli mnie głowa i mam kaszel. | → Ta fiche : tu as mal à la gorge, pas à la tête. |
| | | ❌ Boli mnie gardło i mam katar. | → Ta fiche : tu tousses (« kaszel »), tu n'as pas le nez qui coule (« katar »). |
| dlg_18_03 | Kasia | Rozumiem. Czy ma pan gorączkę? | Je comprends. Avez-vous de la fièvre ? |
| dlg_18_04 | Julien | ✅ Tak, mam gorączkę. | Oui, j'ai de la fièvre. |
| | | ❌ Nie, jestem zdrowy. | → Ta fiche : tu as de la fièvre, tu n'es pas en bonne santé. |
| | | ❌ Tak, mam gorączka. | → Après « mam », « gorączka » devient « gorączkę ». |
| dlg_18_05 | Kasia | Dobrze. Syrop na kaszel, z miodem. I tabletki na gorączkę. | Bien. Un sirop contre la toux, au miel. Et des comprimés contre la fièvre. |
| dlg_18_06 | Julien | ✅ Przepraszam, jestem uczulony na miód. | Pardon, je suis allergique au miel. |
| | | ❌ Przepraszam, jestem uczulona na miód. | → « Uczulona » se dit d'une femme. Pour un homme : « uczulony ». |
| | | ❌ Super! Uwielbiam miód! | → Ta fiche : tu es allergique au miel ! |
| dlg_18_07 | Kasia | Rozumiem! Syrop bez miodu. Czy ma pan ubezpieczenie? | Je comprends ! Un sirop sans miel. Avez-vous une assurance ? |
| dlg_18_08 | Julien | ✅ Tak, mam ubezpieczenie. | Oui, j'ai une assurance. |
| | | ❌ Tak, mam paszport. | → « Paszport » = passeport. L'assurance : « ubezpieczenie ». |
| | | ❌ Nie, nie mam. | → Ta fiche : tu as une assurance. |
| dlg_18_09 | Kasia | Dobrze. Tutaj jest recepta. Proszę iść do apteki. | Bien. Voici l'ordonnance. Allez à la pharmacie. |
| dlg_18_10 | Julien | ✅ Dziękuję. Potrzebuję zwolnienia. | Merci. J'ai besoin d'un arrêt maladie. |
| | | ❌ Dziękuję. Potrzebuję zwolnienie. | → Après « Potrzebuję », « zwolnienie » devient « zwolnienia ». |
| | | ❌ Dziękuję. Potrzebuję lekarza. | → Tu es déjà chez la doctoresse ! Ta fiche : il te faut un arrêt maladie. |
| dlg_18_11 | Kasia | Oczywiście. Zwolnienie na tydzień? | Bien sûr. Un arrêt d'une semaine ? |
| dlg_18_12 | Julien | ✅ Tak, na tydzień. Dziękuję bardzo! | Oui, pour une semaine. Merci beaucoup ! |
| | | ❌ Tak, na miesiąc. Dziękuję bardzo! | → Ta fiche : une semaine (« tydzień »), pas un mois. |
| | | ❌ Nie, dziękuję. | → Tu en as besoin : ta fiche dit une semaine d'arrêt. |

(Le dialogue 18 compte 12 lignes : 6 de Kasia, 6 de l'élève.)

---

## Dialogue 19 : « Samedi ou dimanche ? »
contextFr : « Jeudi soir. Kasia, une amie, te propose une sortie. Ta fiche : tu travailles samedi, tu es libre dimanche, tu ne veux pas faire de randonnée sous la pluie, et ton café préféré est sur la place du marché, à côté de l'église, où tu aimerais retrouver Kasia à 15 h. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_19_01 | Kasia | Cześć, Julien! Masz ochotę pojechać w góry w sobotę? | Salut, Julien ! Tu as envie d'aller à la montagne samedi ? |
| dlg_19_02 | Julien | ✅ Niestety nie mogę, muszę pracować. Czy może być w niedzielę? | Malheureusement je ne peux pas, je dois travailler. Dimanche, c'est possible ? |
| | | ❌ Chętnie! Sobota mi pasuje. | → Ta fiche : tu travailles samedi. |
| | | ❌ Niestety nie mogę, muszę pracować. Może innym razem. | → Tu es libre dimanche : propose-le plutôt ! |
| dlg_19_03 | Kasia | W niedzielę? Niestety w niedzielę pada deszcz. A w sobotę świeci słońce! | Dimanche ? Malheureusement, dimanche il pleut. Et samedi il y a du soleil ! |
| dlg_19_04 | Julien | ✅ Szkoda! Może innym razem. | Dommage ! Peut-être une autre fois. |
| | | ❌ Super! W niedzielę pada deszcz! | → « Super » = génial : tu ne veux pas marcher sous la pluie. |
| | | ❌ Chętnie! W niedzielę jadę w góry! | → Ta fiche : tu ne veux pas faire de randonnée sous la pluie. |
| dlg_19_05 | Kasia | To zapraszam cię na kawę w niedzielę. Masz ochotę? | Alors je t'invite à prendre un café dimanche. Ça te dit ? |
| dlg_19_06 | Julien | ✅ Chętnie! W niedzielę mi pasuje. | Avec plaisir ! Dimanche me convient. |
| | | ❌ Niestety nie mogę, muszę pracować. | → Ta fiche : tu es libre dimanche. |
| | | ❌ Chętnie! W sobotę mi pasuje. | → Kasia propose dimanche. Samedi, tu travailles. |
| dlg_19_07 | Kasia | Super! Gdzie się spotkamy i o której? | Super ! Où se retrouve-t-on, et à quelle heure ? |
| dlg_19_08 | Julien | ✅ Na rynku, obok kościoła. O trzeciej. | Sur la place du marché, à côté de l'église. À trois heures. |
| | | ❌ Do rynku, obok kościoła. O trzeciej. | → « Do rynku » = vers la place (direction). Pour un lieu de rendez-vous : « na rynku ». |
| | | ❌ Na rynku, naprzeciwko szpitala. O trzeciej. | → Ta fiche : à côté de l'église (« obok kościoła »), pas en face de l'hôpital. |
| dlg_19_09 | Kasia | Dobrze! Do zobaczenia w niedzielę na rynku! | D'accord ! À dimanche sur la place du marché ! |
| dlg_19_10 | Julien | ✅ Do zobaczenia! W niedzielę pada deszcz, w kawiarni jest ciepło! | À bientôt ! Dimanche, il pleut, mais au café il fait doux ! |
| | | ❌ Do zobaczenia! W niedzielę świeci słońce, w kawiarni jest zimno! | → Kasia a dit qu'il pleut dimanche, pas qu'il y a du soleil. |
| | | ❌ Do zobaczenia! W niedzielę pada śnieg, w kawiarni jest gorąco! | → Dimanche, il pleut, il ne neige pas. Et au café, il fait doux (« ciepło »), pas très chaud. |

---

## Dialogue 20 : « Une soirée cinéma manquée »
contextFr : « Dimanche. Hier à 19 h, Kasia t'attendait au cinéma. Tu ne t'es pas présenté : tu as travaillé jusqu'à 20 h et tu as oublié. Ta fiche : tu t'excuses, tu proposes le cinéma samedi prochain à 19 h, tu t'occupes des billets (que tu achèteras demain) et tu veux te faire pardonner. »

| Id | Qui | Polonais | Français |
|---|---|---|---|
| dlg_20_01 | Kasia | Cześć, Julien! Wczoraj o siódmej byłam w kinie. Gdzie byłeś? | Salut, Julien ! Hier à sept heures, j'étais au cinéma. Où étais-tu ? |
| dlg_20_02 | Julien | ✅ Przepraszam! Pracowałem do ósmej, dlatego zapomniałem. | Pardon ! J'ai travaillé jusqu'à huit heures, c'est pourquoi j'ai oublié. |
| | | ❌ Przepraszam! Pracowałem do ósmej, bo zapomniałem. | → « Bo » = parce que : « J'ai travaillé jusqu'à huit heures parce que j'ai oublié » n'a pas de sens. |
| | | ❌ Przepraszam! Spałem do ósmej, dlatego zapomniałem. | → Ta fiche : tu as travaillé (« pracowałem »), tu n'as pas dormi. |
| dlg_20_03 | Kasia | Nic się nie stało. Poszłam sama. | Ce n'est pas grave. J'y suis allée seule. |
| dlg_20_04 | Julien | ✅ Naprawdę przepraszam! Co powiesz na kino w sobotę? | Vraiment désolé ! Que dirais-tu du cinéma samedi ? |
| | | ❌ Naprawdę przepraszam! Co powiesz na kino wczoraj? | → « Wczoraj » = hier : tu proposes samedi prochain. |
| | | ❌ Naprawdę przepraszam! Poszedłem do kina w sobotę. | → « Poszedłem » = je suis allé (passé). Samedi n'est pas encore passé. |
| dlg_20_05 | Kasia | W sobotę? Dobrze! O której? | Samedi ? D'accord ! À quelle heure ? |
| dlg_20_06 | Julien | ✅ Spotkajmy się o siódmej. | Retrouvons-nous à sept heures. |
| | | ❌ Spotkajmy się o szóstej. | → Ta fiche : 19 h, soit « siódma ». |
| | | ❌ Spotkajmy się o siódmej rano. | → « Rano » = le matin : le cinéma à 7 h du matin ? Ta fiche : 19 h. |
| dlg_20_07 | Kasia | Dobrze. Kto kupi bilety? | D'accord. Qui achète les billets ? |
| dlg_20_08 | Julien | ✅ Ja kupię bilety jutro. | Moi, j'achèterai les billets demain. |
| | | ❌ Ja kupiłem bilety wczoraj. | → Hier, tu as oublié le cinéma. Ta fiche : tu les achèteras demain (futur : « kupię »). |
| | | ❌ Ja kupię bilety wczoraj. | → « Kupię » (futur) ne va pas avec « wczoraj » (hier). |
| dlg_20_09 | Kasia | Super! Mam nadzieję, że tym razem nie zapomnisz! | Super ! J'espère que cette fois tu n'oublieras pas ! |
| dlg_20_10 | Julien | ✅ Na pewno nie zapomnę! | Sûrement pas ! |
| | | ❌ Na pewno zapomnę! | → Ta fiche : tu veux te faire pardonner. |
| | | ❌ Nie ma za co! | → « Nie ma za co » répond à un merci, et Kasia ne t'a pas remercié. |
