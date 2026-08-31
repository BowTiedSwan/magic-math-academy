(function () {
  "use strict";

  var MMA = window.MMA;
  var en = {};
  var bg = {};

  function add(key, enText, bgText) {
    en[key] = enText;
    bg[key] = bgText;
  }

  function addLevel(id, titleEn, titleBg, subtitleEn, subtitleBg, conceptEn, conceptBg, slides) {
    add(id + ".title", titleEn, titleBg);
    add(id + ".subtitle", subtitleEn, subtitleBg);
    add(id + ".concept", conceptEn, conceptBg);
    slides.forEach(function (slide, index) {
      add(id + ".slide" + (index + 1) + ".title", slide[0], slide[1]);
      add(id + ".slide" + (index + 1) + ".body", slide[2], slide[3]);
    });
  }

  function addExercise(levelId, itemId, promptEn, promptBg, hint1En, hint1Bg, hint2En, hint2Bg, hint3En, hint3Bg) {
    add(levelId + "." + itemId + ".prompt", promptEn, promptBg);
    add(levelId + "." + itemId + ".hint1", hint1En, hint1Bg);
    add(levelId + "." + itemId + ".hint2", hint2En, hint2Bg);
    add(levelId + "." + itemId + ".hint3", hint3En, hint3Bg);
  }

  add("ui.lessonKicker", "Learn it first", "Малък урок");
  add("ui.previousSlide", "Previous", "Назад");
  add("ui.nextSlide", "Next", "Напред");
  add("ui.startExercises", "Start practice", "Започни упражнение");
  add("ui.hintButton", "Hint", "Подсказка");
  add("ui.checkButton", "Check", "Провери");
  add("ui.continueButton", "Continue", "Продължи");
  add("ui.exerciseProgress", "Task {current} of {total}", "Задача {current} от {total}");
  add("ui.answerLabel", "Answer", "Отговор");
  add("ui.hintsAlways", "Hints are always here. Use them like a real mathematician.", "Подсказките са тук. Ползвай ги като истински математик.");
  add("ui.wrongFirst", "Good try. Draw the bars and look at the story type.", "Добър опит. Начертай лентичките и виж вида на задачата.");
  add("ui.wrongAgain", "Still learning. Let's reveal the next step.", "Още учим. Нека покажем следващата стъпка.");
  add("ui.correctFeedback", "Yes! You found the story type and solved it.", "Да! Разпозна задачата и я реши.");
  add("ui.showMeButton", "Show me", "Покажи ми");
  add("ui.nextStep", "Next step", "Следваща стъпка");
  add("ui.walkthroughFinish", "Now try the next task. The drawing is your map.", "Сега продължи. Чертежът е твоята карта.");
  add("ui.setCompleteKicker", "Practice complete", "Упражнението е готово");
  add("ui.setCompleteTitle", "Your math magic is brighter", "Математическата ти магия свети по-силно");
  add("ui.setCompleteBody", "You solved {correct} of {total}. Stars: 3 for all first try, 2 for at most two wrong tries, 1 for finishing with more help.", "Реши {correct} от {total}. Звезди: 3 за всичко от първи опит, 2 за най-много две грешки, 1 ако завършиш с повече помощ.");
  add("ui.starsEarned", "Stars earned: {stars}", "Спечелени звезди: {stars}");
  add("ui.lessonCompleteKicker", "Level complete", "Нивото е завършено");
  add("ui.lessonCompleteTitle", "A new star lights the map", "Нова звезда светва на картата");
  add("ui.lessonCompleteBody", "You earned {stars} star(s). The magic words: draw it first, calculate second.", "Спечели {stars} звезда/и. Важното заклинание: първо начертай, после сметни.");
  add("ui.structureHint", "Mark the clue words, then choose the story type.", "Огради думите и избери каква е задачата.");
  add("ui.model", "Model", "Модел");
  add("ui.chosenOrder", "Chosen order:", "Избран ред:");
  add("ui.matchPrompt", "Pick a word card, then its matching calculation.", "Избери карта с думи, после подходящото действие.");
  add("ui.pickLeftFirst", "Pick a word card first.", "Първо избери карта с думи.");
  add("ui.matchedCount", "Matched {count} of {total}.", "Свързани {count} от {total}.");
  add("ui.positionAnswer", "Answer for position {position}", "Отговор за място {position}");
  add("ui.positionLabel", "Place {position}", "Място {position}");
  add("ui.unsupported", "This exercise type is not ready.", "Този вид упражнение още не е готов.");
  add("ui.hintNumber", "Tip {number}:", "Подсказка {number}:");
  add("ui.workspaceCaption", "The model shows the story before you answer.", "Моделът показва задачата, преди да отговориш.");

  add("op.plus", "altogether → +", "общо → +");
  add("op.minus", "are left → −", "остават → −");
  add("op.times", "times as many / each → ×", "пъти повече / всяка → ×");
  add("op.divide", "shared equally → :", "разделено по равно → :");
  add("op.compare", "less than / more than → compare", "по-малко / повече → сравнение");

  add("choice.plus", "+ sum", "+ сбор");
  add("choice.minus", "− difference", "− разлика");
  add("choice.times", "× product", "× произведение");
  add("choice.divide", ": quotient", ": частно");
  add("choice.half", "half: divide by 2", "половина: деля на 2");
  add("choice.compare", "compare two numbers", "сравнявам две числа");
  add("choice.times2", "× 2", "× 2");
  add("choice.times3", "× 3", "× 3");
  add("choice.divide2", ": 2", ": 2");
  add("choice.times25", "× 2.5", "× 2,5");
  add("choice.equalGroups", "equal groups", "равни групи");
  add("choice.multiplier", "multiplier", "множител");

  add("word.altogether", "altogether", "общо");
  add("word.left", "are left", "остават");
  add("word.timesMore", "times as many", "пъти повече");
  add("word.half", "half", "половина");
  add("word.twice", "twice as many", "два пъти повече");
  add("word.threeTimes", "three times as many", "три пъти повече");
  add("word.twoAndHalf", "two and a half times", "две и половина пъти");
  add("word.each", "each", "всяка");
  add("word.factor", "factor", "множител");

  add("label.thermos", "thermos", "термос");
  add("label.tea", "tea", "чай");
  add("label.whole", "whole", "цяло");
  add("label.nora", "Nora", "Нора");
  add("label.dora", "Dora", "Дора");
  add("label.lora", "Lora", "Лора");
  add("label.knownPart", "known part", "известна част");
  add("label.missingPart", "missing part", "неизвестна част");
  add("label.usedTea", "poured tea", "изпит чай");
  add("label.leftMass", "left mass", "оставаща маса");
  add("label.shortBroom", "short broom", "по-къса метла");
  add("label.longBroom", "long broom", "по-дълга метла");
  add("label.difference", "difference", "разлика");
  add("label.firstProduct", "first product", "първо произведение");
  add("label.secondProduct", "second product", "второ произведение");
  add("label.smallerNumber", "smaller number", "по-малко число");
  add("label.biggerNumber", "bigger number", "по-голямо число");
  add("label.oneUnit", "1 part", "1 част");
  add("label.twoUnits", "2 parts", "2 части");
  add("label.threeUnits", "3 parts", "3 части");
  add("label.step", "one step", "една крачка");
  add("label.broom", "broom", "метла");
  add("label.half", "half", "половина");
  add("label.double", "double", "двойно");
  add("label.sixUnits", "6 parts", "6 части");
  add("label.twoSums", "two sums", "двата сбора");
  add("label.y1y2", "Y1 + Y2", "Y1 + Y2");
  add("label.y2y3", "Y2 + Y3", "Y2 + Y3");
  add("label.countedTwice", "Y2 counted twice", "Y2 е броена два пъти");
  add("label.allThree", "all three", "трите заедно");
  add("label.extraY2", "extra Y2", "допълнителна Y2");
  add("label.groups", "groups", "групи");
  add("label.ravens", "ravens", "гарвани");
  add("label.cats", "cats", "котараци");

  add("unit.spells", "spells", "вълшебства");
  add("unit.grams", "g", "г");
  add("unit.points", "points", "точки");
  add("unit.cm", "cm", "см");
  add("unit.number", "number", "число");
  add("unit.drops", "drops", "капки");
  add("unit.years", "years", "години");
  add("unit.km", "km", "км");
  add("unit.kmPerDay", "km/day", "км/ден");
  add("unit.kmPerHour", "km/h", "км/час");
  add("unit.heads", "heads", "глави");
  add("unit.legs", "legs", "крака");
  add("unit.groups", "groups", "групи");
  add("unit.animals", "ravens,cats", "гарвани,котараци");

  add("visual.barTitle", "Whole = part + part", "Цяло = част + част");
  add("visual.whole", "whole", "цяло");
  add("visual.part", "part", "част");
  add("visual.unknown", "?", "?");
  add("visual.longer", "longer", "по-дълга");
  add("visual.shorter", "shorter", "по-къса");
  add("visual.difference", "difference", "разлика");
  add("visual.startUnknown", "start ?", "начало ?");
  add("visual.startPotion", "potion ?", "отвара ?");
  add("visual.end14", "end 14", "край 14");
  add("visual.end21", "end 21", "край 21");
  add("visual.end18", "end 18", "край 18");
  add("visual.endNumber", "end", "край");
  add("visual.rateTitle", "Distance = speed × time", "Разстояние = скорост × време");
  add("visual.rateHalf", "50 km/h × 1/2 h = 25 km", "50 км/час × 1/2 час = 25 км");
  add("visual.rateTwo", "90 km/h × 2 h = 180 km", "90 км/час × 2 часа = 180 км");
  add("visual.rateQuarter", "140 km/h × 1/4 h = 35 km", "140 км/час × 1/4 час = 35 км");
  add("visual.rateReverseTitle", "Divide to get back to one part", "Дели, за да стигнеш до една част");
  add("visual.group", "one group", "една група");
  add("visual.groupValue", "2 ravens + 3 cats", "2 гарвана + 3 котарака");
  add("visual.heads", "heads", "глави");
  add("visual.headsValue", "5 heads", "5 глави");
  add("visual.legs", "legs", "крака");
  add("visual.legsValue", "16 legs", "16 крака");

  add("chain.plus3", "+ 3", "+ 3");
  add("chain.minus3", "− 3", "− 3");
  add("chain.times2", "× 2", "× 2");
  add("chain.divide2", ": 2", ": 2");
  add("chain.plus5", "+ 5", "+ 5");
  add("chain.minus5", "− 5", "− 5");
  add("chain.minus20x4", "−20 four times", "−20 четири пъти");
  add("chain.plus80", "+80", "+80");
  add("chain.halveTwice", "halve twice", "наполовина два пъти");
  add("chain.times4", "×4", "×4");
  add("chain.plus3x3", "+3 three times", "+3 три пъти");
  add("chain.minus9", "−9", "−9");

  addLevel("L0", "Math Words", "Думите в математика", "Find the calculation words in the story.", "Разчитаме думите в текстовите задачи.", "Say the story type before you calculate.", "Кажи каква е задачата, преди да смяташ.", [
    ["Words are clues", "Думите са следи", "Before you calculate, ask: what kind of story is this? Parts and whole? Comparing? A change? Equal groups?", "Преди смятане попитай: какъв вид е задачата? Части и цяло, сравнение, промяна или равни групи?"],
    ["One word is not enough", "Една дума не стига", "Less than can mean compare. Read what is compared, then choose the calculation.", "По-малко може да значи сравнение. Прочети какво се сравнява, после избери действие."],
    ["The pattern repeats", "Редицата се повтаря", "They take turns: bat, cat, bat, cat. Every second place is a cat. Place 100 is even, so it is a cat.", "Прилеп и котарак се редят: прилеп, котарак, прилеп, котарак. Всеки втори път е котарак. Място 100 е четно, значи там е котарак."]
  ]);
  addLevel("L1", "Parts and Whole", "Части и цяло", "Use a part-whole bar model.", "Ползваме лентичка за цяло и части.", "Whole = part + part.", "Цяло = част + част.", [
    ["Draw the whole", "Начертай цялото", "A bar can hold the whole. Smaller bars inside are the parts.", "Лентичката показва цялото. Малките части вътре са частите."],
    ["Unknown part", "Неизвестна част", "If the whole is known, subtract the known part to find the missing part.", "Ако цялото е известно, извади известната част, за да намериш неизвестната."],
    ["Do not add too soon", "Не събирай прибързано", "Ask what is unknown: a whole or a part?", "Попитай какво е неизвестно: цяло или част?"]
  ]);
  addLevel("L2", "Two-Bar Comparing", "Сравняваме с две ленти", "Align two bars to compare.", "Подравняваме две ленти, за да сравним.", "Bigger = smaller + difference.", "По-голямо = по-малко + разлика.", [
    ["Line up the starts", "Подравни началата", "Two comparison bars must start at the same place. The extra strip is the difference.", "Двете ленти започват от едно място. Допълнителната част е разликата."],
    ["Less than compares two numbers", "По-малко сравнява две числа", "A is 30 less than B means B is A plus 30.", "A е с 30 по-малко от B значи B е A плюс 30."],
    ["Name both numbers", "Назови двете числа", "Write the smaller number, the bigger number, and the difference before you calculate.", "Запиши по-малкото число, по-голямото и разликата, преди да смяташ."]
  ]);
  addLevel("L3", "Times & Half", "Пъти повече и наполовина", "Draw one part, then copy it.", "Начертаваме една част и я копираме.", "Times means equal parts.", "Пъти повече означава равни части.", [
    ["One part first", "Първо една част", "Draw one part. Twice as many means two copies of it.", "Начертай една част. Два пъти повече значи две такива части."],
    ["Half means divide by 2", "Половина значи деля на 2", "Half is not minus 2. It is one of two equal parts.", "Половина не е минус 2. Тя е една от две равни части."],
    ["Two and a half", "Две и половина", "Two and a half parts means 2 full parts and one half part.", "Две и половина части значи 2 цели части и още половин част."]
  ]);
  addLevel("L4", "Think Backwards!", "Мисли обратно!", "Undo the calculations from the end.", "Обръщаме действията от края.", "Last step first, opposite calculation.", "От края към началото, с обратни действия.", [
    ["Run the chain forward", "Пусни веригата напред", "A number goes through +3, then ×2, and becomes 14.", "Число минава през +3, после ×2 и става 14."],
    ["Undo from the end", "Върни от края", "Start at 14. Undo ×2 with :2, then undo +3 with −3.", "Започни от 14. Обърни ×2 с :2, после обърни +3 с −3."],
    ["Check forward", "Провери напред", "After finding the start, replay the chain forward to check.", "Когато намериш началото, пусни веригата напред за проверка."]
  ]);
  addLevel("L5", "Two Clues", "Две улики", "Write both clues before you calculate.", "Записваме и двете улики, преди да смятаме.", "Put both clues on bars.", "Слагаме и двете улики върху ленти.", [
    ["Two clues, one drawing", "Две улики, един чертеж", "Nora is 1 part, Dora is 2 parts, Lora is 3 parts.", "Нора е 1 част, Дора е 2 части, Лора е 3 части."],
    ["Six equal units", "Шест равни части", "1 + 2 + 3 = 6 units. If 6 units are 756, one unit is 126.", "1 + 2 + 3 = 6 части. Ако 6 части са 756, една част е 126."],
    ["Overlapping sums", "Сборове с обща част", "If Y2 appears in both sums, adding the sums counts Y2 twice.", "Ако Y2 участва и в двата сбора, при събиране Y2 се брои два пъти."]
  ]);
  addLevel("L6", "Speed & Time", "Скорост и време", "Keep km and hours with the numbers.", "Пишем км и часа до числата.", "Distance = speed × time.", "Разстояние = скорост × време.", [
    ["One rate line", "Една линия за скорост", "Kilometers per hour tells how far in one hour.", "Километри в час показва колко километра за един час."],
    ["Fractions of an hour", "Части от час", "Half an hour is 1/2 h. A quarter hour is 1/4 h.", "Половин час е 1/2 час. Четвърт час е 1/4 час."],
    ["Reverse with division", "Обратно с деление", "Total distance divided by days gives kilometers per day.", "Общото разстояние, разделено на дни, дава километри на ден."]
  ]);
  addLevel("L7", "Groups & Changes", "Групи и промени", "One whole group counts as one.", "Цялата група броим като едно.", "Equal groups, and before-after changes.", "Равни групи и промяна преди-след.", [
    ["Make one group", "Направи една група", "One witch has 2 ravens and 3 cats: 5 heads and 16 legs.", "Една вещица има 2 гарвана и 3 котарака: 5 глави и 16 крака."],
    ["Check both counts", "Провери по два начина", "60 heads : 5 = 12 groups. 192 legs : 16 = 12 groups too.", "60 глави : 5 = 12 групи. 192 крака : 16 = също 12 групи."],
    ["Before, change, after", "Преди, промяна, след", "The thermos went from 1000 g to 815 g. The change is 185 g, half of the tea.", "Термосът бил 1000 г, после 815 г. Промяната е 185 г, половината чай."]
  ]);

  add("L0.goal", "Spot the math words, then choose the matching action.", "Открий математическите думи, после избери подходящото действие.");
  add("L1.goal", "Find the whole or the missing part with a bar.", "Намери цялото или липсващата част с лентичка.");
  add("L2.goal", "Compare two bars and name the missing piece.", "Сравни две ленти и назови липсващата част.");
  add("L3.goal", "Use equal parts to solve times and half stories.", "Използвай равни части за задачи с пъти и половина.");
  add("L4.goal", "Take the potion mystery from the end back to the beginning.", "Върни загадката на отвара от края към началото.");
  add("L5.goal", "Keep both clues visible until the hidden number appears.", "Дръж и двете улики пред очи, докато скритото число се появи.");
  add("L6.goal", "Match speed with time to find each distance.", "Свържи скоростта с времето, за да намериш всяко разстояние.");
  add("L7.goal", "Count one group, then use it to unlock the bigger story.", "Преброй една група, после я използвай за голямата задача.");

  addExercise("L0", "e1", "Which calculation is hiding in: 30 less than?", "Кое изчисление се крие в: с 30 по-малко от?", "It compares two numbers.", "Това сравнява две числа.", "Draw two bars with the same start.", "Начертай две ленти с общо начало.", "The extra strip is 30, so choose compare.", "Допълнителната част е 30, затова избери сравнение.");
  addExercise("L0", "e2", "What does twice as many ask you to use?", "Какво използваш при два пъти повече?", "Times means equal copies.", "Пъти значи равни копия.", "Two copies of one unit is ×2.", "Две копия на една част е ×2.", "Choose product, not sum.", "Избери произведение, не сбор.");
  addExercise("L0", "e3", "Which calculation is half of the tea?", "Кое действие подсказва половината чай?", "Half means two equal parts.", "Половина значи две равни части.", "Find one of the two equal parts.", "Намираш една от двете равни части.", "Use divide by 2.", "Използвай деление на 2.");
  addExercise("L0", "e4", "Each sip changes the potion by the same amount. Which idea?", "Всяка глътка променя отварата с еднакво количество. Коя идея е това?", "Each points to equal groups or repeated steps.", "Всяка сочи равни групи или повтаряне.", "Repeated equal steps can be multiplied.", "Повтарящи се равни стъпки може да се умножат.", "Choose × when the same amount repeats.", "Избери ×, когато едно и също количество се повтаря.");
  addExercise("L0", "e5", "The story says altogether. Which calculation fits?", "В задачата пише общо. Кое действие подхожда?", "Altogether asks for a whole.", "Общо търси цяло.", "Parts join to make the whole.", "Частите се събират в цяло.", "Choose sum.", "Избери сбор.");
  addExercise("L0", "e6", "The story says are left after giving away. Which idea fits?", "В задачата пише остават след даване. Коя идея подхожда?", "This is a change story.", "Това е задача за промяна.", "A part is taken away from the start.", "Част се отнема от началото.", "Choose difference.", "Избери разлика.");
  addExercise("L0", "e7", "Match each word clue to its calculation.", "Свържи всяка дума с подходящото действие.", "Read one card at a time.", "Чети по една карта.", "Ask what the word usually means.", "Попитай какво подсказва думата.", "Check if it joins, removes, copies, or halves.", "Провери дали събира, маха, копира или дели наполовина.");
  addExercise("L0", "e8", "They repeat: bat, cat. What is at places 28, 36, and 100? Type the animal.", "Фигурите се редят: прилеп, котка. Какво има на места 28, 36 и 100? Напиши животното.", "The same 2 keep repeating: bat, cat.", "Двете се редят все едно след друго: прилеп, котарак.", "Place 2 is cat, place 4 is cat - every even place is cat.", "Място 2 е котарак, място 4 е котарак - всяко четно място е котарак.", "All even positions are the cat.", "Всички четни места са котката.");

  addExercise("L1", "e1", "Thermos + tea = 1000 g. Which bar is unknown?", "Термос + чай = 1000 г. Коя лента е неизвестна?", "Mark the whole and the parts with bars.", "Обозначи с лентичка цялото и частите.", "1000 g is the whole.", "1000 г е цялото.", "The thermos is the missing part.", "Термосът е неизвестната част.");
  addExercise("L1", "e2", "756 spells are Nora + Dora + Lora. Which part do we draw first?", "756 вълшебства са Нора + Дора + Лора. Коя част начертаваме първо?", "Start with the smallest named part.", "Започни с най-малката назована част.", "Nora is one part in the drawing.", "Нора е една част в чертежа.", "The whole is all three girls together.", "Цялото са трите момичета заедно.");
  addExercise("L1", "e3", "Whole 588 has known part 263. Which part gets the question mark?", "Цялото е 588, известната част е 263. Коя част получава въпросителна?", "A known part already has a number.", "Известната част вече има число.", "The other part is missing.", "Другата част липсва.", "Mark the missing part with ?.", "Отбележи неизвестната част с ?.");
  addExercise("L1", "e4", "588 = 263 + ?. Find the missing part.", "588 = 263 + ?. Намери неизвестната част.", "Unknown part = whole − known part.", "Неизвестна част = цяло − известна част.", "Compute 588 − 263.", "Пресметни 588 − 263.", "The missing part is 325.", "Неизвестната част е 325.");
  addExercise("L1", "e5", "1000 − 588 = ?. What mass is left?", "1000 − 588 = ?. Каква маса остава?", "This is whole minus part.", "Това е цяло минус част.", "Subtract the tea that was poured.", "Извади изпития чай.", "1000 − 588 = 412.", "1000 − 588 = 412.");
  addExercise("L1", "e6", "Check the whole: 412 g + 588 g = ?", "Провери цялото: 412 г + 588 г = ?", "Now the unknown is the whole.", "Сега неизвестното е цялото.", "Whole = part + part.", "Цяло = част + част.", "412 + 588 = 1000.", "412 + 588 = 1000.");

  addExercise("L2", "e1", "Short broom is 30 cm. Nora's broom is 8 cm longer. Which bar is unknown?", "Късата метла е 30 см. Метлата на Нора е с 8 см по-дълга. Коя лента е неизвестна?", "Line up the starts of both bars.", "Подравни началата на двете ленти.", "Longer = shorter + difference.", "По-дълга = по-къса + разлика.", "The long broom gets the question mark.", "По-дългата метла получава въпросителна.");
  addExercise("L2", "e2", "A is 30 less than B. If B is 90, which bar is A?", "A е с 30 по-малко от B. Ако B е 90, коя лента е A?", "Less than tells a comparison.", "По-малко показва сравнение.", "A is the smaller number.", "A е по-малкото число.", "Choose the first product bar.", "Избери лентата за първото произведение.");
  addExercise("L2", "e3", "Bigger number is 160. Smaller number is unknown. Which strip is the difference?", "По-голямото число е 160. По-малкото е неизвестно. Коя част е разликата?", "The difference is the extra strip.", "Разликата е допълнителната част.", "It sits after the smaller bar.", "Тя стои след по-малката лента.", "Mark the difference strip.", "Отбележи частта разлика.");
  addExercise("L2", "e4", "Second product is 30 more than first. Second is 150. What is first?", "Второто произведение е с 30 повече от първото. Второто е 150. Колко е първото?", "First is the smaller number.", "Първото е по-малкото число.", "Smaller = bigger − difference.", "По-малко = по-голямо − разлика.", "150 − 30 = 120.", "150 − 30 = 120.");
  addExercise("L2", "e5", "First product is 120. Second is 30 more. What is second?", "Първото произведение е 120. Второто е с 30 повече. Колко е второто?", "Second is the bigger number.", "Второто е по-голямото число.", "Bigger = smaller + difference.", "По-голямо = по-малко + разлика.", "120 + 30 = 150.", "120 + 30 = 150.");
  addExercise("L2", "e6", "A broom is 34 cm. Another is 8 cm longer. How long is the longer broom?", "Една метла е 34 см. Друга е с 8 см по-дълга. Колко е по-дългата?", "Longer means a bigger number.", "По-дълга значи по-голямо число.", "Add the difference to the shorter length.", "Прибави разликата към по-късата дължина.", "34 + 8 = 42.", "34 + 8 = 42.");

  addExercise("L3", "e1", "Match each times-phrase.", "Свържи всеки израз за умножение.", "Times as many uses equal units.", "Пъти повече използва равни части.", "Half uses division by 2.", "Половина използва деление на 2.", "Match the phrase to its calculation.", "Свържи израза с действието.");
  addExercise("L3", "e2", "Match the relationship words.", "Свържи думите за връзки.", "Two and a half is 2.5 units.", "Две и половина са 2,5 части.", "Each points to equal groups.", "Всяка сочи равни групи.", "A factor is a multiplier.", "Множителят участва в произведение.");
  addExercise("L3", "e3", "Dora learned twice as many spells as Nora. Nora learned 126. How many did Dora learn?", "Дора научила два пъти повече вълшебства от Нора. Нора научила 126. Колко научила Дора?", "Draw Nora as one unit.", "Начертай Нора като една част.", "Dora has two equal units.", "Дора има две равни части.", "126 × 2 = 252.", "126 × 2 = 252.");
  addExercise("L3", "e4", "A broom is two and a half steps. One step is 50 cm. How long is the broom?", "Метлата е две и половина крачки. Една крачка е 50 см. Колко е дълга метлата?", "Two and a half means 2 full units and a half.", "Две и половина значи 2 цели части и половина.", "Half of 50 is 25.", "Половината от 50 е 25.", "50 + 50 + 25 = 125.", "50 + 50 + 25 = 125.");
  addExercise("L3", "e5", "Which bar shows two equal units?", "Коя лента показва две равни части?", "One unit is the base.", "Една част е основата.", "Twice as many has two copies.", "Два пъти повече има две копия.", "Choose 2 units.", "Избери 2 части.");
  addExercise("L3", "e6", "Whole is 64. Which bar means half of it?", "Цялото е 64. Коя лента означава половината?", "Half is one of two equal parts.", "Половина е една от две равни части.", "It is smaller than the whole.", "Тя е по-малка от цялото.", "Choose the half bar.", "Избери лентата половина.");

  addExercise("L4", "e1", "Forward chain is +3, then ×2. Choose the undo order.", "Веригата напред е +3, после ×2. Избери реда за обратно мислене.", "Think backwards!", "Мисли обратно!", "Undo the last calculation first.", "Първо обърни последното действие.", "×2 becomes :2, then +3 becomes −3.", "×2 става :2, после +3 става −3.");
  addExercise("L4", "e2", "Forward chain is ×2, then +5. Choose the undo order.", "Веригата напред е ×2, после +5. Избери реда за обратно мислене.", "Start from the end.", "Започни от края.", "+5 is undone by −5.", "+5 се обръща с −5.", "Then ×2 is undone by :2.", "После ×2 се обръща с :2.");
  addExercise("L4", "e3", "I think of a number. ×2, then +5 gives 21. What is the number?", "Мисля си число. ×2, после +5 дава 21. Кое е числото?", "Start at 21 and undo +5.", "Започни от 21 и обърни +5.", "21 − 5 = 16.", "21 − 5 = 16.", "16 : 2 = 8. Check: 8 × 2 + 5 = 21.", "16 : 2 = 8. Проверка: 8 × 2 + 5 = 21.");
  addExercise("L4", "e4", "Potion chain ends at 18. First undo three +3 sips. What number do you get?", "Веригата на отварата завършва на 18. Първо обърни трите глътки +3. Какво получаваш?", "Three +3 sips make +9.", "Три глътки +3 правят +9.", "Undo +9 with −9.", "Обърни +9 с −9.", "18 − 9 = 9.", "18 − 9 = 9.");
  addExercise("L4", "e5", "Now undo two halvings. From 9, what number was before the halvings?", "Сега обърни две деления наполовина. От 9 кое число е било преди тях?", "One halving is undone by ×2.", "Едно делене наполовина се обръща с ×2.", "Two halvings are undone by ×4.", "Две деления наполовина се обръщат с ×4.", "9 × 4 = 36.", "9 × 4 = 36.");
  addExercise("L4", "e6", "Finally undo four sips of −20. What was the starting potion number?", "Накрая обърни четири глътки по −20. Какво е началното число на отварата?", "Four sips of −20 make −80.", "Четири глътки по −20 правят −80.", "Undo −80 with +80.", "Обърни −80 с +80.", "36 + 80 = 116. Check by replaying the chain forward!", "36 + 80 = 116. Провери, като пуснеш веригата напред!");

  addExercise("L5", "e1", "Nora is 1 unit, Dora 2, Lora 3. Which bar is the whole 756?", "Нора е 1 част, Дора 2, Лора 3. Коя лента е цялото 756?", "Write both relationships first.", "Първо запиши и двете връзки.", "All three girls together make the whole.", "Трите момичета заедно правят цялото.", "Choose the whole bar.", "Избери лентата цяло.");
  addExercise("L5", "e2", "If 6 units are 756, which bar is one unit?", "Ако 6 части са 756, коя лента е една част?", "The model has 1 + 2 + 3 units.", "Моделът има 1 + 2 + 3 части.", "That is 6 equal units.", "Това са 6 равни части.", "One unit is the question mark.", "Една част е неизвестната.");
  addExercise("L5", "e3", "Compute one unit: 756 : 6 = ?", "Пресметни една част: 756 : 6 = ?", "Use division because 6 equal units make the whole.", "Използвай деление, защото 6 равни части правят цялото.", "756 : 6 is the value of one unit.", "756 : 6 е стойността на една част.", "One unit is 126.", "Една част е 126.");
  addExercise("L5", "e4", "Dora has 2 units. One unit is 126. How many spells did Dora learn?", "Дора има 2 части. Една част е 126. Колко вълшебства научила Дора?", "Dora is twice Nora.", "Дора е два пъти Нора.", "Use 2 equal units.", "Използвай 2 равни части.", "126 × 2 = 252.", "126 × 2 = 252.");
  addExercise("L5", "e5", "Add the two sums: 588 + 737 = ?", "Събери двата сбора: 588 + 737 = ?", "Keep both clues visible.", "Дръж и двете следи пред очи.", "You are adding (Y1+Y2) and (Y2+Y3).", "Събираш (Y1+Y2) и (Y2+Y3).", "588 + 737 = 1325.", "588 + 737 = 1325.");
  addExercise("L5", "e6", "All three years total 1000. Y2 was counted twice. Find Y2: 1325 − 1000 = ?", "Трите години общо са 1000. Y2 е броена два пъти. Намери Y2: 1325 − 1000 = ?", "The extra part is the second Y2.", "Допълнителната част е второто Y2.", "Subtract the real total once.", "Извади истинското общо веднъж.", "1325 − 1000 = 325.", "1325 − 1000 = 325.");

  addExercise("L6", "e1", "50 km/h for half an hour. How many kilometers?", "50 км/час за половин час. Колко километра?", "Half an hour is 1/2 hour.", "Половин час е 1/2 час.", "Distance = speed × time.", "Разстояние = скорост × време.", "50 × 1/2 = 25.", "50 × 1/2 = 25.");
  addExercise("L6", "e2", "90 km/h for 2 hours. How many kilometers?", "90 км/час за 2 часа. Колко километра?", "Use kilometers in one hour times hours.", "Умножи километри за един час по часовете.", "90 × 2 = 180.", "90 × 2 = 180.", "The distance is 180 km.", "Разстоянието е 180 км.");
  addExercise("L6", "e3", "140 km/h for a quarter hour. How many kilometers?", "140 км/час за четвърт час. Колко километра?", "A quarter hour is 1/4 hour.", "Четвърт час е 1/4 час.", "Find one fourth of 140.", "Намери една четвърт от 140.", "140 : 4 = 35.", "140 : 4 = 35.");
  addExercise("L6", "e4", "Add the three legs: 25 + 180 + 35 = ?", "Събери трите части от пътя: 25 + 180 + 35 = ?", "Keep all distances in kilometers.", "Всички разстояния са в километри.", "Add the three legs.", "Събери трите отсечки.", "25 + 180 + 35 = 240.", "25 + 180 + 35 = 240.");
  addExercise("L6", "e5", "240 km in 5 days. How many kilometers per day?", "240 км за 5 дни. Колко километра на ден?", "Kilometers per day means one day.", "Километри на ден значи за един ден.", "Use total distance : days.", "Използвай общо разстояние : дни.", "240 : 5 = 48.", "240 : 5 = 48.");
  addExercise("L6", "e6", "48 km/day over 8 hours. How many kilometers per hour?", "48 км/ден за 8 часа. Колко километра в час?", "Now one step is one hour.", "Сега една стъпка е един час.", "Divide kilometers per day by hours.", "Раздели километри за ден на часовете.", "48 : 8 = 6.", "48 : 8 = 6.");

  addExercise("L7", "e1", "One group has 2 ravens and 3 cats. How many heads in one group?", "Една група има 2 гарвана и 3 котарака. Колко глави има в една група?", "Each animal has one head.", "Всяко животно има една глава.", "2 + 3 animals means 5 heads.", "2 + 3 животни значи 5 глави.", "One group has 5 heads.", "Една група има 5 глави.");
  addExercise("L7", "e2", "In one group: 2 ravens with 2 legs, 3 cats with 4 legs. How many legs?", "В една група: 2 гарвана с 2 крака, 3 котарака с 4 крака. Колко крака?", "Ravens: 2 × 2 legs.", "Гарвани: 2 × 2 крака.", "Cats: 3 × 4 legs.", "Котараци: 3 × 4 крака.", "4 + 12 = 16 legs.", "4 + 12 = 16 крака.");
  addExercise("L7", "e3", "There are 60 heads. One group has 5 heads. How many groups?", "Има 60 глави. Една група има 5 глави. Колко групи?", "60 : 5 = 12", "60 : 5 = 12", "Check with legs: 192 : 16 = 12.", "Провери с краката: 192 : 16 = 12.", "There are 12 groups.", "Има 12 групи.");
  addExercise("L7", "e4", "12 groups mean how many ravens and cats? Type 24,36.", "12 групи означават колко гарвана и котарака? Напиши 24,36.", "Each group has 2 ravens.", "Всяка група има 2 гарвана.", "Each group has 3 cats.", "Всяка група има 3 котарака.", "Ravens: 12 × 2 = 24. Cats: 12 × 3 = 36.", "Гарвани: 12 × 2 = 24. Котараци: 12 × 3 = 36.");
  addExercise("L7", "e5", "Thermos changed from 1000 g to 815 g after half the tea was drunk. What was the whole tea mass?", "Термосът бил 1000 г, после 815 г след изпиване на половината чай. Колко е бил целият чай?", "The change is 1000 − 815.", "Промяната е 1000 − 815.", "185 g is half of the tea.", "185 г е половината чай.", "Whole tea = 185 × 2 = 370 g.", "Целият чай = 185 × 2 = 370 г.");
  addExercise("L7", "e6", "If the whole tea was 370 g and full thermos was 1000 g, how much did the empty thermos weigh?", "Ако целият чай е 370 г, а пълният термос е 1000 г, колко тежи празният термос?", "Full thermos = thermos + tea.", "Пълен термос = термос + чай.", "Unknown part = whole − known part.", "Неизвестна част = цяло − известна част.", "1000 − 370 = 630 g.", "1000 − 370 = 630 г.");

  MMA.registerMessages("en", "content", en);
  MMA.registerMessages("bg", "content", bg);
}());
