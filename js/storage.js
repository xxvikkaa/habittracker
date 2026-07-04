import { renderAll } from "./dom.js";

let habits = [];

export function getHabits() {
    return habits;
}

export function setHabits(newHabits) {
    habits = newHabits;
}

export function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

export function loadHabits() {
    try {
        const saved = localStorage.getItem('habits');
        if (saved) {
            habits = JSON.parse(saved);
        }
    } catch (e) {
        habits = [];
    }

}

export function addHabit(habit) {
    habits.push(habit);
    saveHabits();
}

export function deleteHabit(id) {
    habits = habits.filter(h => h.id !== id);
    saveHabits();
}

export function toggleHabit(id, date) {
    const habit = habits.find(h => h.id === id);
    if (habit) {
        if (habit.completed[date]) {
            delete habit.completed[date];
        } else {
            habit.completed[date] = true;
        }
        saveHabits();
    }
}

export function exportData() {
    const data = {
        habits: getHabits()
    };

    const json = JSON.stringify(data, null, 2);

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'habits.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function isValidHabit(habit) {
    return (
        habit &&
        typeof habit.id === 'number' &&
        typeof habit.name === 'string' &&
        typeof habit.icon === 'string' &&
        habit.name.trim().length > 0 &&
        typeof habit.completed === 'object' &&
        !Array.isArray(habit.completed)
    );
}

function isValidHabitsArray(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.habits) return false;
    if (!Array.isArray(data.habits)) return false;
    return data.habits.every(isValidHabit);
}

export function importData(file) {
    const reader = new FileReader();

    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (!isValidHabitsArray(data)) {
                alert('❌ Неверный формат файла. Проверьте, что это правильный JSON-файл привычек.');
                return;
            }

            setHabits(data.habits);
            saveHabits();

            alert('✅ Данные успешно загружены!');
            renderAll();
        } catch (err) {
            alert('❌ Ошибка при чтении файла');
        }
    };

    reader.readAsText(file);
}
