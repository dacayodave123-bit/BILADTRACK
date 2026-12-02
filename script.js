
/* ==========================================
BILADTRACK - SOLAR DRYING MONITOR
OPENWEATHERMAP API INTEGRATION
========================================== */


/* ==========================================
1. API CONFIGURATION
========================================== */

const apiKeyInput = document.getElementById("apiKey");
const saveApiKeyButton = document.getElementById("saveApiKey");
const toggleApiKeyButton = document.getElementById("toggleApiKey");
const apiStatus = document.getElementById("apiStatus");

let API_KEY = localStorage.getItem("biladtrack_api_key") || "";

const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

let currentLatitude = 6.1164;
let currentLongitude = 125.1716;
let currentLocationName = "General Santos City";

let currentWeatherData = null;
let forecastWeatherData = null;

let map;
let locationMarkers = [];
let isWeatherLoading = false;


/* ==========================================
2. HTML ELEMENTS
========================================== */

const locationDropdown = document.getElementById("location");
const mapSearch = document.getElementById("mapSearch");
const searchButton = document.getElementById("searchButton");
const locationStatus = document.getElementById("locationStatus");

const cropDropdown = document.getElementById("crop");
const cropDisplay = document.getElementById("cropDisplay");
const cropLocationFilter = document.getElementById("cropLocationFilter");

const weatherStatus = document.getElementById("weatherStatus");
const weatherLocation = document.getElementById("weatherLocation");

const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const rain = document.getElementById("rain");
const solar = document.getElementById("solar");
const wind = document.getElementById("wind");
const weatherCondition = document.getElementById("weatherCondition");

const forecastStatus = document.getElementById("forecastStatus");
const forecastContainer = document.getElementById("forecastContainer");

const calculateButton = document.getElementById("calculateButton");
const scoreDisplay = document.getElementById("score");
const scoreProgress = document.getElementById("scoreProgress");
const classification = document.getElementById("classification");
const recommendation = document.getElementById("recommendation");
const limitations = document.getElementById("limitations");
const suitabilityStatus = document.getElementById("suitabilityStatus");


/* ==========================================
3. OPENWEATHERMAP API KEY
========================================== */

// Load previously saved API key.

if (API_KEY) {
    apiKeyInput.value = API_KEY;
    apiStatus.textContent = "Saved API key found. Ready to connect.";
}


// Save and validate API key.

saveApiKeyButton.addEventListener("click", async function () {

    const enteredKey = apiKeyInput.value.trim();

    if (!enteredKey) {
        apiStatus.textContent = "Please enter your API key.";
        return;
    }

    if (enteredKey.length < 20) {
        apiStatus.textContent = "Please check your API key.";
        return;
    }

    API_KEY = enteredKey;

    saveApiKeyButton.disabled = true;
    saveApiKeyButton.textContent = "Checking...";

    apiStatus.textContent = "Validating API key...";

    try {

        const url =
            `${WEATHER_URL}?lat=${currentLatitude}` +
            `&lon=${currentLongitude}` +
            `&appid=${encodeURIComponent(API_KEY)}&units=metric`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to validate API key."
            );
        }

        // Save only after successful validation.
        localStorage.setItem("biladtrack_api_key", API_KEY);

        apiStatus.textContent = "API key successfully connected!";
        apiStatus.style.color = "#23845B";

        await loadWeatherData();

    } catch (error) {

        API_KEY = "";

        localStorage.removeItem("biladtrack_api_key");

        apiStatus.textContent =
            "API connection failed: " + error.message;

        apiStatus.style.color = "#d94b4b";

        weatherStatus.textContent = "API connection unavailable.";
        setWeatherIndicator("offline");

    } finally {

        saveApiKeyButton.disabled = false;
        saveApiKeyButton.textContent = "Save API Key";

    }

});


// Show and hide API key.

toggleApiKeyButton.addEventListener("click", function () {

    if (apiKeyInput.type === "password") {

        apiKeyInput.type = "text";
        toggleApiKeyButton.textContent = "Hide";

    } else {

        apiKeyInput.type = "password";
        toggleApiKeyButton.textContent = "Show";

    }

});


/* ==========================================
4. LOCATION DATA
========================================== */

