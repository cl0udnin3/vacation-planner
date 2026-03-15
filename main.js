const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];
const dayNamesShort = ["M", "T", "W", "T", "F", "S", "S"];

let currentYear = new Date().getFullYear();
let selectedMonth = null;
let vacations = new Set(); // Stores strings in format "YYYY-MM-DD"
let nonWorkingDays = new Set(); // Stores strings in format "YYYY-MM-DD"
let activeDateForMenu = null;

const yearView = document.getElementById('year-view');
const monthView = document.getElementById('month-view');
const monthsGrid = document.getElementById('months-grid');
const currentYearDisplay = document.getElementById('current-year-display');
const monthTitle = document.getElementById('month-title');
const singleMonthContainer = document.getElementById('single-month-container');
const totalDaysInput = document.getElementById('total-days-input');
const availableDaysDisplay = document.getElementById('available-days-display');
const availableDaysDisplayMonth = document.getElementById('available-days-display-month');

const btnExport = document.getElementById('btn-export');
const btnImport = document.getElementById('btn-import');
const importFile = document.getElementById('import-file');

const contextMenu = document.getElementById('day-context-menu');
const btnSetVacation = document.getElementById('btn-set-vacation');
const btnSetNonworking = document.getElementById('btn-set-nonworking');
const btnClearDay = document.getElementById('btn-clear-day');

const helpModal = document.getElementById('help-modal');
const btnHelps = document.querySelectorAll('.btn-help');
const closeHelp = document.getElementById('close-help');

function updateStats() {
    const total = parseInt(totalDaysInput.value) || 0;
    // We only discount vacations from the total days. Non-working days (weekends/holidays) do not discount.
    const available = total - vacations.size;
    availableDaysDisplay.textContent = available;
    if (availableDaysDisplayMonth) {
        availableDaysDisplayMonth.textContent = available;
    }
}

totalDaysInput.addEventListener('input', updateStats);

// Event Listeners for Year Selector
document.getElementById('prev-year').addEventListener('click', () => {
    currentYear--;
    renderYear();
});

document.getElementById('next-year').addEventListener('click', () => {
    currentYear++;
    renderYear();
});

// Event Listener for Back Button
document.getElementById('back-btn').addEventListener('click', () => {
    closeContextMenu();
    monthView.classList.remove('active');
    monthView.classList.add('hidden');
    yearView.classList.remove('hidden');
    yearView.classList.add('active');
    renderYear(); // Refresh year view to show updated vacations
});

// Click outside to close context menu
document.addEventListener('click', (e) => {
    if (!contextMenu.classList.contains('hidden') && 
        !contextMenu.contains(e.target) && 
        !e.target.classList.contains('day-cell-interactive')) {
        closeContextMenu();
    }
});

// Help Modal Logic
btnHelps.forEach(btn => {
    btn.addEventListener('click', () => {
        helpModal.classList.remove('hidden');
    });
});

closeHelp.addEventListener('click', () => {
    helpModal.classList.add('hidden');
});

// Close modal when clicking outside of modal-content
helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) {
        helpModal.classList.add('hidden');
    }
});

/**
 * Returns number of days in a month (0-11) for a given year.
 */
function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

/**
 * Returns 0=Monday ... 6=Sunday for the 1st of the month.
 */
function getFirstDayOfMonth(year, month) {
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Convert Sunday=0 to Monday=0
}

/**
 * Generates the HTML for the days of a month.
 */
