const themeToggle = document.getElementById('theme-toggle');
const html = document.documentElement;
const THEME_STORAGE_KEY = 'task-manager-theme';

function initTheme() {
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  const prefer = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const theme = stored || prefer;

  setTheme(theme);
}

function setTheme(theme) {
  if (theme === 'dark') {
    html.setAttribute('data-theme', 'dark');
    themeToggle.classList.add('dark');
    themeToggle.setAttribute('aria-pressed', 'true');
    themeToggle.querySelector('.theme-icon').textContent = '??';
  } else {
    html.removeAttribute('data-theme');
    themeToggle.classList.remove('dark');
    themeToggle.setAttribute('aria-pressed', 'false');
    themeToggle.querySelector('.theme-icon').textContent = '?';
  }
  localStorage.setItem(THEME_STORAGE_KEY, theme);
}

function toggleTheme() {
  const current = html.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  setTheme(next);
}

themeToggle.addEventListener('click', toggleTheme);

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskError = document.getElementById('form-error');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const completedCount = document.getElementById('completed-count');
const filterButtons = document.querySelectorAll('.filter-btn');

const STORAGE_KEY = 'task-manager-tasks';
let tasks = [];
let filter = 'all';

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateStats() {
  const total = tasks.length;
  const done = tasks.filter(task => task.completed).length;
  taskCount.textContent = `${total} task${total === 1 ? '' : 's'}`;
  completedCount.textContent = `${done} completed`;
}

function createTaskElement(task) {
  const listItem = document.createElement('li');
  listItem.className = 'task-item';
  listItem.dataset.id = task.id;
  if (task.completed) {
    listItem.classList.add('completed');
  }

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.id = `task-${task.id}`;
  checkbox.addEventListener('change', () => toggleTaskCompletion(task.id));

  const label = document.createElement('label');
  label.className = `task-label${task.completed ? ' completed' : ''}`;
  label.setAttribute('for', checkbox.id);
  label.textContent = task.text;

  const actions = document.createElement('div');
  actions.className = 'task-actions';

  const deleteButton = document.createElement('button');
  deleteButton.type = 'button';
  deleteButton.className = 'delete';
  deleteButton.textContent = 'Delete';
  deleteButton.addEventListener('click', () => removeTask(task.id));

  actions.appendChild(deleteButton);
  listItem.append(checkbox, label, actions);

  return listItem;
}

function getVisibleTasks() {
  return tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });
}

function updateFilterButtons() {
  filterButtons.forEach(button => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', isActive.toString());
  });
}

function renderTasks() {
  taskList.innerHTML = '';
  const visibleTasks = getVisibleTasks();

  if (visibleTasks.length === 0) {
    const emptyMessage = document.createElement('li');
    emptyMessage.className = 'empty-state';
    emptyMessage.textContent = tasks.length
      ? 'No tasks match this filter.'
      : 'No tasks yet. Add a new task to get started.';
    taskList.appendChild(emptyMessage);
  } else {
    visibleTasks.forEach(task => taskList.appendChild(createTaskElement(task)));
  }

  updateStats();
  updateFilterButtons();
}

function showError(message) {
  taskError.textContent = message;
  taskInput.setAttribute('aria-invalid', 'true');
}

function clearError() {
  taskError.textContent = '';
  taskInput.setAttribute('aria-invalid', 'false');
}

function addTask(text) {
  const trimmedText = text.trim();
  if (!trimmedText) {
    showError('Please enter a task before adding.');
    taskInput.focus();
    return;
  }

  clearError();

  tasks.unshift({
    id: Date.now().toString(),
    text: trimmedText,
    completed: false,
  });

  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

taskInput.addEventListener('input', () => {
  if (taskError.textContent) {
    clearError();
  }
});

function removeTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleTaskCompletion(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      tasks = JSON.parse(stored);
    } catch {
      tasks = [];
    }
  }
}

function setFilter(newFilter) {
  if (filter === newFilter) return;
  filter = newFilter;
  renderTasks();
}

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  addTask(taskInput.value);
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => setFilter(button.dataset.filter));
});

window.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadTasks();
  renderTasks();
});