const cropLocations = [

    {
        name: "Manolo Fortich",
        crop: "Coffee",
        latitude: 8.3700,
        longitude: 124.8700,
        type: "recommended"
    },

    {
        name: "Valencia City",
        crop: "Coffee",
        latitude: 7.9064,
        longitude: 125.0942,
        type: "recommended"
    },

    {
        name: "Maramag",
        crop: "Corn",
        latitude: 7.8333,
        longitude: 125.0000,
        type: "recommended"
    },

    {
        name: "Kadingilan",
        crop: "Corn",
        latitude: 7.6010,
        longitude: 124.9080,
        type: "recommended"
    },

    {
        name: "Sto. Tomas",
        crop: "Rice",
        latitude: 7.5333,
        longitude: 125.6167,
        type: "recommended"
    },

    {
        name: "Malitbog",
        crop: "Cassava",
        latitude: 8.5333,
        longitude: 124.8833,
        type: "recommended"
    },

    {
        name: "Calinan",
        crop: "Cacao",
        latitude: 7.1900,
        longitude: 125.4000,
        type: "recommended"
    },

    {
        name: "Kapalong",
        crop: "Cacao",
        latitude: 7.7700,
        longitude: 125.5600,
        type: "recommended"
    },

    {
        name: "Manay",
        crop: "Coconut",
        latitude: 7.2150,
        longitude: 126.5400,
        type: "recommended"
    },

    {
        name: "Malungon",
        crop: "Coconut",
        latitude: 6.2800,
        longitude: 125.2800,
        type: "recommended"
    },

    {
        name: "Mati City",
        crop: "Abaca",
        latitude: 6.9549,
        longitude: 126.2166,
        type: "recommended"
    },

    {
        name: "Baganga",
        crop: "Abaca",
        latitude: 7.5700,
        longitude: 126.5600,
        type: "recommended"
    }

];


/* ==========================================
5. INITIALIZE LEAFLET MAP
========================================== */

function initializeMap() {

    map = L.map("map").setView(
        [currentLatitude, currentLongitude],
        8
    );

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    L.control.scale().addTo(map);

    addCropMarkers();

    // Initial location marker.
    addSelectedLocationMarker();

    setTimeout(function () {
        map.invalidateSize();
    }, 300);

}


/* ==========================================
6. CUSTOM MAP MARKERS
========================================== */

function createMarkerIcon(type) {

    return L.divIcon({

        className: "",

        html: `
            <div class="crop-marker ${type}"></div>
        `,

        iconSize: [30, 30],
        iconAnchor: [15, 15]

    });

}


// Add crop markers to the map.

function addCropMarkers() {

    cropLocations.forEach(function (location) {

        const marker = L.marker(
            [location.latitude, location.longitude],
            {
                icon: createMarkerIcon(location.type)
            }
        ).addTo(map);

        marker.cropType = location.crop;

        marker.bindPopup(`
            <div>
                <strong>${location.name}</strong>
                <p>Crop: ${location.crop}</p>
                <p>Suggested agricultural area</p>

                <button
                    class="analyze-marker-button"
                    onclick="selectLocation(
                        ${location.latitude},
                        ${location.longitude},
                        '${location.name.replace(/'/g, "\\'")}'
                    )"
                >
                    Analyze Location
                </button>
            </div>
        `);

        locationMarkers.push(marker);

    });

}


// Add the currently selected location.

function addSelectedLocationMarker() {

    const marker = L.marker(
        [currentLatitude, currentLongitude]
    ).addTo(map);

    marker.bindPopup(
        `<strong>${currentLocationName}</strong><br>Selected location`
    );

    locationMarkers.push(marker);

}


// Remove previous selected markers and redraw crop markers.

function redrawMapMarkers() {

    locationMarkers.forEach(function (marker) {
        map.removeLayer(marker);
    });

    locationMarkers = [];

    addCropMarkers();

    addSelectedLocationMarker();

}


/* ==========================================
7. SELECT LOCATION
========================================== */

async function selectLocation(latitude, longitude, name) {

    currentLatitude = Number(latitude);
    currentLongitude = Number(longitude);
    currentLocationName = name;

    locationStatus.textContent =
        "Selected location: " + name;

    map.flyTo(
        [currentLatitude, currentLongitude],
        13,
        {
            animate: true,
            duration: 1.2
        }
    );

    weatherLocation.textContent = name;
    document.getElementById("forecastLocation").textContent = name;

    redrawMapMarkers();

    const selectedMarker = locationMarkers[
        locationMarkers.length - 1
    ];

    selectedMarker.openPopup();

    await loadWeatherData();

}


