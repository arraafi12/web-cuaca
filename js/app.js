const apiKey = "7fab8144e309432ca6a82056260201";
const weatherAPI = "https://api.weatherapi.com/v1/forecast.json";

const keyword = document.querySelector(".keyword");
const btnSearch = document.querySelector(".btn-search");

/* SEARCH HISTORY */
const historyList = document.getElementById("historyList");
let searchHistory = JSON.parse(localStorage.getItem("weatherHistory")) || [];

/* OUTPUT CURRENT */
const locationEl = document.getElementById("location");
const iconEl = document.getElementById("icon");
const tempEl = document.getElementById("temp");
const datetimeEl = document.getElementById("datetime");
const conditionEl = document.getElementById("condition");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const windDirEl = document.getElementById("windDir");
const feelsLikeEl = document.getElementById("feelslike");
const pressureEl = document.getElementById("pressure");

/* AQI */
const aqiStatusEl = document.getElementById("aqiStatus");
const aqiFillEl = document.getElementById("aqiFill");
const aqiValueEl = document.getElementById("aqiValue");
const aqiWarningEl = document.getElementById("aqiWarning");

/* FORECAST */
const forecastEl = document.getElementById("forecast");

/* MAP */
const map = L.map("map").setView([-6.2, 106.816666], 10);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);
let marker;

/* HELPER */
function getWindDirection(deg) {
    const d = ["N","NE","E","SE","S","SW","W","NW"];
    return d[Math.round(deg / 45) % 8];
}

/* AQI UI */
function setAQIMood(aqi) {
    let color, status, warn;
    const fog = document.querySelector(".fog");
    if (fog) fog.style.display = "none";

    if (aqi === 1) {
        color = "#4CAF50";
        status = "😄 Bersih";
        warn = "Aman untuk aktivitas luar";
    } else if (aqi === 2) {
        color = "#8BC34A";
        status = "🙂 Cukup Bersih";
        warn = "Masih nyaman";
    } else if (aqi === 3) {
        color = "#FFC107";
        status = "😐 Sedang";
        warn = "Kurangi aktivitas berat";
    } else {
        color = "#F44336";
        status = "😷 Tidak Sehat";
        warn = "Disarankan di dalam ruangan";
        if (fog) fog.style.display = "block";
    }

    aqiStatusEl.innerText = status;
    aqiFillEl.style.background = color;
    aqiFillEl.style.width = (aqi * 20) + "%";
    aqiValueEl.innerText = "AQI Level: " + aqi;
    aqiWarningEl.innerText = warn;
}

/* UPDATE CURRENT UI */
function updateCurrent(data) {
    locationEl.innerText = `${data.location.name}, ${data.location.country}`;
    iconEl.src = "https:" + data.current.condition.icon;
    tempEl.innerText = data.current.temp_c + " °C";
    datetimeEl.innerText = data.location.localtime;
    conditionEl.innerText = data.current.condition.text;
    humidityEl.innerText = data.current.humidity;
    windEl.innerText = data.current.wind_kph;
    windDirEl.innerText = getWindDirection(data.current.wind_degree);
    feelsLikeEl.innerText = data.current.feelslike_c;
    pressureEl.innerText = data.current.pressure_mb;
    window.currentWeatherCondition = data.current.condition.text;

    if (data.current.air_quality) {
        setAQIMood(data.current.air_quality["us-epa-index"]);
    }
}

/* RENDER FORECAST 3 HARI (MULAI BESOK) */
function renderForecast(days) {
    forecastEl.innerHTML = "";

    // Ambil BESOK + 2 hari berikutnya
    const nextDays = days.slice(1, 4);

    nextDays.forEach(day => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <p>${new Date(day.date).toLocaleDateString("id-ID", {
                weekday: "short",
                day: "numeric",
                month: "short"
            })}</p>
            <img src="https:${day.day.condition.icon}">
            <h4>${day.day.avgtemp_c} °C</h4>
            <small>${day.day.condition.text}</small>
        `;

        forecastEl.appendChild(card);
    });
}

/* SEARCH HISTORY */
function saveHistory(city) {
    if (!searchHistory.includes(city)) {
        searchHistory.unshift(city);
        if (searchHistory.length > 7) searchHistory.pop();
        localStorage.setItem("weatherHistory", JSON.stringify(searchHistory));
    }
}

function renderHistory(filter = "") {
    historyList.innerHTML = "";

    const filtered = searchHistory.filter(c =>
        c.toLowerCase().includes(filter.toLowerCase())
    );

    if (!filtered.length) {
        historyList.style.display = "none";
        return;
    }

    filtered.forEach(city => {
        const li = document.createElement("li");
        li.innerText = city;
        li.onclick = () => {
            keyword.value = city;
            getWeather(city);
            historyList.style.display = "none";
        };
        historyList.appendChild(li);
    });

    historyList.style.display = "block";
}

/* FETCH WEATHER */
function getWeather(q) {
    fetch(`${weatherAPI}?key=${apiKey}&q=${q}&days=4&aqi=yes`)
        .then(res => res.json())
        .then(data => {
            updateCurrent(data);
            renderForecast(data.forecast.forecastday);
            saveHistory(data.location.name);

            const { lat, lon } = data.location;
            map.setView([lat, lon], 10);

            if (marker) map.removeLayer(marker);
            marker = L.marker([lat, lon])
                .addTo(map)
                .bindPopup(`
                    <b>${data.location.name}</b><br>
                    ${data.current.temp_c} °C
                `)
                .openPopup();
        });
}

/* EVENTS */
btnSearch.onclick = () => {
    if (keyword.value) {
        getWeather(keyword.value);
        historyList.style.display = "none";
    }
};

keyword.addEventListener("focus", () => renderHistory(keyword.value));
keyword.addEventListener("input", () => renderHistory(keyword.value));

document.addEventListener("click", e => {
    if (!e.target.closest(".search-wrapper")) {
        historyList.style.display = "none";
    }
});

map.on("click", e => {
    getWeather(`${e.latlng.lat},${e.latlng.lng}`);
});

/* DEFAULT */
getWeather("Jakarta");