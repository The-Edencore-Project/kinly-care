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
    const saved = localStorage.getItem('kinly-tasks');
    if (saved) tasks = JSON.parse(saved);
}

function goToGroupName() {
    userName = document.getElementById('your-name').value.trim();
    if (!userName) { alert('Please enter your name'); return; }
    showScreen('group-name');
}

function generateCode() {
    groupName = document.getElementById('group-name').value.trim() || 'Family Hub';
    inviteCode = Math.floor(100000 + Math.random() * 900000).toString();
    document.getElementById('invite-code').textContent = inviteCode;
    document.getElementById('copy-textarea').value = inviteCode;
    saveData();
    showScreen('code');
}

function copyCode() {
    const ta = document.getElementById('copy-textarea');
    ta.value = inviteCode;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(inviteCode)
            .then(() => showToast('Code copied! ✅'))
            .catch(() => fallbackCopy(ta));
    } else {
        fallbackCopy(ta);
    }
}

function fallbackCopy(ta) {
    ta.select();
    try {
        document.execCommand('copy')
            ? showToast('Code copied! ✅')
            : showToast('Please write it down: ' + inviteCode);
    } catch {
        showToast('Please write it down: ' + inviteCode);
    }
}

function shareCode() {
    const text = userName + ' invited you to "' + groupName + '" on Kinly Care:\nCode: ' + inviteCode;
    if (navigator.share) {
        navigator.share({ title: 'Kinly Care Invite', text })
            .catch(() => copyCode());
    } else {
        copyCode();
    }
}

function goToDashboard() {
    initDashboard();
    showScreen('dashboard');
}

function joinGroup() {
    const name = document.getElementById('join-name').value.trim();
    const code = document.getElementById('join-code').value.trim();
    if (!name) { alert('Please enter your name'); return; }
    if (!code || code.length !== 6) { alert('Please enter a valid 6‑digit code'); return; }
    userName = name;
    groupName = 'Family Hub';
    initDashboard();
    showScreen('dashboard');
}

function initDashboard() {
    document.getElementById('display-group-name').textContent = groupName;
    document.getElementById('today-date').textContent =
        new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    loadData();
    renderTasks();
}

function addTask() {
    const inp = document.getElementById('new-task');
    const text = inp.value.trim();
    if (!text) return;
    tasks.push({ id: Date.now(), text, addedBy: userName, claimedBy: null });
    inp.value = '';
    saveData();
    renderTasks();
}

function claimTask(id) {
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    t.claimedBy = t.claimedBy === userName ? null : (t.claimedBy || userName);
    saveData();
    renderTasks();
}

function renderTasks() {
    const list = document.getElementById('task-list');
    if (tasks.length === 0) {
        list.innerHTML = '<p class="center-text note-text" style="padding:40px 20px;">Nothing yet. Add something above ✨</p>';
        return;
    }
    list.innerHTML = tasks.map(t => `
        <div class="task-item">
            <div class="task-text">${escapeHtml(t.text)}</div>
            <div class="task-meta">Added by ${escapeHtml(t.addedBy)}</div>
            ${t.claimedBy
                ? `<div class="task-meta">✅ ${escapeHtml(t.claimedBy)} is doing this</div>
                   <button class="btn-unclaim" onclick="claimTask(${t.id})">Undo</button>`
                : `<button class="btn-claim" onclick="claimTask(${t.id})">I'll do this</button>`
            }
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('btn-create').addEventListener('click', () => showScreen('create-name'));
    document.getElementById('btn-join').addEventListener('click', () => showScreen('join'));
    document.getElementById('btn-continue-name').addEventListener('click', goToGroupName);
    document.getElementById('back-to-welcome-1').addEventListener('click', () => showScreen('welcome'));
    document.getElementById('btn-create-code').addEventListener('click', generateCode);
    document.getElementById('back-to-name').addEventListener('click', () => showScreen('create-name'));
    document.getElementById('btn-copy').addEventListener('click', copyCode);
    document.getElementById('btn-share').addEventListener('click', shareCode);
    document.getElementById('btn-dashboard').addEventListener('click', goToDashboard);
    document.getElementById('back-to-welcome-2').addEventListener('click', () => showScreen('welcome'));
    document.getElementById('btn-join-go').addEventListener('click', joinGroup);
    document.getElementById('new-task').addEventListener('keydown', function(e) {
        if(e.key === 'Enter') addTask();
    });
});

// Auto-return to last group on app launch
document.addEventListener('DOMContentLoaded', function() {
    // ... all your existing event listeners ...

    // ↓ ADD THIS NEW BLOCK ↓
    // On app launch: skip to dashboard if we already have a group
    const savedGroup = localStorage.getItem('kinly-groupName');
    const savedUser = localStorage.getItem('kinly-userName');
    if (savedGroup && savedUser) {
        userName = savedUser;
        groupName = savedGroup;
        inviteCode = localStorage.getItem('kinly-inviteCode') || '';
        setTimeout(() => {
            initDashboard();
            showScreen('dashboard');
        }, 100);
    }
});

