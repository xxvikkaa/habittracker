import { getHabits, saveHabits } from './storage.js';

let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();
let selectedHabitId = null;

export const elements = {
    addBtn: document.getElementById('addBtn'),
    addForm: document.getElementById('addForm'),
    habitNameInput: document.getElementById('habitName'),
    saveBtn: document.getElementById('saveBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    habitsList: document.getElementById('habitsList')
};

export function renderHabits() {
    const habits = getHabits();
    const { habitsList } = elements;
    habitsList.innerHTML = '';

    if (habits.length === 0) {
        habitsList.innerHTML = '<p class="empty-message">Нет привычек. Добавьте первую!</p>';
        return;
    }

    const today = new Date().toISOString().split('T')[0];

    habits.forEach(habit => {
        const isDone = habit.completed[today] || false;
        const card = document.createElement('div');
        card.className = 'habit-card';

        card.innerHTML = `
            <div class="habit-info">
                <span class="habit-icon">${habit.icon}</span>
                <span class="habit-name">${habit.name}</span>
            </div>
            <div class="habit-actions">
                <button class="complete-btn" data-id="${habit.id}">✔</button>
                <button class="delete-btn" data-id="${habit.id}">✖</button>
            </div>
        `;
        card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;

            selectHabit(habit.id);

            document.querySelectorAll('.habit-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
        });
        habitsList.appendChild(card);
    });
}

export function renderProgress() {
    const container = document.getElementById('progressBars');
    const overallText = document.getElementById('overallPercent');
    const overallBar = document.getElementById('overallFill');
    if (!container) return;

    const habits = getHabits();

    if (habits.length === 0) {
        container.innerHTML = '<p>Нет привычек</p>';
        return;
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    let totalAll = 0;
    let doneAll = 0;
    let html = '';

    habits.forEach(habit => {
        let done = 0;

        for (let day = 1; day <= daysInMonth; day++) {
            const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            totalAll++;
            if (habit.completed[date]) {
                done++;
                doneAll++;
            }
        }

        const percent = Math.round((done / daysInMonth) * 100);

        html += `
            <div style="margin: 10px 0;">
                <div style="display: flex; justify-content: space-between; font-size: 14px;">
                    <span>${habit.icon} ${habit.name}</span>
                    <span>${percent}%</span>
                </div>
                <div style="height: 10px; background: #e0e0e0; border-radius: 5px; overflow: hidden;">
                    <div style="height: 100%; width: ${percent}%; background: #4CAF50; border-radius: 5px;"></div>
                </div>
            </div>
        `;
    });

    let overallPercent = 0;

    if (totalAll > 0) {
        overallPercent = Math.round((doneAll / totalAll) * 100);
    }
    if (overallText) overallText.textContent = overallPercent + '%';
    if (overallBar) overallBar.style.width = overallPercent + '%';
    container.innerHTML = html;
}

export function selectHabit(habitId) {
    selectedHabitId = habitId;
    renderAll();
}

export function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthYear = document.getElementById('monthYear');
    const habits = getHabits();

    if (!grid) return;

    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthYear.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    if (habits.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#999;padding:20px;">Добавьте привычку</p>';
        return;
    }

    let habit = habits[0];
    if (selectedHabitId) {
        const found = habits.find(h => h.id === selectedHabitId);
        if (found) habit = found;
    }

    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    let html = daysOfWeek.map(d => `<div class="day-name">${d}</div>`).join('');

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;

    for (let i = 0; i < startOffset; i++) {
        html += `<div class="calendar-day other-month"></div>`;
    }

    const today = new Date().toISOString().split('T')[0];

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === today;
        const isDone = habit.completed[dateStr] === true;

        let classes = 'calendar-day';
        if (isDone) classes += ' done';
        if (isToday) classes += ' today';

        html += `<div class="${classes}" data-date="${dateStr}">${day}</div>`;
    }

    grid.innerHTML = html;

    grid.querySelectorAll('.calendar-day:not(.other-month)').forEach(el => {
        el.addEventListener('click', () => {
            const date = el.dataset.date;
            habit.completed[date] = !habit.completed[date];
            saveHabits();
            renderAll();
        });
    });
}

export function setupCalendarNavigation() {
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            renderCalendar();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            renderCalendar();
        });
    }
}

let chartInstance = null;

export function renderChart() {
    const ctx = document.getElementById('habitChart');
    if (!ctx) return;

    const habits = getHabits();

    if (habits.length === 0) {
        ctx.parentElement.style.display = 'none';
        return;
    }
    ctx.parentElement.style.display = 'block';

    const dates = [];
    const counts = [];

    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toISOString().split('T')[0];
        const label = `${date.getDate()}.${date.getMonth() + 1}`;

        let count = 0;
        habits.forEach(habit => {
            if (habit.completed[dateStr]) count++;
        });

        dates.push(label);
        counts.push(count);
    }

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates,
            datasets: [{
                label: 'Выполнено привычек',
                data: counts,
                backgroundColor: 'rgba(76, 175, 80, 0.6)',
                borderColor: '#4CAF50',
                borderWidth: 1,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

export function renderAll() {
    renderHabits();
    renderProgress();
    renderCalendar();
    renderChart();
}