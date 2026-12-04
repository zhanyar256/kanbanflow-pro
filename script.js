const STORAGE_KEY = 'kanbanflow_pro_tasks_v1';

// Default starter tasks for immediate professional presentation
const defaultTasks = [
    {
        id: 'task-101',
        title: 'Design Multi-Tenant Database Schema',
        desc: 'Architect relational tables for tenant isolation and role-based permissions.',
        tag: 'Backend',
        priority: 'High',
        status: 'done',
        createdAt: 'Dec 01'
    },
    {
        id: 'task-102',
        title: 'Build Responsive Analytics Dashboard',
        desc: 'Implement dark-mode UI components and interactive metric cards.',
        tag: 'Frontend',
        priority: 'Medium',
        status: 'inprogress',
        createdAt: 'Dec 03'
    },
    {
        id: 'task-103',
        title: 'Configure Automated CI/CD Pipeline',
        desc: 'Set up GitHub Actions workflow for automated linting and deployment.',
        tag: 'DevOps',
        priority: 'Low',
        status: 'todo',
        createdAt: 'Dec 04'
    }
];

let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultTasks;

// DOM Elements
const taskModal = document.getElementById('taskModal');
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const taskForm = document.getElementById('taskForm');
const searchInput = document.getElementById('searchInput');

// Modal Controls
openModalBtn.addEventListener('click', () => taskModal.classList.remove('hidden'));
closeModalBtn.addEventListener('click', () => taskModal.classList.add('hidden'));
window.addEventListener('click', (e) => {
    if (e.target === taskModal) taskModal.classList.add('hidden');
});

// Create New Task
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTask = {
        id: 'task-' + Date.now(),
        title: document.getElementById('taskTitle').value.trim(),
        desc: document.getElementById('taskDesc').value.trim(),
        tag: document.getElementById('taskTag').value,
        priority: document.getElementById('taskPriority').value,
        status: 'todo',
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
    };

    tasks.unshift(newTask);
    saveAndRender();
    taskForm.reset();
    taskModal.classList.add('hidden');
});

// Search Filter
searchInput.addEventListener('input', () => renderBoard());

// Drag & Drop Handlers
function allowDrop(e) {
    e.preventDefault();
}

function drag(e) {
    e.dataTransfer.setData('text/plain', e.target.id);
}

function drop(e) {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    const targetColumn = e.target.closest('.task-list');
    if (!targetColumn) return;

    const newStatus = targetColumn.id;
    const taskIndex = tasks.findIndex(t => t.id === taskId);
    if (taskIndex > -1) {
        tasks[taskIndex].status = newStatus;
        saveAndRender();
    }
}

// Delete Task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveAndRender();
}

// Save & Render UI
function saveAndRender() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    renderBoard();
}

function renderBoard() {
    const query = searchInput.value.toLowerCase();
    const columns = {
        todo: document.getElementById('todo'),
        inprogress: document.getElementById('inprogress'),
        done: document.getElementById('done')
    };

    Object.values(columns).forEach(col => col.innerHTML = '');

    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(query) ||
        t.desc.toLowerCase().includes(query) ||
        t.tag.toLowerCase().includes(query)
    );

    const counts = { todo: 0, inprogress: 0, done: 0 };

    filteredTasks.forEach(task => {
        counts[task.status]++;
        const card = document.createElement('div');
        card.className = 'task-card';
        card.id = task.id;
        card.draggable = true;
        card.ondragstart = drag;

        card.innerHTML = `
            <div class="card-top">
                <span class="tag">${task.tag}</span>
                <button class="delete-task" onclick="deleteTask('${task.id}')" title="Delete Task">&times;</button>
            </div>
            <h4>${task.title}</h4>
            <p>${task.desc || 'No additional description provided.'}</p>
            <div class="card-footer">
                <span class="priority-pill prio-${task.priority}">${task.priority}</span>
                <span>${task.createdAt}</span>
            </div>
        `;
        columns[task.status].appendChild(card);
    });

    // Update Badges & Top Metrics
    document.getElementById('todo-badge').innerText = counts.todo;
    document.getElementById('inprogress-badge').innerText = counts.inprogress;
    document.getElementById('done-badge').innerText = counts.done;

    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'done').length;
    const inProg = tasks.filter(t => t.status === 'inprogress').length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('totalCount').innerText = total;
    document.getElementById('progressCount').innerText = inProg;
    document.getElementById('completionRate').innerText = `${rate}%`;
}

// Initialize App
renderBoard();
