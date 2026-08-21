// --- Task Manager: CRUD + localStorage + фильтры ---

const STORAGE_KEY = 'task-manager-tasks';

const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const prioritySelect = document.getElementById('task-priority');
const list = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const taskCount = document.getElementById('task-count');
const clearDoneBtn = document.getElementById('clear-done');
const filterButtons = document.querySelectorAll('.filter-btn');

let tasks = loadTasks();
let currentFilter = 'all';

// --- Работа с localStorage ---
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Не удалось загрузить задачи:', e);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// --- CRUD операции ---
function addTask(text, priority) {
  tasks.push({
    id: Date.now().toString(),
    text,
    priority,
    done: false,
    createdAt: new Date().toISOString()
  });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) task.done = !task.done;
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function clearDoneTasks() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  render();
}

// --- Фильтрация ---
function getFilteredTasks() {
  if (currentFilter === 'active') return tasks.filter(t => !t.done);
  if (currentFilter === 'done') return tasks.filter(t => t.done);
  return tasks;
}

// --- Рендер ---
function render() {
  const filtered = getFilteredTasks();
  list.innerHTML = '';

  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item' + (task.done ? ' done' : '');

    li.innerHTML = `
      <input type="checkbox" ${task.done ? 'checked' : ''} data-id="${task.id}">
      <span class="priority-dot ${task.priority}"></span>
      <span class="task-text"></span>
      <button class="delete-btn" data-id="${task.id}" aria-label="Удалить">×</button>
    `;

    // textContent, а не innerHTML — защита от XSS через введённый текст
    li.querySelector('.task-text').textContent = task.text;

    list.appendChild(li);
  });

  emptyState.classList.toggle('show', filtered.length === 0);

  const activeCount = tasks.filter(t => !t.done).length;
  taskCount.textContent = `${activeCount} активных из ${tasks.length}`;
}

// --- События ---
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text, prioritySelect.value);
  input.value = '';
  input.focus();
});

list.addEventListener('click', (e) => {
  if (e.target.matches('input[type="checkbox"]')) {
    toggleTask(e.target.dataset.id);
  }
  if (e.target.matches('.delete-btn')) {
    deleteTask(e.target.dataset.id);
  }
});

clearDoneBtn.addEventListener('click', clearDoneTasks);

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

// --- Первый рендер ---
render();
