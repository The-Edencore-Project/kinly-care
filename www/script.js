let userName = '';
let groupName = '';
let inviteCode = '';
let tasks = [];

function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id).classList.add('active');
    window.scrollTo(0, 0);
}

function showToast(msg, dur = 2500) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), dur);
}

function escapeHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
}

function saveData() {
    localStorage.setItem('kinly-userName', userName);
    localStorage.setItem('kinly-groupName', groupName);
    localStorage.setItem('kinly-inviteCode', inviteCode);
    localStorage.setItem('kinly-tasks', JSON.stringify(tasks));
}

function loadData() {
    const savedName = localStorage.getItem('kinly-userName');
    const savedGroup = localStorage.getItem('kinly-groupName');
    const savedCode = localStorage.getItem('kinly-inviteCode');
    const savedTasks = localStorage.getItem('kinly-tasks');

    if (!savedName || !savedGroup) return false;

    userName = savedName;
    groupName = savedGroup;
    inviteCode = savedCode || '';
    tasks = savedTasks ? JSON.parse(savedTasks) : [];

    return true;
}

function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (!list) return;

    if (tasks.length === 0) {
        list.innerHTML = '<p class="empty-state">Nothing yet. Add something above ✨</p>';
        return;
    }

    list.innerHTML = tasks.map((task, i) => `
        <div class="task-card">
            <div class="task-text">${escapeHtml(task.text)}</div>

            ${task.claimedBy
                ? `
                    <div class="task-claimed">
                        ✅ ${escapeHtml(task.claimedBy)} is doing this
                    </div>
                    <button class="btn-small" onclick="unclaimTask(${i})">
                        Undo
                    </button>
                `
                : `
                    <button class="btn-claim" onclick="claimTask(${i})">
                        I'll do this
                    </button>
                `
            }
        </div>
    `).join('');
}

function createFamily() {
    const name = document.getElementById('input-name').value.trim();
    const family = document.getElementById('input-family-name').value.trim();

    if (!name) {
        showToast('Please enter your name');
        return;
    }

    userName = name;
    groupName = family || 'My Family';
    inviteCode = generateCode();
    tasks = [];

    saveData();

    document.getElementById('invite-code-display').textContent = inviteCode;

    showScreen('created');
}

function copyCode() {
    navigator.clipboard.writeText(inviteCode)
        .then(() => showToast('Code copied! ✅'))
        .catch(() => showToast(inviteCode));
}

function joinFamily() {
    const name = document.getElementById('join-name').value.trim();
    const code = document.getElementById('join-code').value.trim();

    if (!name) {
        showToast('Please enter your name');
        return;
    }

    if (code.length !== 6) {
        showToast('Please enter a valid 6-digit code');
        return;
    }

    userName = name;
    inviteCode = code;
    groupName = 'Family';

    saveData();

    openHub();
}

function openHub() {
    const hubTitle = document.getElementById('hub-group-name');

    if (hubTitle) {
        hubTitle.textContent = groupName;
    }

    renderTasks();
    showScreen('hub');
}

function addTask() {
    const input = document.getElementById('new-task');
    const text = input.value.trim();

    if (!text) return;

    tasks.unshift({
        text,
        addedBy: userName,
        claimedBy: null
    });

    input.value = '';

    saveData();
    renderTasks();
}

function claimTask(index) {
    tasks[index].claimedBy = userName;
    saveData();
    renderTasks();
}

function unclaimTask(index) {
    tasks[index].claimedBy = null;
    saveData();
    renderTasks();
}

function leaveFamily() {
    if (!confirm('Leave this family group?')) return;

    localStorage.clear();

    userName = '';
    groupName = '';
    inviteCode = '';
    tasks = [];

    showScreen('welcome');
}

document.addEventListener('DOMContentLoaded', () => {

    if (loadData()) {
        openHub();
        return;
    }

    document.getElementById('btn-create')
        .addEventListener('click', () => showScreen('name-entry'));

    document.getElementById('btn-join')
        .addEventListener('click', () => showScreen('join-entry'));

    document.getElementById('btn-name-next')
        .addEventListener('click', () => {
            const name = document.getElementById('input-name').value.trim();

            if (!name) {
                showToast('Please enter your name');
                return;
            }

            showScreen('family-name');
        });

    document.getElementById('btn-family-next')
        .addEventListener('click', createFamily);

    document.getElementById('btn-copy-code')
        .addEventListener('click', copyCode);

    document.getElementById('btn-join-now')
        .addEventListener('click', joinFamily);

    document.getElementById('btn-back-name')
        .addEventListener('click', () => showScreen('welcome'));

    document.getElementById('btn-back-family')
        .addEventListener('click', () => showScreen('name-entry'));

    document.getElementById('btn-back-code')
        .addEventListener('click', () => showScreen('family-name'));

    document.getElementById('btn-back-to-welcome-join')
        .addEventListener('click', () => showScreen('welcome'));

    document.getElementById('btn-leave-family')
        .addEventListener('click', leaveFamily);

    document.getElementById('btn-add-task')
        .addEventListener('click', addTask);

    document.getElementById('new-task')
        .addEventListener('keypress', e => {
            if (e.key === 'Enter') {
                addTask();
            }
        });
});
