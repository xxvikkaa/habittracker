import { getHabits, saveHabits, toggleHabit } from './storage.js';

let currentYear = new Date().getFullYear();
let currentMonth = new Date().getMonth();
let selectedHabitId = null;
let viewMode = 'month';
let weekOffset = 0;
let dayOffset = 0;

export const elements = {
    addBtn: document.getElementById('addBtn'),
    addForm: document.getElementById('addForm'),
    habitNameInput: document.getElementById('habitName'),
    saveBtn: document.getElementById('saveBtn'),
    cancelBtn: document.getElementById('cancelBtn'),
    habitsList: document.getElementById('habitsList')
};

function createCalendarCell(text, dateStr, classes) {
    const cell = document.createElement('div');

    cell.className = classes;
    cell.dataset.date = dateStr;
    cell.textContent = text;

    return cell;
}

export function makeKeyBoard(elem, label) {
    elem.setAttribute('role', 'button');
    elem.setAttribute('tabindex', '0');
    if (label) {
        elem.setAttribute('aria-label', label);
    }

    elem.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            elem.click();
        }
    })
    return elem;
}
export function localDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function formatLocalDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function renderHabits() {
    const habits = getHabits();
    const habitsList = elements.habitsList;

    habitsList.innerHTML = '';

    if (habits.length === 0) {
        habitsList.innerHTML = '<p class="empty-message">Нет привычек. Добавьте первую!</p>';
        return;
    }

    const today = localDate();

    habits.forEach(habit => {
        const isDone = habit.completed[today] || false;

        const card = document.createElement('div');
        card.className = 'habit-card';
        card.dataset.id = habit.id;

        const info = document.createElement('div');
        info.className = 'habit-info';

        const iconS = document.createElement('span');
        iconS.className = 'habit-icon';
        iconS.textContent = habit.icon;

        const nameS = document.createElement('span');
        nameS.className = 'habit-name';
        nameS.textContent = habit.name;

        const status = document.createElement('span');
        status.className = 'habit-status';
        status.textContent = isDone ? 'Сегодня выполнено!' : 'Сегодня не выполнено';

        const habitA = document.createElement('div');
        habitA.className = 'habit-actions';

        const changeBut = document.createElement('button');
        changeBut.className = 'change-btn';
        changeBut.ariaLabel = 'Изменить привычку';
        changeBut.dataset.id = habit.id;
        changeBut.textContent = '✍️';

        const yesBut = document.createElement('button');
        yesBut.className = 'complete-btn';
        yesBut.ariaLabel = 'Отметить выполнение';
        yesBut.dataset.id = habit.id;
        yesBut.textContent = '✔';

        const noBut = document.createElement('button');
        noBut.className = 'delete-btn';
        noBut.ariaLabel = 'Удалить привычку';
        noBut.dataset.id = habit.id;
        noBut.textContent = '✖';

        info.appendChild(iconS);
        info.appendChild(nameS);
        info.appendChild(status);

        habitA.appendChild(changeBut);
        habitA.appendChild(yesBut);
        habitA.appendChild(noBut);

        card.appendChild(info);
        card.appendChild(habitA);
        makeKeyBoard(card, `${habit.icon} ${habit.name}`);




        card.addEventListener('click', (e) => {
            if (e.target.closest('button')) return;

            selectHabit(habit.id);

            document.querySelectorAll('.habit-card').forEach(c => c.classList.remove('selected'));
            if (selectedHabitId === habit.id) {
                console.log('gjlcdtxtyf');
                if (card) {
                    card.classList.add('selected');
                    console.log(selectedHabitId);
                }
            }
        });
        habitsList.appendChild(card);
    });
}

export function renderProgress() {
    const container = document.getElementById('progressBars');
    const overallText = document.getElementById('overallPercent');
    const overallBar = document.getElementById('overallFill');
    if (!container) return;
    container.innerHTML = '';

    const habits = getHabits();

    if (habits.length === 0) {
        container.innerHTML = '<p>Нет привычек</p>';
        if (overallText) overallText.textContent = '0%';
        if (overallBar) overallBar.style.width = '0%';
        return;
    }

    const now = new Date();
    const currentDay = now.getDate();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const isCurrentMonth = now.getMonth() === currentMonth && now.getFullYear() === currentYear;
    let maxDay;

    if (isCurrentMonth) {
        maxDay = currentDay;
    } else {
        maxDay = daysInMonth;
    }

    let totalAll = 0;
    let doneAll = 0;
    let html = '';

    habits.forEach(habit => {
        let done = 0;
        for (let day = 1; day <= daysInMonth; day++) {
            if (day > maxDay) continue;
            const date = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            totalAll++;
            if (habit.completed[date]) {
                done++;
                doneAll++;
            }

        }


        const percent = Math.round((done / maxDay) * 100);

        const progress = document.createElement('div');
        progress.className = 'progress';

        const spanProgress = document.createElement('div');
        spanProgress.className = 'span-progress';

        const s1 = document.createElement('span');
        s1.textContent = `${habit.icon} ${habit.name}`;

        const s2 = document.createElement('span');
        s2.textContent = `${percent}%`;

        spanProgress.appendChild(s1);
        spanProgress.appendChild(s2);

        const barDiv = document.createElement('div');
        barDiv.className = 'bar';

        const barLine = document.createElement('div');
        barLine.className = 'bar-line';
        barLine.style.width = `${percent}%`;

        barDiv.appendChild(barLine);

        progress.appendChild(spanProgress);
        progress.appendChild(barDiv);
        container.appendChild(progress);

    });

    let overallPercent = 0;

    if (totalAll > 0) {
        overallPercent = Math.round((doneAll / totalAll) * 100);
    }
    if (overallText) overallText.textContent = overallPercent + '%';
    if (overallBar) overallBar.style.width = overallPercent + '%';

}

