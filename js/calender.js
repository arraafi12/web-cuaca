const calendar = document.getElementById("calendar");
const scheduleDisplay = document.getElementById("scheduleDisplay");

let notes = JSON.parse(localStorage.getItem("notes")) || {};
let currentDate = new Date();
let selectedDate = null;

/* =========================
   RENDER KALENDER
========================= */
function renderCalendar() {
    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();

    // 🔥 WRAPPER GRID
    const grid = document.createElement("div");
    grid.className = "calendar-grid";

    // KOSONG DI AWAL BULAN
    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement("div"));
    }

    // TANGGAL
    for (let day = 1; day <= lastDate; day++) {
        const dateEl = document.createElement("div");
        dateEl.className = "calendar-day";
        dateEl.innerText = day;

        const fullDate = `${year}-${month + 1}-${day}`;

        // HARI INI
        const today = new Date();
        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dateEl.classList.add("today");
        }

        // 🔥 JIKA ADA CATATAN → WARNA BERUBAH
        if (notes[fullDate] && notes[fullDate].length > 0) {
            dateEl.classList.add("has-event");
        }

        // KLIK TANGGAL
        dateEl.addEventListener("click", () => {
            selectedDate = fullDate;
            showNotes(fullDate);
        });

        grid.appendChild(dateEl);
    }

    calendar.appendChild(grid);
}

/* =========================
   TAMPILKAN CATATAN
========================= */
function showNotes(date) {
    const data = notes[date] || [];
    const warning = getWeatherWarning(); // 🔥 ambil peringatan cuaca

    scheduleDisplay.innerHTML = `
        <h4>Catatan tanggal: ${date}</h4>

        <!-- 🔥 PERINGATAN CUACA -->
        <div class="weather-warning">
            ${warning}
        </div>

        <ul>
            ${data.map(note => `<li>${note}</li>`).join("")}
        </ul>

        <div class="add-note">
            <input type="text" id="noteInput" placeholder="Tambah catatan...">
            <button onclick="addNote()">Tambah</button>
        </div>
    `;
}

/* =========================
   TAMBAH CATATAN
========================= */
function addNote() {
    const input = document.getElementById("noteInput");
    const text = input.value.trim();
    if (!text || !selectedDate) return;

    if (!notes[selectedDate]) {
        notes[selectedDate] = [];
    }

    notes[selectedDate].push(text);
    localStorage.setItem("notes", JSON.stringify(notes));

    input.value = "";
    renderCalendar();      // 🔥 refresh warna tanggal
    showNotes(selectedDate);
}

/* =========================
   PERINGATAN CUACA
========================= */
function getWeatherWarning() {
    if (!window.currentWeatherCondition) {
        return "ℹ️ Data cuaca belum tersedia";
    }

    const condition = window.currentWeatherCondition.toLowerCase();

    if (condition.includes("storm") || condition.includes("thunder")) {
        return "⛔ Cuaca buruk (badai/petir), tidak disarankan keluar rumah";
    }

    if (condition.includes("rain") || condition.includes("hujan")) {
        return "⚠️ Hujan diperkirakan turun, sebaiknya membawa payung";
    }

    if (condition.includes("cloud")) {
        return "☁️ Cuaca berawan, tetap waspada";
    }

    return "✅ Cuaca relatif aman untuk beraktivitas di luar";
}

/* =========================
   INIT
========================= */
renderCalendar();
