(function () {
  var STORAGE_KEY = "habit-tracker:habits";

  var form = document.getElementById("habit-form");
  var nameInput = document.getElementById("habit-name");
  var nameError = document.getElementById("habit-name-error");
  var list = document.getElementById("habit-list");
  var emptyState = document.getElementById("empty-state");
  var itemTemplate = document.getElementById("habit-item-template");

  function loadHabits() {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveHabits(habits) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }

  var habits = loadHabits();

  function render() {
    list.innerHTML = "";
    emptyState.hidden = habits.length > 0;

    var today = HabitLogic.todayLocalDate();

    habits.forEach(function (habit) {
      var node = itemTemplate.content.firstElementChild.cloneNode(true);
      node.dataset.id = habit.id;
      node.querySelector(".habit-name").textContent = habit.name;
      node.querySelector(".habit-count").textContent =
        "Выполнено " + habit.totalCount + " раз";

      var doneToday = HabitLogic.isDoneToday(habit, today);
      var toggleBtn = node.querySelector(".btn-toggle");
      toggleBtn.dataset.done = String(doneToday);
      toggleBtn.textContent = doneToday ? "Отменить" : "Выполнено";

      list.appendChild(node);
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    var result = HabitLogic.validateName(nameInput.value);

    if (!result.valid) {
      nameError.textContent = result.error;
      nameError.hidden = false;
      return;
    }

    nameError.hidden = true;
    habits.push(HabitLogic.createHabit(result.name));
    saveHabits(habits);
    render();

    nameInput.value = "";
    nameInput.focus();
  }

  function handleListClick(event) {
    var button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    var card = button.closest(".habit-card");
    var id = card.dataset.id;
    var habit = habits.find(function (h) {
      return h.id === id;
    });
    if (!habit) {
      return;
    }

    if (button.dataset.action === "toggle") {
      var update = HabitLogic.toggleCompletion(habit);
      habit.totalCount = update.totalCount;
      habit.lastCompletedDate = update.lastCompletedDate;
      saveHabits(habits);
      render();
      return;
    }

    if (button.dataset.action === "delete") {
      var confirmed = window.confirm(
        'Удалить привычку "' + habit.name + '"?'
      );
      if (!confirmed) {
        return;
      }
      habits = habits.filter(function (h) {
        return h.id !== id;
      });
      saveHabits(habits);
      render();
    }
  }

  form.addEventListener("submit", handleSubmit);
  list.addEventListener("click", handleListClick);

  render();
})();
