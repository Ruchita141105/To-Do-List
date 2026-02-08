class Task {
  constructor(name, priority) {
    this.id = Date.now();
    this.name = name;
    this.priority = priority;
    this.completed = false;
  }
}

class TaskManager {
  constructor() {
    this.tasks = {};
    this.day = this.getToday();
    this.filter = "all";
    this.load();
  }

  getToday() {
    return ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
      [new Date().getDay()];
  }

  load() {
    this.tasks = JSON.parse(localStorage.getItem("tasks")) || {};
  }

  save() {
    localStorage.setItem("tasks", JSON.stringify(this.tasks));
  }

  get list() {
    return this.tasks[this.day] || [];
  }

  add(task) {
    if (!this.tasks[this.day]) this.tasks[this.day] = [];
    this.tasks[this.day].push(task);
    this.save();
  }

  render() {
    const ul = document.getElementById("task-list");
    ul.innerHTML = "";

    let tasks = this.list;
    if (this.filter === "completed") tasks = tasks.filter(t => t.completed);
    if (this.filter === "pending") tasks = tasks.filter(t => !t.completed);

    tasks.forEach((task, index) => {
      const li = document.createElement("li");
      li.className = `task ${task.priority}`;
      li.draggable = true;

      if (task.completed) li.classList.add("completed");


      li.innerHTML = `
        <span>${task.name}</span>
        <div>
          <button title="Complete">✔</button>
          <button title="Delete">❌</button>
        </div>
      `;

      li.querySelector("button:nth-child(1)").onclick = () => {
        task.completed = !task.completed;
        this.save();
        this.render();
      };

      li.querySelector("button:nth-child(2)").onclick = () => {
        this.list.splice(index, 1);
        this.save();
        this.render();
      };

      // Drag & Drop
      li.addEventListener("dragstart", e => {
        e.dataTransfer.setData("index", index);
      });

      li.addEventListener("dragover", e => e.preventDefault());

      li.addEventListener("drop", e => {
        const from = e.dataTransfer.getData("index");
        const to = index;
        [this.list[from], this.list[to]] = [this.list[to], this.list[from]];
        this.save();
        this.render();
      });

      ul.appendChild(li);
    });

    this.updateProgress();
  }

  updateProgress() {
    const total = this.list.length;
    const done = this.list.filter(t => t.completed).length;
    document.getElementById("progress-bar").style.width =
      total ? (done / total) * 100 + "%" : "0%";
  }
}

/* ================= DATE DISPLAY ================= */
function updateDate(dayName) {
  const today = new Date();
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  const currentIndex = today.getDay();
  const targetIndex = days.indexOf(dayName);
  let diff = targetIndex - currentIndex;
  if (diff < 0) diff += 7;

  const date = new Date(today);
  date.setDate(today.getDate() + diff);

  document.querySelector(".date-day").textContent =
    `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

/* ================= INIT ================= */
const manager = new TaskManager();
updateDate(manager.day);
manager.render();

/* ================= ADD TASK ================= */
const taskInput = document.getElementById("task-name");
const prioritySelect = document.getElementById("priority");

document.getElementById("add-btn").onclick = () => {
  const name = taskInput.value.trim();
  if (!name) return;

  manager.add(new Task(
    name,
    prioritySelect.value
  ));


  taskInput.value = "";
  manager.render();
};

/* ================= FILTERS ================= */
document.querySelectorAll("[data-filter]").forEach(btn => {
  btn.onclick = () => {
    manager.filter = btn.dataset.filter;
    manager.render();
  };
});

/* ================= DAYS ================= */
document.querySelectorAll(".day").forEach(btn => {
  btn.onclick = () => {
    manager.day = btn.dataset.day;
    updateDate(manager.day);
    manager.render();
  };
});

/* ================= DARK MODE ================= */
document.getElementById("dark-toggle").onclick = () => {
  document.body.classList.toggle("dark");
};
