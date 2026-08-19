// Чистая логика трекера привычек: без обращения к DOM и localStorage,
// чтобы функции можно было тестировать изолированно (см. js/tests.js).

var HabitLogic = (function () {
  var MAX_NAME_LENGTH = 100;

  function validateName(rawName) {
    var name = typeof rawName === "string" ? rawName.trim() : "";
    if (name.length === 0) {
      return { valid: false, error: "Введите название привычки", name: name };
    }
    if (name.length > MAX_NAME_LENGTH) {
      return {
        valid: false,
        error: "Название слишком длинное (максимум " + MAX_NAME_LENGTH + " символов)",
        name: name,
      };
    }
    return { valid: true, error: null, name: name };
  }

  // Локальная дата (не UTC) в формате YYYY-MM-DD.
  function formatLocalDate(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function todayLocalDate() {
    return formatLocalDate(new Date());
  }

  function isDoneToday(habit, today) {
    var reference = today || todayLocalDate();
    return habit.lastCompletedDate === reference;
  }

  // Возвращает новое состояние привычки после переключения отметки на сегодня.
  function toggleCompletion(habit, today) {
    var reference = today || todayLocalDate();
    if (isDoneToday(habit, reference)) {
      return {
        totalCount: Math.max(0, habit.totalCount - 1),
        lastCompletedDate: null,
      };
    }
    return {
      totalCount: habit.totalCount + 1,
      lastCompletedDate: reference,
    };
  }

  function createHabit(name) {
    return {
      id: generateId(),
      name: name,
      totalCount: 0,
      lastCompletedDate: null,
    };
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  return {
    MAX_NAME_LENGTH: MAX_NAME_LENGTH,
    validateName: validateName,
    formatLocalDate: formatLocalDate,
    todayLocalDate: todayLocalDate,
    isDoneToday: isDoneToday,
    toggleCompletion: toggleCompletion,
    createHabit: createHabit,
    generateId: generateId,
  };
})();
