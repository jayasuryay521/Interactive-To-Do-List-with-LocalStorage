// get saved tasks from the browser
function load() {
  try {
    const data = JSON.parse(localStorage.getItem("tasks"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// save tasks in the browser
function save() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

let tasks = load();
let filter = "all";

const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const count = document.getElementById("count");
const filters = document.getElementById("filters");
const clearButton = document.getElementById("clear");

// shows the tasks on the page
function render() {
  list.innerHTML = "";

  // pick which tasks to show
  const visible = tasks.filter(task => {
    if (filter === "active") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });

  visible.forEach(task => {
    const li = document.createElement("li");
    li.dataset.id = task.id;
    li.className = task.done ? "done" : "";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.dataset.action = "toggle";

    const span = document.createElement("span");
    span.textContent = task.text;

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.dataset.action = "delete";

    li.append(checkbox, span, del);
    list.append(li);
  });

  // show how many tasks are left
  count.textContent = tasks.filter(task => !task.done).length + " left";
}

// adds a new task
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;

  tasks.push({ id: Date.now(), text: text, done: false });
  input.value = "";
  save();
  render();
});

// ticks or deletes a task
list.addEventListener("click", e => {
  const action = e.target.dataset.action;
  if (!action) return;

  const id = Number(e.target.closest("li").dataset.id);

  if (action === "delete") {
    tasks = tasks.filter(task => task.id !== id);
  }

  if (action === "toggle") {
    const task = tasks.find(task => task.id === id);
    task.done = !task.done;
  }

  save();
  render();
});

// All, Active and Done buttons
filters.addEventListener("click", e => {
  if (!e.target.dataset.filter) return;
  filter = e.target.dataset.filter;
  render();
});

// Clear completed button
clearButton.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.done);
  save();
  render();
});

render();
// extra design features
function updateExtras() {
  const done = tasks.filter(task => task.done).length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;

  document.getElementById("bar").style.width = percent + "%";
  document.getElementById("percent").textContent = percent + "% completed";

  filters.querySelectorAll("button").forEach(button => {
    button.classList.toggle("selected", button.dataset.filter === filter);
  });
}

document.getElementById("date").textContent =
  new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

// run updateExtras every time the counter is redrawn
new MutationObserver(updateExtras).observe(count, { childList: true });
updateExtras();