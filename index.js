const STORAGE_KEY = "task-pro-tasks";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const priorityInput = document.querySelector("#priorityInput");
const taskList = document.querySelector("#taskList");
const taskTemplate = document.querySelector("#taskTemplate");
const emptyState = document.querySelector("#emptyState");
const filterButtons = document.querySelectorAll(".filter-button");
const clearCompletedButton = document.querySelector("#clearCompleted");
const totalCount = document.querySelector("#totalCount");
const activeCount = document.querySelector("#activeCount");
const doneCount = document.querySelector("#doneCount");
const todayLabel = document.querySelector("#todayLabel");

let tasks = loadTasks();
let currentFilter = "all";

todayLabel.textContent = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric"
}).format(new Date());

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: createTaskId(),
    title,
    priority: priorityInput.value,
    completed: false,
    createdAt: new Date().toISOString()
  });

  taskForm.reset();
  priorityInput.value = "normal";
  taskInput.focus();
  saveAndRender();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveAndRender();
});

taskList.addEventListener("click", (event) => {
  const item = event.target.closest(".task-item");

  if (!item) {
    return;
  }

  const taskId = item.dataset.id;

  if (event.target.matches("input[type='checkbox']")) {
    toggleTask(taskId, event.target.checked);
  }

  if (event.target.matches(".delete-button")) {
    deleteTask(taskId);
  }
});

renderTasks();

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  renderTasks();
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();

  taskList.replaceChildren();
  visibleTasks.forEach((task) => taskList.appendChild(createTaskElement(task)));

  const completedCount = tasks.filter((task) => task.completed).length;
  totalCount.textContent = tasks.length;
  activeCount.textContent = tasks.length - completedCount;
  doneCount.textContent = completedCount;
  emptyState.classList.toggle("is-visible", visibleTasks.length === 0);
  clearCompletedButton.disabled = completedCount === 0;
}

function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (currentFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function createTaskElement(task) {
  const node = taskTemplate.content.firstElementChild.cloneNode(true);
  const checkbox = node.querySelector("input");
  const title = node.querySelector(".task-title");
  const meta = node.querySelector(".task-meta");
  const badge = node.querySelector(".priority-badge");

  node.dataset.id = task.id;
  node.classList.toggle("is-completed", task.completed);
  checkbox.checked = task.completed;
  title.textContent = task.title;
  meta.textContent = formatCreatedAt(task.createdAt);
  badge.textContent = task.priority;
  badge.classList.add(`priority-${task.priority}`);

  return node;
}

function toggleTask(taskId, completed) {
  tasks = tasks.map((task) => task.id === taskId ? { ...task, completed } : task);
  saveAndRender();
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  saveAndRender();
}

function createTaskId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatCreatedAt(createdAt) {
  const date = new Date(createdAt);

  return `Added ${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date)}`;
}