/* ==========================================
8. PREDEFINED LOCATION DROPDOWN
========================================== */

locationDropdown.addEventListener("change", function () {

    const selectedValue = this.value.split("|");

    const coordinates = selectedValue[0].split(",");

    const latitude = parseFloat(coordinates[0]);
    const longitude = parseFloat(coordinates[1]);

    const name = selectedValue[1];

    selectLocation(latitude, longitude, name);

});


/* ==========================================
9. LOCATION SEARCH
========================================== */

async function searchLocation() {

    const query = mapSearch.value.trim();

    if (!query) {

        locationStatus.textContent =
            "Please enter a location to search.";

        return;

    }

    locationStatus.textContent = "Searching location...";

    searchButton.disabled = true;

    try {

        const searchURL =
            "https://nominatim.openstreetmap.org/search?" +
            new URLSearchParams({
                q: query + ", Mindanao, Philippines",
                format: "json",
                limit: "1",
                countrycodes: "ph"
            });

        const response = await fetch(searchURL);

        if (!response.ok) {
            throw new Error("Location search unavailable.");
        }

        const results = await response.json();

        if (!results.length) {

            locationStatus.textContent =
                "Location not found. Try another search.";

            return;

        }

        const result = results[0];

        const latitude = parseFloat(result.lat);
        const longitude = parseFloat(result.lon);

        const name =
            result.name ||
            result.display_name.split(",")[0];

        await selectLocation(
            latitude,
            longitude,
            name
        );

        locationStatus.textContent =
            "Location found: " + result.display_name;

    } catch (error) {

        locationStatus.textContent =
            "Search error: " + error.message;

    } finally {

        searchButton.disabled = false;

    }

}

searchButton.addEventListener("click", searchLocation);

mapSearch.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchLocation();
    }

});


/* ==========================================
10. CROP LOCATION FILTER
========================================== */

cropLocationFilter.addEventListener("change", function () {

    const selectedCrop = this.value;

    const cards = document.querySelectorAll(
        ".drying-location-card"
    );

    let visibleCount = 0;

    // Filter directory cards.

    cards.forEach(function (card) {

        const crop = card.dataset.crop;

        const visible =
            selectedCrop === "All" ||
            crop === selectedCrop;

        card.style.display = visible ? "block" : "none";

        if (visible) {
            visibleCount++;
        }

    });

    // Filter crop markers on the map.

    locationMarkers.forEach(function (marker) {

        if (!marker.cropType) {
            return;
        }

        const visible =
            selectedCrop === "All" ||
            marker.cropType === selectedCrop;

        if (visible) {
            marker.addTo(map);
        } else {
            map.removeLayer(marker);
        }

    });

    if (selectedCrop === "All") {

        document.getElementById("cropLocationStatus").textContent =
            "Showing all recommended crop locations.";

    } else {

        document.getElementById("cropLocationStatus").textContent =
            "Showing " + visibleCount +
            " directory entries for " + selectedCrop + ".";

    }

});


/* ==========================================
11. CROP SELECTION
========================================== */

cropDropdown.addEventListener("change", function () {

    cropDisplay.textContent = this.value;

    // Reset previous analysis.

    scoreDisplay.textContent = "--/100";
    scoreProgress.style.width = "0%";

    classification.textContent = "Waiting for analysis";

    recommendation.textContent =
        "Calculate suitability for " + this.value + ".";

    suitabilityStatus.textContent = "";

});


/* ==========================================
12. WEATHER STATUS INDICATOR
========================================== */

function setWeatherIndicator(status) {

    const indicator = document.querySelector(
        ".status-indicator"
    );

    indicator.classList.remove(
        "online",
        "offline"
    );

    if (status === "online") {

        indicator.classList.add("online");

    } else if (status === "offline") {

        indicator.classList.add("offline");

    }

}


/* ==========================================
13. LOAD WEATHER DATA
========================================== */

async function loadWeatherData() {

    if (!API_KEY) {

        weatherStatus.textContent =
            "Please enter and save your OpenWeatherMap API key.";

        forecastStatus.textContent = "No API key";

        setWeatherIndicator("offline");

        return;

    }

    if (isWeatherLoading) {
        return;
    }

    isWeatherLoading = true;

    weatherStatus.textContent = "Updating weather information...";

    forecastStatus.textContent = "Updating...";

    setWeatherIndicator("offline");

    try {

        await Promise.all([
            getWeather(),
            getForecast()
        ]);

        weatherStatus.textContent =
            "Weather information successfully updated.";

        setWeatherIndicator("online");

    } catch (error) {

        weatherStatus.textContent =
            "Weather update failed: " + error.message;

        forecastStatus.textContent = "Unavailable";

        setWeatherIndicator("offline");

    } finally {

        isWeatherLoading = false;

    }

}


