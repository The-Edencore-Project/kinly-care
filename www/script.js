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
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), dur);
}

function escapeHtml(s) {
    const d = document.createElement('div'); d.textContent = s; return d.innerHTML;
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
    
    if (savedName && savedGroup) {
        userName = savedName;
        groupName = savedGroup;
        inviteCode = savedCode || '';
        tasks = savedTasks ? JSON.parse(savedTasks) : [];
        return true;
    }
    return false;
}

function generateCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (tasks.length === 0) {
        list.innerHTML = '<p class="empty-state">Nothing yet. Add something above ✨</p>';
        return;
    }
    list.innerHTML = tasks.map((task, i) => {
        const claimedBy = task.claimedBy;
        return `
        <div class="task-card">
            <div class="task-text">${escapeHtml(task.text)}</div>
            ${claimedBy 
                ? `<div class="task-claimed">✅ ${escapeHtml(claimedBy)} is doing this</div>
                   <button class="btn-small" onclick="unclaimTask(${i})">Undo</button>`
                : `<button class="btn-claim" onclick="claimTask(${i})">I'll do this</button>`
            }
        </div>`;
    }).join('');
}

function createFamily() {
    const nameInput = document.getElementById('input-name');
    if (!nameInput.value.trim()) {
        showToast('Please enter your name');
        return;
    }
    userName = nameInput.value.trim();
    groupName = document.getElementById('input-family-name')?.value.trim() || 'My Family';
    inviteCode = generateCode();
    tasks = [];
    saveData();
    
    document.getElementById('display-group-name').textContent = groupName;
    document.getElementById('invite-code-display').textContent = inviteCode;
    showScreen('created');
}

function copyCode() {
    navigator.clipboard.writeText(inviteCode)
        .then(() => showToast('Code copied! ✅'))
        .catch(() => {
            const ta = document.createElement('textarea');
            ta.value = inviteCode;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Code copied! ✅');
        });
}

function joinFamily() {
    const nameInput = document.getElementById('join-name');
    const codeInput = document.getElementById('join-code');
    
    if (!nameInput.value.trim()) {
        showToast('Please enter your name');
        return;
    }
    if (!codeInput.value.trim() || codeInput.value.trim().length !== 6) {
        showToast('Please enter a valid 6-digit code');
        return;
    }
    
    userName = nameInput.value.trim();
    inviteCode = codeInput.value.trim();
    groupName = 'Edencore family';
    tasks = [
        { text: 'Washing up', addedBy: groupName, claimedBy: null }
    ];
    saveData();
    openHub();
}

function openHub() {
    document.getElementById('hub-group-name').textContent = groupName;
    renderTasks();
    showScreen('hub');
}

function addTask() {
    const input = document.getElementById('new-task');
    const text = input.value.trim();
    if (!text) return;
    
    tasks.unshift({
        text: text,
        addedBy: groupName,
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
    if (confirm('Leave this family group? Your tasks stay on this device.')) {
        localStorage.clear();
        userName = '';
        groupName = '';
        inviteCode = '';
        tasks = [];
        showScreen('welcome');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Check if returning user
    if (loadData()) {
        openHub();
        return;
    }
    
    // Welcome screen
    document.getElementById('btn-create').addEventListener('click', () => {
        showScreen('name-entry');
    });
    
    document.getElementById('btn-join').addEventListener('click', () => {
        showScreen('join-entry');
    });
    
    // Create flow
    document.getElementById('btn-name-next').addEventListener('click', () => {
        const name = document.getElementById('input-name').value.trim();
        if (!name) {
            showToast('Please enter your name');
            return;
        }
        showScreen('family-name');
    });
    
    document.getElementById('btn-family-next').addEventListener('click', () => {
        createFamily();
    });
    
    document.getElementById('btn-copy-code').addEventListener('click', copyCode);
    
    // Join flow
    document.getElementById('btn-join-now').addEventListener('click', () => {
        joinFamily();
    });
    
    // Navigation back buttons
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => {
            showScreen('welcome');
        });
    });
    
    document.getElementById('btn-back-to-welcome-join').addEventListener('click', () => {
        showScreen('welcome');
    });
    
    document.getElementById('btn-back-name').addEventListener('click', () => {
        showScreen('welcome');
    });
    
    document.getElementById('btn-back-family').addEventListener('click', () => {
        showScreen('name-entry');
    });
    
    document.getElementById('btn-back-code').addEventListener('click', () => {
        showScreen('family-name');
    });
    
    // Hub
    document.getElementById('btn-leave-family').addEventListener('click', leaveFamily);
    
    document.getElementById('btn-add-task').addEventListener('click', addTask);
    document.getElementById('new-task').addEventListener('keypress', e => {
        if (e.key === 'Enter') addTask();
    });
});
