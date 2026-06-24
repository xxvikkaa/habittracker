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
    const saved = localStorage.getItem('habits');
    if (saved) {
        habits = JSON.parse(saved);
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
        habit.completed[date] = !habit.completed[date];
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

export function importData(file) {
    const reader = new FileReader();

    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);

            if (data.habits && Array.isArray(data.habits)) {
                setHabits(data.habits);
                saveHabits();

                alert('✅ Данные успешно загружены!');
                window.location.reload();
            } else {
                alert('❌ Неверный формат файла');
            }
        } catch (err) {
            alert('❌ Ошибка при чтении файла');
        }
    };

    reader.readAsText(file);
}