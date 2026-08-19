// Простой самодельный assert-раннер для js/logic.js. Без внешних библиотек.

(function () {
  var results = [];

  function test(name, fn) {
    try {
      fn();
      results.push({ name: name, pass: true });
    } catch (e) {
      results.push({ name: name, pass: false, error: e.message });
    }
  }

  function assertEqual(actual, expected, message) {
    var actualStr = JSON.stringify(actual);
    var expectedStr = JSON.stringify(expected);
    if (actualStr !== expectedStr) {
      throw new Error(
        (message ? message + ": " : "") +
          "expected " + expectedStr + ", got " + actualStr
      );
    }
  }

  function assertTrue(value, message) {
    if (value !== true) {
      throw new Error((message ? message + ": " : "") + "expected true, got " + JSON.stringify(value));
    }
  }

  // --- validateName ---

  test("validateName: пустая строка — невалидно", function () {
    var result = HabitLogic.validateName("");
    assertEqual(result.valid, false);
  });

  test("validateName: только пробелы — невалидно", function () {
    var result = HabitLogic.validateName("    ");
    assertEqual(result.valid, false);
  });

  test("validateName: обрезает пробелы по краям", function () {
    var result = HabitLogic.validateName("  Пить воду  ");
    assertEqual(result.valid, true);
    assertEqual(result.name, "Пить воду");
  });

  test("validateName: длина больше лимита — невалидно", function () {
    var longName = new Array(HabitLogic.MAX_NAME_LENGTH + 2).join("a");
    var result = HabitLogic.validateName(longName);
    assertEqual(result.valid, false);
  });

  test("validateName: длина ровно на лимите — валидно", function () {
    var name = new Array(HabitLogic.MAX_NAME_LENGTH + 1).join("a");
    var result = HabitLogic.validateName(name);
    assertEqual(result.valid, true);
  });

  // --- formatLocalDate / todayLocalDate ---

  test("formatLocalDate: форматирует как YYYY-MM-DD", function () {
    var date = new Date(2026, 0, 5); // 5 января 2026 (месяцы с 0)
    assertEqual(HabitLogic.formatLocalDate(date), "2026-01-05");
  });

  test("formatLocalDate: дополняет нулями месяц и день", function () {
    var date = new Date(2026, 8, 9); // 9 сентября 2026
    assertEqual(HabitLogic.formatLocalDate(date), "2026-09-09");
  });

  test("todayLocalDate: возвращает строку в формате YYYY-MM-DD", function () {
    var today = HabitLogic.todayLocalDate();
    assertTrue(/^\d{4}-\d{2}-\d{2}$/.test(today));
  });

  // --- isDoneToday ---

  test("isDoneToday: true, если lastCompletedDate совпадает с сегодня", function () {
    var habit = { lastCompletedDate: "2026-08-19" };
    assertEqual(HabitLogic.isDoneToday(habit, "2026-08-19"), true);
  });

  test("isDoneToday: false, если lastCompletedDate — вчера", function () {
    var habit = { lastCompletedDate: "2026-08-18" };
    assertEqual(HabitLogic.isDoneToday(habit, "2026-08-19"), false);
  });

  test("isDoneToday: false, если lastCompletedDate — null", function () {
    var habit = { lastCompletedDate: null };
    assertEqual(HabitLogic.isDoneToday(habit, "2026-08-19"), false);
  });

  // --- toggleCompletion ---

  test("toggleCompletion: отмечает выполненной сегодня, +1 к счётчику", function () {
    var habit = { totalCount: 0, lastCompletedDate: null };
    var update = HabitLogic.toggleCompletion(habit, "2026-08-19");
    assertEqual(update.totalCount, 1);
    assertEqual(update.lastCompletedDate, "2026-08-19");
  });

  test("toggleCompletion: снимает отметку сегодня, -1 к счётчику", function () {
    var habit = { totalCount: 3, lastCompletedDate: "2026-08-19" };
    var update = HabitLogic.toggleCompletion(habit, "2026-08-19");
    assertEqual(update.totalCount, 2);
    assertEqual(update.lastCompletedDate, null);
  });

  test("toggleCompletion: не уходит в минус при totalCount = 0", function () {
    var habit = { totalCount: 0, lastCompletedDate: "2026-08-19" };
    var update = HabitLogic.toggleCompletion(habit, "2026-08-19");
    assertEqual(update.totalCount, 0);
    assertEqual(update.lastCompletedDate, null);
  });

  test("toggleCompletion: отметка вчера + toggle сегодня — засчитывает как новое выполнение", function () {
    var habit = { totalCount: 5, lastCompletedDate: "2026-08-18" };
    var update = HabitLogic.toggleCompletion(habit, "2026-08-19");
    assertEqual(update.totalCount, 6);
    assertEqual(update.lastCompletedDate, "2026-08-19");
  });

  // --- createHabit ---

  test("createHabit: создаёт привычку с нулевым счётчиком и без даты", function () {
    var habit = HabitLogic.createHabit("Читать");
    assertEqual(habit.name, "Читать");
    assertEqual(habit.totalCount, 0);
    assertEqual(habit.lastCompletedDate, null);
    assertTrue(typeof habit.id === "string" && habit.id.length > 0);
  });

  test("createHabit: генерирует разные id для разных привычек", function () {
    var a = HabitLogic.createHabit("A");
    var b = HabitLogic.createHabit("B");
    assertTrue(a.id !== b.id);
  });

  // --- render results ---

  function renderResults() {
    var container = document.getElementById("test-results");
    var summary = document.getElementById("test-summary");
    var passed = results.filter(function (r) {
      return r.pass;
    }).length;
    var failed = results.length - passed;

    results.forEach(function (r) {
      var li = document.createElement("li");
      li.className = r.pass ? "test-pass" : "test-fail";
      li.textContent = (r.pass ? "✓ " : "✗ ") + r.name + (r.error ? " — " + r.error : "");
      container.appendChild(li);
    });

    summary.textContent =
      "Пройдено: " + passed + " из " + results.length + (failed > 0 ? ", провалено: " + failed : "");
    summary.className = failed > 0 ? "test-summary-fail" : "test-summary-pass";

    if (failed > 0) {
      console.error("Тесты провалены: " + failed);
    } else {
      console.log("Все тесты пройдены: " + passed);
    }
  }

  renderResults();
})();
