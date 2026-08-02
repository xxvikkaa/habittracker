import {
    getHabits, addHabit, deleteHabit, toggleHabit,
    loadHabits, saveHabits, exportData, importData
} from './storage.js';
import { elements, renderAll, localDate, setupCalendarNavigation } from './dom.js';

const ICONS = [
    '📌', '💪', '🧠', '🎨', '🏃', '🍎',
    '🧘', '📖', '💻', '🎵', '✍️', '🌱',
    '🌟', '🎯', '💡', '🌈', '🔥', '❤️'
];

let selectedIcon = null;
let editingId = null;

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
    editingId = null;
    elements.saveBtn.textContent = 'Сохранить';
    selectedIcon = '📌';
    document.querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
});

elements.saveBtn.addEventListener('click', () => {
    const name = elements.habitNameInput.value.trim();

    if (name === '') {
        alert('Введите название для привычки');
        return;
    }
    if (!selectedIcon) {
        alert('Выберите иконку для привычки');
        return;
    }

    const habits = getHabits();

    let exist = false;
    for (let i = 0; i < habits.length; i++) {
        if (habits[i].name.toLowerCase() === name.toLowerCase()) {
            if (editingId !== null && habits[i].id === editingId) {
                continue;
            }
            exist = true;
            break;
        }
    }

    if (exist) {
        alert(`Привычка "${name}" уже существует`);
        return;
    }

    if (editingId !== null) {
        const habit = habits.find(h => h.id === editingId);
        if (habit) {
            habit.name = name;
            habit.icon = selectedIcon;
            saveHabits();
            editingId = null;
            elements.saveBtn.textContent = 'Сохранить';
        }
    } else {
        const newHabit = {
            id: Math.round(Date.now() + Math.random()),
            name: name,
            icon: selectedIcon,
            completed: {}
        };
        addHabit(newHabit);
    }

    elements.habitNameInput.value = '';
    elements.addForm.classList.add('hidden');
    selectedIcon = '📌';
    document.querySelectorAll('.icon-btn').forEach(b => b.classList.remove('active'));
    renderAll();
});

elements.habitsList.addEventListener('click', (e) => {
    const target = e.target;

    if (target.classList.contains('delete-btn')) {
        const id = Number(target.dataset.id);

        if (confirm('Удалить привычку?')) {
            deleteHabit(id);
            renderAll();
        }
        return;
    }

    if (target.classList.contains('change-btn')) {
        const id = Number(target.dataset.id);
        const habits = getHabits();
        const habit = habits.find(h => h.id === id);

        if (habit) {
            editingId = habit.id;
            elements.addForm.classList.remove('hidden');
            elements.habitNameInput.value = habit.name;
            selectedIcon = habit.icon;
            elements.saveBtn.textContent = 'Сохранить изменения';

            document.querySelectorAll('.icon-btn').forEach(b => {
                b.classList.toggle('active', b.dataset.icon === selectedIcon);
            });
        }
        return;
    }

    if (target.classList.contains('complete-btn')) {
        const id = Number(target.dataset.id);
        const today = localDate();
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
        renderAll();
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