/* ==========================================
14. CURRENT WEATHER API
========================================== */

async function getWeather() {

    const url =
        `${WEATHER_URL}?lat=${currentLatitude}` +
        `&lon=${currentLongitude}` +
        `&appid=${encodeURIComponent(API_KEY)}` +
        `&units=metric`;

    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || "Unable to retrieve current weather."
        );

    }

    currentWeatherData = data;

    displayWeather(data);

}


// Display current weather information.

function displayWeather(data) {

    temperature.textContent =
        data.main.temp.toFixed(1) + " °C";

    humidity.textContent =
        data.main.humidity + " %";

    const precipitation =
        data.rain && data.rain["1h"] !== undefined
            ? data.rain["1h"]
            : 0;

    rain.textContent =
        precipitation.toFixed(1) + " mm";

    wind.textContent =
        (data.wind.speed * 3.6).toFixed(1) + " km/h";

    weatherCondition.textContent =
        data.weather[0].description;

    // OpenWeatherMap standard current weather
    // does not provide solar radiation.

    solar.textContent = "N/A";

}


/* ==========================================
15. WEATHER REFRESH BUTTON
========================================== */

document.getElementById("refreshWeather")
    .addEventListener("click", async function () {

        if (!API_KEY) {

            weatherStatus.textContent =
                "Please configure your API key first.";

            return;

        }

        await loadWeatherData();

    });


/* ==========================================
16. WEATHER ICON
========================================== */

function getWeatherIcon(condition) {

    const icons = {

        Clear: "☀️",
        Clouds: "☁️",
        Rain: "🌧️",
        Drizzle: "🌦️",
        Thunderstorm: "⛈️",
        Snow: "❄️",
        Mist: "🌫️",
        Smoke: "🌫️",
        Haze: "🌫️",
        Dust: "🌫️",
        Fog: "🌫️",
        Sand: "🌫️",
        Ash: "🌫️",
        Squall: "💨",
        Tornado: "🌪️"

    };

    return icons[condition] || "🌤️";

}


/* ==========================================
17. 24-HOUR WEATHER FORECAST
========================================== */

async function getForecast() {

    const url =
        `${FORECAST_URL}?lat=${currentLatitude}` +
        `&lon=${currentLongitude}` +
        `&appid=${encodeURIComponent(API_KEY)}` +
        `&units=metric`;

    const response = await fetch(url);

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || "Unable to retrieve forecast."
        );

    }

    forecastWeatherData = data;

    displayForecast(data);

}


// Display next 24 hours of forecast data.

function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const next24Hours = data.list.slice(0, 8);

    next24Hours.forEach(function (forecast) {

        const date = new Date(
            forecast.dt * 1000
        );

        const time = date.toLocaleTimeString(
            "en-PH",
            {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true
            }
        );

        const condition =
            forecast.weather[0].main;

        const icon =
            getWeatherIcon(condition);

        const temp =
            Math.round(forecast.main.temp);

        const rainProbability =
            Math.round((forecast.pop || 0) * 100);

        const card = document.createElement("article");

        card.className = "forecast-card";

        card.innerHTML = `
            <p class="forecast-time">${time}</p>

            <div class="forecast-icon">${icon}</div>

            <h3>${temp}°C</h3>

            <p>${condition}</p>

            <p>Rain: ${rainProbability}%</p>
        `;

        forecastContainer.appendChild(card);

    });

    forecastStatus.textContent =
        "Forecast updated";

}


/* ==========================================
18. SOLAR DRYING SUITABILITY CALCULATOR
========================================== */

calculateButton.addEventListener("click", calculateSuitability);


