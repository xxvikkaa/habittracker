let habits = [];

export function getHabits() {
    return habits;
}

export function setHabits(newHabits) {
    habits = newHabits;
}

export function saveHabits() {
    localStorage.setItem('habits', JSON.stringify({ habits: habits }));
}

export function loadHabits() {
    try {
        const saved = localStorage.getItem('habits');
        if (!saved) {
            habits = [];
            return;
        }
        const data = JSON.parse(saved);
        if (isValidHabitsArray(data)) {
            habits = data.habits;
        } else {
            habits = [];
            localStorage.removeItem('habits');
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
        habits: getHabits(),
        times: getAllSelectedTimes()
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

function getAllSelectedTimes() {
    const times = {};

    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('selectedTime_')) {
            times[key] = localStorage.getItem(key);
        }
    }

    return times;
}

function setAllSelectedTimes(times) {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('selectedTime_')) {
            keysToRemove.push(key);
        }
    }
    keysToRemove.forEach(key => localStorage.removeItem(key));

    for (const key in times) {
        localStorage.setItem(key, times[key]);
    }
}

function isValidHabit(habit) {
    if (!habit) return false;
    if (typeof habit.id !== 'number') return false;
    if (typeof habit.name !== 'string') return false;
    if (typeof habit.icon !== 'string') return false;
    if (habit.name.trim() === '') return false;

    if (typeof habit.completed !== 'object') return false;
    if (Array.isArray(habit.completed)) return false;
    if (habit.completed === null) return false;

    for (const date in habit.completed) {
        if (habit.completed[date] !== true) {
            return false;
        }
    }

    return true;
}


function isIdUnique(habits) {
    for (let i = 0; i < habits.length; i++) {
        for (let j = i + 1; j < habits.length; j++) {
            if (habits[i].id === habits[j].id) {
                return false;
            }
        }
    }
    return true;

}

function isValidHabitsArray(data) {
    if (!data || typeof data !== 'object') return false;
    if (!data.habits) return false;
    if (!Array.isArray(data.habits)) return false;
    if (!isIdUnique(data.habits)) return false;

    if (data.times && typeof data.times !== 'object') return false;
    return data.habits.every(isValidHabit);
}

export function importData(file) {
    const reader = new FileReader();

    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (!isValidHabitsArray(data)) {
                return;
            }

            const saved = {
                habits: data.habits
            };
            const savedJson = JSON.stringify(saved);

            localStorage.setItem('habits', savedJson);

            const storage = localStorage.getItem('habits');
            if (savedJson !== storage) {
                return;
            }
            setHabits(saved);

            if (data.times && typeof data.times === 'object') {
                setAllSelectedTimes(data.times);
            }

        } catch (err) {
        }
    };

    reader.readAsText(file);
}