export function selectHabit(habitId) {
    selectedHabitId = habitId;
    renderAll();
}

function getCurrentHabit(habits) {
    let habit = habits[0];

    if (selectedHabitId) {
        const found = habits.find(h => h.id === selectedHabitId);

        if (found) {
            habit = found;
        }
    }

    return habit;
}

export function renderWeekView(grid, monthYear, habits) {
    if (habits.length === 0) {
        grid.innerHTML = '<p class="no-habits">Добавьте привычку</p>';
        return;
    }

    grid.innerHTML = '';

    const habit = getCurrentHabit(habits);

    const now = new Date();
    const numDay = now.getDay();
    let daysToSubtract;
    if (numDay === 0) {
        daysToSubtract = 6;
    } else {
        daysToSubtract = numDay - 1;
    }

    const monday = new Date(now);
    monday.setDate(now.getDate() - daysToSubtract + weekOffset * 7);

    currentMonth = monday.getMonth();
    currentYear = monday.getFullYear();

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthYear.textContent =
        `${monday.getDate()} ${monthNames[monday.getMonth()]} — ${sunday.getDate()} ${monthNames[sunday.getMonth()]} ${sunday.getFullYear()}`;

    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    daysOfWeek.forEach(dayName => {
        const el = document.createElement('div');
        el.className = 'day-name';
        el.textContent = dayName;
        grid.appendChild(el);
    });

    const today = localDate();

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dateStr = formatLocalDate(date);


        const isDone = habit.completed[dateStr] === true;
        const isToday = dateStr === today;

        let classes = 'calendar-day';
        if (isDone) classes += ' done';
        if (isToday) classes += ' today';

        const dayEl = createCalendarCell(date.getDate(), dateStr, classes);

        makeKeyBoard(dayEl);

        dayEl.addEventListener('click', () => {
            toggleHabit(habit.id, dateStr);
            renderAll();
        });

        grid.appendChild(dayEl);
    }
}

