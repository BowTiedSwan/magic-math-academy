(function () {
  "use strict";

  var MMA = window.MMA || {};
  MMA.vocab = MMA.vocab || {};

  var cards = [
    { id: "t1", cat: "add", term: "сбор", def: "Резултатът при събиране: 2 + 3 = 5, сборът е 5.", en: "sum", enDef: "The result of adding: 2 + 3 = 5, the sum is 5." },
    { id: "t2", cat: "add", term: "събираемо", def: "Всяко число, което събираме.", en: "addend", enDef: "Each number being added." },
    { id: "t3", cat: "add", term: "разлика", def: "Резултатът при изваждане: 7 − 4 = 3.", en: "difference", enDef: "The result of subtracting: 7 − 4 = 3." },
    { id: "t4", cat: "add", term: "умаляемо", def: "Числото, от което изваждаме.", en: "minuend", enDef: "The number we subtract from." },
    { id: "t5", cat: "add", term: "умалител", def: "Числото, което изваждаме.", en: "subtrahend", enDef: "The number being subtracted." },
    { id: "t6", cat: "mul", term: "произведение", def: "Резултатът при умножение: 3 × 4 = 12.", en: "product", enDef: "The result of multiplying: 3 × 4 = 12." },
    { id: "t7", cat: "mul", term: "множител", def: "Числата, които умножаваме.", en: "factor", enDef: "The numbers being multiplied." },
    { id: "t8", cat: "mul", term: "частно", def: "Резултатът при деление: 12 : 4 = 3.", en: "quotient", enDef: "The result of dividing: 12 : 4 = 3." },
    { id: "t9", cat: "mul", term: "делимо", def: "Числото, което делим.", en: "dividend", enDef: "The number being divided." },
    { id: "t10", cat: "mul", term: "делител", def: "Числото, с което делим.", en: "divisor", enDef: "The number we divide by." },
    { id: "t11", cat: "words", term: "цяло", def: "Всичко заедно: всички 756 вълшебства.", en: "whole", enDef: "Everything together: all 756 spells." },
    { id: "t12", cat: "words", term: "част", def: "Едно от парчетата на цялото.", en: "part", enDef: "One piece of the whole." },
    { id: "t13", cat: "nums", term: "половина", def: "Едната от две равни части.", en: "half", enDef: "One of two equal parts." },
    { id: "t14", cat: "nums", term: "четвърт", def: "Едната от четири равни части.", en: "quarter", enDef: "One of four equal parts." },
    { id: "t15", cat: "words", term: "пъти повече", def: "Толкова копия: 2 пъти повече от 5 е 10.", en: "times as many", enDef: "That many copies: 2 times as many as 5 is 10." },
    { id: "t16", cat: "words", term: "с по-малко от", def: "Сравнява две числа: 4 е с 3 по-малко от 7.", en: "less than", enDef: "Compares two numbers: 4 is 3 less than 7." },
    { id: "t17", cat: "words", term: "с повече от", def: "Сравнява две числа: 10 е с 2 повече от 8.", en: "more than", enDef: "Compares two numbers: 10 is 2 more than 8." },
    { id: "t18", cat: "words", term: "общо", def: "Всичко, събрано заедно.", en: "altogether", enDef: "Everything added together." },
    { id: "t19", cat: "words", term: "остават", def: "Колко са след като някои си тръгват.", en: "are left", enDef: "How many remain after some go away." },
    { id: "t20", cat: "words", term: "всяка", def: "Едно за всяко нещо: всяка глътка.", en: "each", enDef: "One for every single thing: each sip." },
    { id: "t21", cat: "rate", term: "скорост", def: "Колко километра изминаваш за 1 час.", en: "speed", enDef: "How many kilometers you travel in 1 hour." },
    { id: "t22", cat: "rate", term: "разстояние", def: "Колко далеч е едно място.", en: "distance", enDef: "How far away a place is." },
    { id: "t23", cat: "rate", term: "километри в час", def: "Скоростта: километри за един час. Пише се км/час.", en: "kilometers per hour", enDef: "The speed: kilometers in one hour. Written km/h." },
    { id: "t24", cat: "mul", term: "равни групи", def: "Групи с еднакъв брой неща: 3 групи по 5.", en: "equal groups", enDef: "Groups with the same number of things: 3 groups of 5." },
    { id: "t25", cat: "mul", term: "остатък", def: "Колко остава, когато деленето не е точно: 7 : 2 = 3 и остатък 1.", en: "remainder", enDef: "What is left when dividing is not exact: 7 : 2 = 3 remainder 1." },
    { id: "t26", cat: "nums", term: "четно число", def: "Дели се точно на 2: 2, 4, 6...", en: "even number", enDef: "Divides exactly by 2: 2, 4, 6..." },
    { id: "t27", cat: "nums", term: "нечетно число", def: "Не се дели точно на 2: 1, 3, 5...", en: "odd number", enDef: "Does not divide exactly by 2: 1, 3, 5..." },
    { id: "t28", cat: "nums", term: "редица", def: "Неща, подредени по правило: прилеп, котарак, прилеп...", en: "pattern", enDef: "Things arranged by a rule: bat, cat, bat..." },
    { id: "t29", cat: "words", term: "проверка", def: "Пускаш решаването обратно, за да видиш дали е вярно.", en: "check", enDef: "Run the solving backwards to see it is right." },
    { id: "t30", cat: "words", term: "лентичка", def: "Чертание с ленти: показва цялото и частите.", en: "bar model", enDef: "A drawing with bars: shows the whole and the parts." }
  ];

  MMA.vocab.data = {
    cards: cards,
    categories: ["all", "add", "mul", "words", "rate", "nums"]
  };
  window.MMA = MMA;
}());
