/* =============================================
   TaskFlow — app.js
   Full task management logic with localStorage
============================================= */

// ---- State ----
let tasks = JSON.parse(localStorage.getItem('taskflow-tasks') || '[]');
let currentFilter = 'all';

// ---- DOM Helpers ----
const taskList       = document.getElementById('task-list');
const taskInput      = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');
const emptyState     = document.getElementById('empty-state');
const footerActions  = document.getElementById('footer-actions');
const progressBar    = document.getElementById('progress-bar');
const progressLabel  = document.getElementById('progress-label');
const totalCount     = document.getElementById('total-count');
const doneCount      = document.getElementById('done-count');
const remainingLabel = document.getElementById('remaining-label');

// ---- Save to localStorage ----
function save() {
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

// ---- Add Task ----
function addTask() {
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    taskInput.style.outline = '1px solid #f87171';
    setTimeout(() => { taskInput.style.outline = ''; }, 800);
    return;
  }

  const task = {
    id: Date.now(),
    text,
    priority: prioritySelect.value,
    completed: false,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };

  tasks.unshift(task);
  save();
  taskInput.value = '';
  taskInput.focus();
  render();
}

// ---- Toggle Complete ----
function toggleTask(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  save();
  render();
}

// ---- Delete Task ----
function deleteTask(id) {
  const el = document.getElementById(`task-${id}`);
  if (el) {
    el.classList.add('removing');
    el.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      save();
      render();
    }, { once: true });
  }
}

// ---- Clear Completed ----
function clearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  save();
  render();
}

// ---- Set Filter ----
function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(`filter-${filter}`).classList.add('active');
  render();
}

// ---- Render ----
function render() {
  const total     = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const active    = total - completed;
  const pct       = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Stats
  totalCount.textContent = total;
  doneCount.textContent  = completed;
  progressBar.style.width = pct + '%';
  progressLabel.textContent = pct + '% complete';

  // Footer
  footerActions.style.display = total > 0 ? 'flex' : 'none';
  remainingLabel.textContent  = `${active} task${active !== 1 ? 's' : ''} remaining`;

  // Filter tasks
  let filtered = tasks;
  if (currentFilter === 'active')    filtered = tasks.filter(t => !t.completed);
  if (currentFilter === 'completed') filtered = tasks.filter(t => t.completed);

  // Empty state
  if (filtered.length === 0) {
    emptyState.classList.add('visible');
    emptyState.querySelector('p').textContent =
      currentFilter === 'all'
        ? 'No tasks yet. Add one above!'
        : currentFilter === 'active'
        ? 'No active tasks! 🎉'
        : 'No completed tasks yet.';
  } else {
    emptyState.classList.remove('visible');
  }

  // Render list (preserve removing animations)
  const removingIds = new Set(
    [...taskList.querySelectorAll('.removing')].map(el => parseInt(el.dataset.id))
  );

  taskList.innerHTML = filtered
    .filter(t => !removingIds.has(t.id))
    .map(task => `
      <li
        class="task-item priority-${task.priority}${task.completed ? ' completed' : ''}"
        id="task-${task.id}"
        data-id="${task.id}"
      >
        <div
          class="task-checkbox${task.completed ? ' checked' : ''}"
          onclick="toggleTask(${task.id})"
          title="${task.completed ? 'Mark incomplete' : 'Mark complete'}"
          role="checkbox"
          aria-checked="${task.completed}"
          tabindex="0"
          onkeydown="if(event.key==='Enter'||event.key===' ')toggleTask(${task.id})"
        ></div>

        <div class="task-content">
          <span class="task-text">${escapeHtml(task.text)}</span>
          <div class="task-meta">
            <span class="priority-badge ${task.priority}">${task.priority}</span>
            <span>${task.createdAt}</span>
          </div>
        </div>

        <button
          class="delete-btn"
          onclick="deleteTask(${task.id})"
          title="Delete task"
          aria-label="Delete task"
        >✕</button>
      </li>
    `).join('');
}

// ---- Escape HTML to prevent XSS ----
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ---- Enter key to add task ----
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// ---- Initial Render ----
render();