function calculateSuitability() {

    if (!currentWeatherData) {

        suitabilityStatus.textContent =
            "Weather data is unavailable. Connect your API key first.";

        return;

    }

    const temp =
        currentWeatherData.main.temp;

    const humidityValue =
        currentWeatherData.main.humidity;

    const windValue =
        currentWeatherData.wind.speed * 3.6;

    const precipitation =
        currentWeatherData.rain &&
        currentWeatherData.rain["1h"] !== undefined
            ? currentWeatherData.rain["1h"]
            : 0;

    const crop = cropDropdown.value;

    // TEMPERATURE SCORE (0-100)

    let temperatureScore;

    if (temp >= 30 && temp <= 38) {
        temperatureScore = 100;
    } else if (temp >= 25 && temp < 30) {
        temperatureScore = 80;
    } else if (temp > 38 && temp <= 42) {
        temperatureScore = 70;
    } else if (temp >= 20 && temp < 25) {
        temperatureScore = 60;
    } else {
        temperatureScore = 30;
    }

    // HUMIDITY SCORE (0-100)

    let humidityScore;

    if (humidityValue <= 50) {
        humidityScore = 100;
    } else if (humidityValue <= 60) {
        humidityScore = 85;
    } else if (humidityValue <= 70) {
        humidityScore = 65;
    } else if (humidityValue <= 80) {
        humidityScore = 40;
    } else {
        humidityScore = 20;
    }

    // PRECIPITATION SCORE (0-100)

    let rainScore;

    if (precipitation === 0) {
        rainScore = 100;
    } else if (precipitation <= 0.5) {
        rainScore = 70;
    } else if (precipitation <= 2) {
        rainScore = 40;
    } else {
        rainScore = 10;
    }

    // WIND SCORE (0-100)

    let windScore;

    if (windValue >= 5 && windValue <= 20) {
        windScore = 100;
    } else if (windValue < 5) {
        windScore = 70;
    } else if (windValue <= 30) {
        windScore = 60;
    } else {
        windScore = 25;
    }

    // WEIGHTED SCORE

    const totalScore = Math.round(

        temperatureScore * 0.30 +
        humidityScore * 0.25 +
        rainScore * 0.30 +
        windScore * 0.15

    );

    // CLASSIFICATION

    let result;

    if (totalScore >= 80) {

        result = "Highly Favorable";

    } else if (totalScore >= 60) {

        result = "Moderately Favorable";

    } else if (totalScore >= 40) {

        result = "Marginally Favorable";

    } else {

        result = "Unfavorable";

    }

    // RECOMMENDATION

    let advice;

    if (totalScore >= 80) {

        advice =
            `Current weather conditions in ${currentLocationName} ` +
            `are favorable for preliminary ${crop} drying. ` +
            `Continue monitoring weather changes and protect ` +
            `the products from unexpected rain.`;

    } else if (totalScore >= 60) {

        advice =
            `Conditions in ${currentLocationName} are moderately ` +
            `favorable for ${crop} drying. Monitor humidity and ` +
            `possible rainfall before starting.`;

    } else if (totalScore >= 40) {

        advice =
            `Conditions in ${currentLocationName} are marginal. ` +
            `Consider using a covered or improved solar drying ` +
            `system for ${crop}.`;

    } else {

        advice =
            `Current conditions are unfavorable for outdoor ` +
            `${crop} drying. Consider postponing drying activities ` +
            `or using a protected drying facility.`;

    }

    // DISPLAY RESULTS

    scoreDisplay.textContent =
        totalScore + "/100";

    scoreProgress.style.width =
        totalScore + "%";

    classification.textContent = result;

    recommendation.textContent = advice;

    limitations.textContent =
        "This preliminary estimate uses current temperature, " +
        "humidity, precipitation, and wind speed. It does not " +
        "measure solar radiation or account for crop-specific " +
        "moisture requirements, drying equipment, or site conditions.";

    suitabilityStatus.textContent =
        `Analysis completed for ${crop} in ${currentLocationName}.`;

}


/* ==========================================
19. AUTOMATIC WEATHER REFRESH
========================================== */

// Refresh weather every 30 minutes.

setInterval(function () {

    if (API_KEY && !isWeatherLoading) {
        loadWeatherData();
    }

}, 30 * 60 * 1000);


/* ==========================================
20. INITIALIZE APPLICATION
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    initializeMap();

    cropDisplay.textContent = cropDropdown.value;

    // Load weather only if a saved API key exists.

    if (API_KEY) {

        loadWeatherData();

    } else {

        weatherStatus.textContent =
            "Enter your OpenWeatherMap API key to start monitoring.";

        forecastStatus.textContent = "Waiting for API key";

    }

});
