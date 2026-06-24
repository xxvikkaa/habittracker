import {
    getHabits, addHabit, deleteHabit, toggleHabit,
    loadHabits, saveHabits, exportData, importData
} from './storage.js';
import { setupCalendarNavigation } from './dom.js';
import { elements, renderAll } from './dom.js';

const ICONS = [
    '📚', '💪', '🧠', '🎨', '🏃', '🍎',
    '🧘', '📖', '💻', '🎵', '✍️', '🌱',
    '🌟', '🎯', '💡', '🌈', '🔥', '❤️'
];

let selectedIcon = '📌';

function renderIconPicker() {
    const container = document.getElementById('iconsContainer');
    container.innerHTML = '';

    ICONS.forEach(icon => {
        const btn = document.createElement('button');
        btn.className = 'icon-btn';
        btn.textContent = icon;
        btn.dataset.icon = icon;

        if (icon === selectedIcon) {
            btn.classList.add('active');
        }

        btn.addEventListener('click', () => {
            document.querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedIcon = btn.dataset.icon;
        });

        container.appendChild(btn);
    });
}

elements.addBtn.addEventListener('click', () => {
    elements.addForm.classList.remove('hidden');
    elements.habitNameInput.focus();
});

elements.cancelBtn.addEventListener('click', () => {
    elements.addForm.classList.add('hidden');
    elements.habitNameInput.value = '';
});

elements.saveBtn.addEventListener('click', () => {
    const name = elements.habitNameInput.value.trim();

    if (name === '') {
        alert('Введите название для привычки');
        return;
    }

    const newHabit = {
        id: Date.now(),
        name: name,
        icon: selectedIcon,
        completed: {}
    };

    addHabit(newHabit);
    elements.habitNameInput.value = '';
    elements.addForm.classList.add('hidden');
    renderAll();
});

elements.habitsList.addEventListener('click', (e) => {
    const target = e.target;

    if (target.classList.contains('delete-btn')) {
        const id = Number(target.dataset.id);
        deleteHabit(id);
        renderAll();
        return;
    }

    if (target.classList.contains('complete-btn')) {
        const id = Number(target.dataset.id);
        const today = new Date().toISOString().split('T')[0];
        toggleHabit(id, today);
        renderAll();
        return;
    }
});

document.getElementById('exportBtn').addEventListener('click', () => {
    exportData();
});

const importBtn = document.getElementById('importBtn');
const importInput = document.getElementById('importInput');

importBtn.addEventListener('click', () => {
    importInput.click();
});

importInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        importData(file);
        importInput.value = '';
    }
});

function toggleTheme() {
    document.body.classList.toggle('dark-theme');

    const isDark = document.body.classList.contains('dark-theme');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    document.getElementById('themeBtn').textContent = isDark ? '☀️' : '🌙';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        document.getElementById('themeBtn').textContent = '☀️';
    } else {
        document.getElementById('themeBtn').textContent = '🌙';
    }
}

document.getElementById('themeBtn').addEventListener('click', toggleTheme);

loadHabits();
loadTheme();
renderIconPicker();
renderAll();
setupCalendarNavigation();