function createDaysHtml(year, month, isInteractive = false) {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    let html = '';
    
    // Day headers
    for (let dayName of dayNamesShort) {
        html += `<div class="day-name">${dayName}</div>`;
    }
    
    // Empty cells for the first row padding
    for (let i = 0; i < firstDay; i++) {
        html += `<div class="day-cell empty"></div>`;
    }
    
    // Day cells
    for (let i = 1; i <= daysInMonth; i++) {
        const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(i).padStart(2,'0')}`;
        const dateObj = new Date(year, month, i);
        const dayOfWeek = dateObj.getDay();
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // 0 is Sunday, 6 is Saturday
        
        const isVacation = vacations.has(dateStr);
        const isNonWorking = nonWorkingDays.has(dateStr);
        
        let classes = 'day-cell';
        if (isWeekend) classes += ' weekend';
        if (isVacation) classes += ' vacation';
        else if (isNonWorking) classes += ' non-working'; // mutually exclusive in UI
        
        if (isInteractive) {
            html += `<div class="day-cell-interactive ${classes}" data-date="${dateStr}">${i}</div>`;
        } else {
            html += `<div class="${classes}">${i}</div>`;
        }
    }
    return html;
}

/**
 * Renders the 12 month grid in the year view.
 */
function renderYear() {
    currentYearDisplay.textContent = currentYear;
    monthsGrid.innerHTML = '';
    
    for (let month = 0; month < 12; month++) {
        const monthCard = document.createElement('div');
        monthCard.className = 'month-card';
        monthCard.onclick = () => openMonth(month);
        
        monthCard.innerHTML = `
            <h2>${monthNames[month]}</h2>
            <div class="days-grid">
                ${createDaysHtml(currentYear, month, false)}
            </div>
        `;
        monthsGrid.appendChild(monthCard);
    }
}

/**
 * Transitions to the single month view.
 */
function openMonth(month) {
    selectedMonth = month;
    monthTitle.textContent = `${monthNames[month]} ${currentYear}`;
    
    renderSingleMonth();
    
    yearView.classList.remove('active');
    yearView.classList.add('hidden');
    monthView.classList.remove('hidden');
    monthView.classList.add('active');
}

/**
 * Renders the interactive single month view.
 */
function renderSingleMonth() {
    singleMonthContainer.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'single-month-card';
    
    card.innerHTML = `
        <div class="days-grid">
            ${createDaysHtml(currentYear, selectedMonth, true)}
        </div>
    `;
    
    singleMonthContainer.appendChild(card);
    
    // Add interaction so days can be clicked to open context menu
    const interactiveCells = card.querySelectorAll('.day-cell-interactive');
    interactiveCells.forEach(cell => {
        // Enforce the base style class
        cell.classList.add('day-cell');
        
        cell.addEventListener('click', (e) => {
            e.stopPropagation();
            const dateStr = e.target.getAttribute('data-date');
            openContextMenu(e.clientX, e.clientY, dateStr);
        });
    });
}

function openContextMenu(x, y, dateStr) {
    activeDateForMenu = dateStr;
    
    // Adjust position to not go off screen
    const menuWidth = 200;
    const menuHeight = 150;
    const posX = (x + menuWidth > window.innerWidth) ? x - menuWidth : x;
    const posY = (y + menuHeight > window.innerHeight) ? y - menuHeight : y;

    contextMenu.style.left = `${posX}px`;
    contextMenu.style.top = `${posY}px`;
    contextMenu.classList.remove('hidden');
}

function closeContextMenu() {
    contextMenu.classList.add('hidden');
    activeDateForMenu = null;
}

btnSetVacation.addEventListener('click', () => {
    if (activeDateForMenu) {
        nonWorkingDays.delete(activeDateForMenu);
        vacations.add(activeDateForMenu);
        updateDayCellUI(activeDateForMenu);
        updateStats();
    }
    closeContextMenu();
});

btnSetNonworking.addEventListener('click', () => {
    if (activeDateForMenu) {
        vacations.delete(activeDateForMenu);
        nonWorkingDays.add(activeDateForMenu);
        updateDayCellUI(activeDateForMenu);
        updateStats();
    }
    closeContextMenu();
});

btnClearDay.addEventListener('click', () => {
    if (activeDateForMenu) {
        vacations.delete(activeDateForMenu);
        nonWorkingDays.delete(activeDateForMenu);
        updateDayCellUI(activeDateForMenu);
        updateStats();
    }
    closeContextMenu();
});

function updateDayCellUI(dateStr) {
    // Only update visual element in single month view if it's there
    const cell = document.querySelector(`.day-cell-interactive[data-date="${dateStr}"]`);
    if (cell) {
        const isVacation = vacations.has(dateStr);
        const isNonWorking = nonWorkingDays.has(dateStr);
        
        cell.classList.remove('vacation', 'non-working');
        if (isVacation) cell.classList.add('vacation');
        else if (isNonWorking) cell.classList.add('non-working');
    }
}

// Export Logic
btnExport.addEventListener('click', async () => {
    const data = {
        year: currentYear,
        totalDays: parseInt(totalDaysInput.value) || 26,
        vacations: Array.from(vacations),
        nonWorkingDays: Array.from(nonWorkingDays)
    };
    
    const suggestedName = `vacation-planner-${currentYear}.json`;
    const jsonData = JSON.stringify(data, null, 2);

    try {
        if ('showSaveFilePicker' in window) {
            // Modern browsers: File System Access API
            const fileHandle = await window.showSaveFilePicker({
                suggestedName: suggestedName,
                types: [{
                    description: 'JSON Files',
                    accept: { 'application/json': ['.json'] },
                }],
            });
            const writable = await fileHandle.createWritable();
            await writable.write(jsonData);
            await writable.close();
        } else {
            // Fallback for browsers that don't support showSaveFilePicker (e.g. Firefox)
            const blob = new Blob([jsonData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = suggestedName;
            a.click();
            
            URL.revokeObjectURL(url);
        }
    } catch (err) {
        // User cancelled or there was a permission error
        if (err.name !== 'AbortError') {
            alert('There was an error saving the file: ' + err.message);
        }
    }
});

// Import Logic
btnImport.addEventListener('click', () => {
    importFile.click();
});

importFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const data = JSON.parse(event.target.result);
            if (data.year) {
                currentYear = data.year;
            }
            if (data.totalDays) {
                totalDaysInput.value = data.totalDays;
            }
            if (data.vacations && Array.isArray(data.vacations)) {
                vacations = new Set(data.vacations);
            } else {
                vacations.clear();
            }
            if (data.nonWorkingDays && Array.isArray(data.nonWorkingDays)) {
                nonWorkingDays = new Set(data.nonWorkingDays);
            } else {
                nonWorkingDays.clear();
            }
            
            renderYear();
            updateStats();
            // Reset input so the same file can be selected again if needed
            importFile.value = '';
            
            // Return to main view in case we were in a month view
            monthView.classList.remove('active');
            monthView.classList.add('hidden');
            yearView.classList.remove('hidden');
            yearView.classList.add('active');
            
        } catch (err) {
            alert('Error parsing calendar data: ' + err.message);
        }
    };
    reader.readAsText(file);
});

// Initial initialization
renderYear();
updateStats();