export function renderDayView(grid, monthYear, habits) {
    if (habits.length === 0) {
        grid.innerHTML = '<p class="no-habits">Добавьте привычку</p>';
        return;
    }

    grid.innerHTML = '';

    const habit = getCurrentHabit(habits);

    const now = new Date();
    now.setDate(now.getDate() + dayOffset);

    currentMonth = now.getMonth();
    currentYear = now.getFullYear();

    const today = localDate();
    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

    if (dayOffset === 0) {
        monthYear.textContent = `Сегодня, ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    } else {
        monthYear.textContent = `${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`;
    }

    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const numDay = now.getDay();
    const dayIndex = numDay === 0 ? 6 : numDay - 1;

    const dayNameEl = document.createElement('div');
    dayNameEl.className = 'day-name';
    dayNameEl.textContent = daysOfWeek[dayIndex];
    grid.appendChild(dayNameEl);

    const dateStr = formatLocalDate(now);

    const isDone = habit.completed[dateStr] === true;
    const isToday = dateStr === today;

    let classes = 'calendar-day';
    if (isDone) classes += ' done';
    if (isToday) classes += ' today';

    const dayEl = createCalendarCell(now.getDate(), dateStr, classes);

    makeKeyBoard(dayEl);

    dayEl.addEventListener('click', () => {
        toggleHabit(habit.id, dateStr);
        renderAll();
    });

    grid.appendChild(dayEl);

    const timeContainer = document.createElement('div');
    timeContainer.className = 'time';

    const times = ['9:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00', '23:00'];
    times.forEach(time => {
        const btn = document.createElement('button');
        btn.dataset.time = time;
        btn.textContent = time;
        timeContainer.appendChild(btn);
    });

    grid.appendChild(timeContainer);

    grid.querySelectorAll('.calendar-day').forEach(el => {
        el.addEventListener('click', () => {
            const date = el.dataset.date;
            toggleHabit(habit.id, date);
            renderAll();
        });
    });

    const timeButtons = grid.querySelectorAll('.time button');
    timeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            timeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const key = `selectedTime_${dateStr}_${habit.id}`;
            localStorage.setItem(key, btn.dataset.time);
        });
    });

    const key = `selectedTime_${dateStr}_${habit.id}`;
    const savedTime = localStorage.getItem(key);
    if (savedTime) {
        timeButtons.forEach(btn => {
            if (btn.dataset.time === savedTime) {
                btn.classList.add('active');
            }
        });
    }
}

export function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    const monthYear = document.getElementById('monthYear');
    const habits = getHabits();

    if (!grid) return;
    grid.innerHTML = '';

    if (viewMode === 'week') {
        renderWeekView(grid, monthYear, habits);
        return;
    }

    if (viewMode === 'day') {
        renderDayView(grid, monthYear, habits);
        return;
    }


    const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
    monthYear.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    if (habits.length === 0) {
        grid.innerHTML = '<p class="no-habits">Добавьте привычку</p>';
        return;
    }

    const habit = getCurrentHabit(habits);

    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    daysOfWeek.forEach(dayName => {
        const el = document.createElement('div');
        el.className = 'day-name';
        el.textContent = dayName;
        grid.appendChild(el);
    });

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const startOffset = firstDay === 0 ? 6 : firstDay - 1;

    for (let i = 0; i < startOffset; i++) {
        const el = document.createElement('div');
        el.className = 'calendar-day other-month';
        grid.appendChild(el);
    }

    const today = localDate();

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const isToday = dateStr === today;
        const isDone = habit.completed[dateStr] === true;

        let classes = 'calendar-day';
        if (isDone) classes += ' done';
        if (isToday) classes += ' today';

        const dayEl = createCalendarCell(day, dateStr, classes);

        makeKeyBoard(dayEl, `${day} ${monthNames[currentMonth]} ${currentYear}`);

        dayEl.addEventListener('click', () => {
            toggleHabit(habit.id, dateStr);
            renderAll();
        });

        grid.appendChild(dayEl);
    }

}

export function setupCalendarNavigation() {
    const prevBtn = document.getElementById('prevMonth');
    const nextBtn = document.getElementById('nextMonth');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (viewMode === 'month') {
                currentMonth--;
                if (currentMonth < 0) {
                    currentMonth = 11;
                    currentYear--;
                }
            } else if (viewMode === 'week') {
                weekOffset--;
            } else if (viewMode === 'day') {
                dayOffset--;
            }

            renderAll();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (viewMode === 'month') {
                currentMonth++;
                if (currentMonth > 11) {
                    currentMonth = 0;
                    currentYear++;
                }
            } else if (viewMode === 'week') {
                weekOffset++;
            } else if (viewMode === 'day') {
                dayOffset++;
            }

            renderAll();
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
        const dateStr = formatLocalDate(date);
        const label = `${date.getDate()}.${date.getMonth() + 1}`;

        let count = 0;
        habits.forEach(habit => {
            if (habit.completed[dateStr]) count++;
        });

        dates.push(label);
        counts.push(count);
    }

    if (chartInstance) {
        chartInstance.data.labels = dates;
        chartInstance.data.datasets[0].data = counts;
        chartInstance.update();
    } else {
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
}

document.getElementById('mounth').classList.add('active');

document.getElementById('mounth').addEventListener('click', () => {
    viewMode = 'month';
    document.getElementById('days').classList.remove('active');
    document.getElementById('days').setAttribute('aria-pressed', 'false');

    document.getElementById('weeks').classList.remove('active');
    document.getElementById('weeks').setAttribute('aria-pressed', 'false');

    document.getElementById('mounth').classList.add('active');
    document.getElementById('mounth').setAttribute('aria-pressed', 'true');
    renderCalendar();
});

document.getElementById('weeks').addEventListener('click', () => {
    viewMode = 'week';
    document.getElementById('days').classList.remove('active');
    document.getElementById('days').setAttribute('aria-pressed', 'false');

    document.getElementById('weeks').classList.add('active');
    document.getElementById('weeks').setAttribute('aria-pressed', 'true');

    document.getElementById('mounth').classList.remove('active');
    document.getElementById('mounth').setAttribute('aria-pressed', 'false');
    renderCalendar();
});

document.getElementById('days').addEventListener('click', () => {
    viewMode = 'day';
    document.getElementById('days').classList.add('active');
    document.getElementById('days').setAttribute('aria-pressed', 'true');

    document.getElementById('weeks').classList.remove('active');
    document.getElementById('weeks').setAttribute('aria-pressed', 'false');

    document.getElementById('mounth').classList.remove('active');
    document.getElementById('mounth').setAttribute('aria-pressed', 'false');
    renderCalendar();
});


export function renderAll() {
    renderHabits();
    renderCalendar();
    renderProgress();
    renderChart();
}
