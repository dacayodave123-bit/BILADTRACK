
// ==========================================
// BILADTRACK - SOLAR DRYING MONITOR
// MIN​DANAO CROP LOCATION + WEATHER SYSTEM
// OPENWEATHERMAP API INTEGRATION
// ==========================================


// ==========================================
// 1. API CONFIGURATION
// ==========================================

// IMPORTANT: Replace with your NEW OpenWeatherMap API key.
const API_KEY = "e71bdfa0be4574f38214b67f749f6527";

const CURRENT_WEATHER_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast";

const GEOCODING_URL =
    "https://api.openweathermap.org/geo/1.0/direct";


// ==========================================
// 2. HTML ELEMENTS
// ==========================================

const locationDropdown = document.getElementById("location");
const cropDropdown = document.getElementById("crop");
const cropDisplay = document.getElementById("cropDisplay");

const mapSearch = document.getElementById("mapSearch");
const searchButton = document.getElementById("searchButton");
const locationStatus = document.getElementById("locationStatus");

const cropLocationFilter =
    document.getElementById("cropLocationFilter");

const cropLocationStatus =
    document.getElementById("cropLocationStatus");

const dryingLocationList =
    document.getElementById("dryingLocationList");

const weatherStatus = document.getElementById("weatherStatus");
const weatherLocation = document.getElementById("weatherLocation");

const temperature = document.getElementById("temperature");
const humidity = document.getElementById("humidity");
const rain = document.getElementById("rain");
const solar = document.getElementById("solar");
const wind = document.getElementById("wind");
const weatherCondition = document.getElementById("weatherCondition");

const forecastContainer =
    document.getElementById("forecastContainer");

const forecastStatus =
    document.getElementById("forecastStatus");

const forecastLocation =
    document.getElementById("forecastLocation");

const refreshWeatherButton =
    document.getElementById("refreshWeather");

const calculateButton =
    document.getElementById("calculateButton");


// ==========================================
// 3. CURRENT LOCATION VARIABLES
// ==========================================

let currentLat = 6.1164;
let currentLng = 125.1716;

let currentLocationName = "General Santos City";

let currentWeatherData = null;

let weatherRequestNumber = 0;
let forecastRequestNumber = 0;


// ==========================================
// 4. CROP PROFILES
// ==========================================

const cropProfiles = {

    Rice: {
        idealTemp: 32,
        idealHumidity: 45
    },

    Corn: {
        idealTemp: 35,
        idealHumidity: 40
    },

    Coconut: {
        idealTemp: 32,
        idealHumidity: 50
    },

    Coffee: {
        idealTemp: 30,
        idealHumidity: 45
    },

    Cacao: {
        idealTemp: 32,
        idealHumidity: 50
    },

    Cassava: {
        idealTemp: 35,
        idealHumidity: 45
    },

    Abaca: {
        idealTemp: 32,
        idealHumidity: 50
    },

    Other: {
        idealTemp: 32,
        idealHumidity: 45
    }

};


// ==========================================
// 5. MIN​DANAO CROP DRYING LOCATIONS
// ==========================================

// These coordinates represent approximate town/city areas.
// They are NOT coordinates of confirmed drying facilities.
// All entries are recommended areas pending site verification.

const cropLocations = [

    // COFFEE

    {
        name: "Manolo Fortich",
        province: "Bukidnon",
        crop: "Coffee",
        lat: 8.358,
        lng: 124.864,
        type: "Recommended area"
    },

    {
        name: "Valencia City",
        province: "Bukidnon",
        crop: "Coffee",
        lat: 7.906,
        lng: 125.095,
        type: "Recommended area"
    },

    {
        name: "Davao City - Calinan",
        province: "Davao del Sur",
        crop: "Coffee",
        lat: 7.190,
        lng: 125.405,
        type: "Recommended area"
    },


    // CORN

    {
        name: "Maramag",
        province: "Bukidnon",
        crop: "Corn",
        lat: 7.833,
        lng: 125.003,
        type: "Recommended area"
    },

    {
        name: "Kadingilan",
        province: "Bukidnon",
        crop: "Corn",
        lat: 7.604,
        lng: 124.908,
        type: "Recommended area"
    },

    {
        name: "Kidapawan City",
        province: "Cotabato",
        crop: "Corn",
        lat: 7.008,
        lng: 125.089,
        type: "Recommended area"
    },


    // RICE

    {
        name: "Sto. Tomas",
        province: "Davao del Norte",
        crop: "Rice",
        lat: 7.533,
        lng: 125.623,
        type: "Recommended area"
    },

    {
        name: "Koronadal City",
        province: "South Cotabato",
        crop: "Rice",
        lat: 6.503,
        lng: 124.847,
        type: "Recommended area"
    },

    {
        name: "General Santos City",
        province: "South Cotabato",
        crop: "Rice",
        lat: 6.116,
        lng: 125.172,
        type: "Recommended area"
    },


    // CASSAVA

    {
        name: "Malitbog",
        province: "Bukidnon",
        crop: "Cassava",
        lat: 8.533,
        lng: 124.881,
        type: "Recommended area"
    },

    {
        name: "Kadingilan",
        province: "Bukidnon",
        crop: "Cassava",
        lat: 7.604,
        lng: 124.908,
        type: "Recommended area"
    },

    {
        name: "Matalam",
        province: "Cotabato",
        crop: "Cassava",
        lat: 7.087,
        lng: 124.900,
        type: "Recommended area"
    },


    // CACAO

    {
        name: "Kapalong",
        province: "Davao del Norte",
        crop: "Cacao",
        lat: 7.772,
        lng: 125.558,
        type: "Recommended area"
    },

    {
        name: "Calinan",
        province: "Davao City",
        crop: "Cacao",
        lat: 7.190,
        lng: 125.405,
        type: "Recommended area"
    },

    {
        name: "Malungon",
        province: "Sarangani",
        crop: "Cacao",
        lat: 6.279,
        lng: 125.282,
        type: "Recommended area"
    },


    // COCONUT

    {
        name: "Manay",
        province: "Davao Oriental",
        crop: "Coconut",
        lat: 6.990,
        lng: 126.540,
        type: "Recommended area"
    },

    {
        name: "Mati City",
        province: "Davao Oriental",
        crop: "Coconut",
        lat: 6.955,
        lng: 126.217,
        type: "Recommended area"
    },

    {
        name: "Malungon",
        province: "Sarangani",
        crop: "Coconut",
        lat: 6.279,
        lng: 125.282,
        type: "Recommended area"
    },


    // ABACA

    {
        name: "Mati City",
        province: "Davao Oriental",
        crop: "Abaca",
        lat: 6.955,
        lng: 126.217,
        type: "Recommended area"
    },

    {
        name: "Baganga",
        province: "Davao Oriental",
        crop: "Abaca",
        lat: 7.574,
        lng: 126.560,
        type: "Recommended area"
    }

];


// ==========================================
// 6. INITIALIZE LEAFLET MAP
// ==========================================

const map = L.map("map", {
    zoomControl: true,
    scrollWheelZoom: true
}).setView([currentLat, currentLng], 8);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19
    }
).addTo(map);

L.control.scale().addTo(map);


// ==========================================
// 7. MAP MARKER LAYERS
// ==========================================

// Main selected location marker.

let locationMarker = L.marker([
    currentLat,
    currentLng
]).addTo(map);

locationMarker.bindPopup(currentLocationName);


// Separate layer for crop-specific markers.

const cropMarkerLayer = L.layerGroup().addTo(map);


// ==========================================
// 8. SELECT LOCATION
// ==========================================

function selectLocation(lat, lng, name) {

    currentLat = Number(lat);
    currentLng = Number(lng);

    currentLocationName = name;

    map.flyTo(
        [currentLat, currentLng],
        14,
        {
            animate: true,
            duration: 1.5
        }
    );

    locationMarker.setLatLng([
        currentLat,
        currentLng
    ]);

    locationMarker
        .bindPopup(`<strong>${escapeHTML(name)}</strong>`)
        .openPopup();

    if (weatherLocation) {
        weatherLocation.textContent = name;
    }

    if (forecastLocation) {
        forecastLocation.textContent = name;
    }

    if (locationStatus) {
        locationStatus.textContent =
            "Selected location: " + name;
    }

    getWeather();
    getForecast();

    resetSuitability();

}


// ==========================================
// 9. SAFE HTML TEXT
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}


// ==========================================
// 10. LOCATION DROPDOWN
// ==========================================

if (locationDropdown) {

    locationDropdown.addEventListener("change", function () {

        const selectedValue = this.value.split("|");

        const coordinates =
            selectedValue[0].split(",");

        const lat = Number(coordinates[0]);
        const lng = Number(coordinates[1]);

        const name =
            selectedValue[1] || "Selected Location";

        if (!Number.isFinite(lat) ||
            !Number.isFinite(lng)) {

            locationStatus.textContent =
                "Invalid location coordinates.";

            return;
        }

        selectLocation(lat, lng, name);

    });

}


// ==========================================
// 11. SEARCH LOCATION
// ==========================================

async function searchLocation() {

    const query = mapSearch.value.trim();

    if (!query) {

        locationStatus.textContent =
            "Please enter a location.";

        return;
    }

    if (!API_KEY ||
        API_KEY === "YOUR_NEW_OPENWEATHERMAP_API_KEY") {

        locationStatus.textContent =
            "Please add your OpenWeatherMap API key.";

        return;
    }

    try {

        locationStatus.textContent =
            "Searching for location...";

        searchButton.disabled = true;

        const url =
            `${GEOCODING_URL}?q=${encodeURIComponent(query)}&limit=5&appid=${API_KEY}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location search failed.");
        }

        const results = await response.json();

        if (!results || results.length === 0) {

            locationStatus.textContent =
                "Location not found. Try another search.";

            return;
        }

        // Prefer a Philippine result.

        const place =
            results.find(item => item.country === "PH") ||
            results[0];

        const name = [
            place.name,
            place.state,
            place.country
        ].filter(Boolean).join(", ");

        selectLocation(
            place.lat,
            place.lon,
            name
        );

        locationStatus.textContent =
            "Location found: " + name;

    } catch (error) {

        console.error("Location Search Error:", error);

        locationStatus.textContent =
            "Unable to search location. Please try again.";

    } finally {

        searchButton.disabled = false;

    }

}


if (searchButton) {

    searchButton.addEventListener(
        "click",
        searchLocation
    );

}


if (mapSearch) {

    mapSearch.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            searchLocation();
        }

    });

}


// ==========================================
// 12. CROP MARKER ICON
// ==========================================

function getCropColor(crop) {

    const colors = {
        Coffee: "#795548",
        Corn: "#E6A817",
        Rice: "#55A66B",
        Cassava: "#B17A43",
        Cacao: "#8B5A3C",
        Coconut: "#269B9B",
        Abaca: "#8A9B38"
    };

    return colors[crop] || "#23845B";

}


// ==========================================
// 13. DISPLAY CROP MARKERS
// ==========================================

function displayCropLocations(selectedCrop = "All") {

    cropMarkerLayer.clearLayers();

    const filteredLocations =
        selectedCrop === "All"
            ? cropLocations
            : cropLocations.filter(
                location => location.crop === selectedCrop
            );

    filteredLocations.forEach(location => {

        const color = getCropColor(location.crop);

        const marker = L.circleMarker(
            [location.lat, location.lng],
            {
                radius: 10,
                color: "#FFFFFF",
                weight: 3,
                fillColor: color,
                fillOpacity: 0.95
            }
        );

        const popupContent = `
            <div class="crop-marker-popup">

                <strong>${escapeHTML(location.name)}</strong>

                <p>${escapeHTML(location.province)}, Mindanao</p>

                <p>Crop: ${escapeHTML(location.crop)}</p>

                <p>
                    <strong>Recommended area</strong>
                </p>

                <button
                    type="button"
                    class="analyze-marker-button"
                    data-lat="${location.lat}"
                    data-lng="${location.lng}"
                    data-name="${escapeHTML(location.name + ", " + location.province)}"
                >
                    Analyze Weather
                </button>

            </div>
        `;

        marker.bindPopup(popupContent);

        marker.on("popupopen", function (event) {

            const button =
                event.popup.getElement().querySelector(
                    ".analyze-marker-button"
                );

            if (button) {

                button.addEventListener("click", function () {

                    const lat = Number(this.dataset.lat);
                    const lng = Number(this.dataset.lng);
                    const name = this.dataset.name;

                    selectLocation(lat, lng, name);

                });

            }

        });

        marker.addTo(cropMarkerLayer);

    });

    // Update location filter status.

    if (cropLocationStatus) {

        if (filteredLocations.length === 0) {

            cropLocationStatus.textContent =
                "No locations are currently listed for this crop.";

        } else {

            cropLocationStatus.textContent =
                `${filteredLocations.length} recommended location(s) displayed on the map.`;

        }

    }

    // Fit the map to the filtered markers.

    if (filteredLocations.length > 0) {

        const bounds = L.latLngBounds(
            filteredLocations.map(location => [
                location.lat,
                location.lng
            ])
        );

        map.fitBounds(bounds, {
            padding: [40, 40],
            maxZoom: 9
        });

    }

}


// ==========================================
// 14. FILTER LOCATION DIRECTORY
// ==========================================

function filterLocationDirectory(selectedCrop = "All") {

    if (!dryingLocationList) return;

    const cards =
        dryingLocationList.querySelectorAll(
            ".drying-location-card"
        );

    cards.forEach(card => {

        const cardCrop = card.dataset.crop;

        const shouldShow =
            selectedCrop === "All" ||
            cardCrop === selectedCrop;

        card.style.display =
            shouldShow ? "" : "none";

    });

}


// ==========================================
// 15. APPLY CROP LOCATION FILTER
// ==========================================

function applyCropLocationFilter(selectedCrop) {

    displayCropLocations(selectedCrop);

    filterLocationDirectory(selectedCrop);

}


// ==========================================
// 16. UPDATE CROP
// ==========================================

function updateCrop() {

    if (!cropDropdown) return;

    const selectedCrop = cropDropdown.value;

    if (cropDisplay) {
        cropDisplay.textContent = selectedCrop;
    }

    // Synchronize the crop location filter.

    if (cropLocationFilter) {
        cropLocationFilter.value = selectedCrop;
    }

    applyCropLocationFilter(selectedCrop);

    resetSuitability();

}


// ==========================================
// 17. CROP FILTER EVENT
// ==========================================

if (cropLocationFilter) {

    cropLocationFilter.addEventListener("change", function () {

        const selectedCrop = this.value;

        applyCropLocationFilter(selectedCrop);

    });

}


// ==========================================
// 18. WEATHER CONDITION DESCRIPTION
// ==========================================

function getWeatherDescription(weatherCode) {

    const descriptions = {

        200: "Thunderstorm with light rain",
        201: "Thunderstorm with rain",
        202: "Thunderstorm with heavy rain",
        210: "Light thunderstorm",
        211: "Thunderstorm",
        212: "Heavy thunderstorm",
        221: "Ragged thunderstorm",
        230: "Thunderstorm with light drizzle",
        231: "Thunderstorm with drizzle",
        232: "Thunderstorm with heavy drizzle",

        300: "Light drizzle",
        301: "Drizzle",
        302: "Heavy drizzle",
        310: "Light drizzle rain",
        311: "Drizzle rain",
        312: "Heavy drizzle rain",
        313: "Shower rain",
        314: "Heavy shower rain",
        321: "Shower drizzle",

        500: "Light rain",
        501: "Moderate rain",
        502: "Heavy rain",
        503: "Very heavy rain",
        504: "Extreme rain",
        511: "Freezing rain",
        520: "Light rain showers",
        521: "Rain showers",
        522: "Heavy rain showers",
        531: "Ragged rain showers",

        600: "Light snow",
        601: "Snow",
        602: "Heavy snow",

        701: "Mist",
        711: "Smoke",
        721: "Haze",
        731: "Dust",
        741: "Fog",
        751: "Sand",
        761: "Dust",
        762: "Volcanic ash",
        771: "Squalls",
        781: "Tornado",

        800: "Clear sky",
        801: "Few clouds",
        802: "Scattered clouds",
        803: "Broken clouds",
        804: "Overcast clouds"

    };

    return descriptions[weatherCode] ||
        "Unknown weather condition";

}


// ==========================================
// 19. GET CURRENT WEATHER
// ==========================================

async function getWeather() {

    const requestNumber = ++weatherRequestNumber;

    if (!API_KEY ||
        API_KEY === "YOUR_NEW_OPENWEATHERMAP_API_KEY") {

        weatherStatus.textContent =
            "Please configure your OpenWeatherMap API key.";

        return;
    }

    try {

        weatherStatus.textContent =
            "Loading weather...";

        const url =
            `${CURRENT_WEATHER_URL}?lat=${currentLat}&lon=${currentLng}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {

            if (response.status === 401) {
                throw new Error(
                    "Invalid API key or API key not activated."
                );
            }

            if (response.status === 404) {
                throw new Error("Weather location not found.");
            }

            throw new Error(
                `Weather API error: ${response.status}`
            );

        }

        const data = await response.json();

        if (requestNumber !== weatherRequestNumber) return;

        currentWeatherData = data;

        // TEMPERATURE

        temperature.textContent =
            data.main.temp.toFixed(1) + " °C";

        // HUMIDITY

        humidity.textContent =
            data.main.humidity + "%";

        // PRECIPITATION

        const rainAmount =
            data.rain?.["1h"] ?? 0;

        rain.textContent =
            rainAmount.toFixed(1) + " mm";

        // WIND SPEED

        const windSpeed =
            data.wind.speed * 3.6;

        wind.textContent =
            windSpeed.toFixed(1) + " km/h";

        // WEATHER CONDITION

        const condition =
            data.weather?.[0]?.description || "Unknown";

        weatherCondition.textContent =
            condition.charAt(0).toUpperCase() +
            condition.slice(1);

        // SOLAR RADIATION

        // The standard OpenWeatherMap current weather
        // endpoint does not provide solar radiation.

        solar.textContent = "Unavailable";

        // LOCATION

        if (weatherLocation) {
            weatherLocation.textContent =
                currentLocationName;
        }

        weatherStatus.textContent =
            "Weather updated successfully";

        resetSuitability();

    } catch (error) {

        if (requestNumber !== weatherRequestNumber) return;

        console.error("Weather Error:", error);

        weatherStatus.textContent =
            error.message ||
            "Unable to retrieve weather data.";

    }

}


// ==========================================
// 20. GET 24-HOUR WEATHER FORECAST
// ==========================================

async function getForecast() {

    const requestNumber = ++forecastRequestNumber;

    if (!API_KEY ||
        API_KEY === "YOUR_NEW_OPENWEATHERMAP_API_KEY") {

        forecastStatus.textContent =
            "Please configure your API key.";

        return;
    }

    try {

        forecastStatus.textContent =
            "Loading forecast...";

        forecastContainer.innerHTML = "";

        const url =
            `${FORECAST_URL}?lat=${currentLat}&lon=${currentLng}&appid=${API_KEY}&units=metric`;

        const response = await fetch(url);

        if (!response.ok) {

            if (response.status === 401) {
                throw new Error(
                    "Invalid OpenWeatherMap API key."
                );
            }

            throw new Error(
                `Forecast API error: ${response.status}`
            );

        }

        const data = await response.json();

        if (requestNumber !== forecastRequestNumber) return;

        // OpenWeatherMap provides 3-hour forecast intervals.
        // Eight periods represent approximately 24 hours.

        data.list.slice(0, 8).forEach(item => {

            const date = new Date(item.dt * 1000);

            const time = date.toLocaleTimeString(
                "en-PH",
                {
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "Asia/Manila"
                }
            );

            const icon = item.weather[0].icon;

            const description =
                item.weather[0].description;

            const temp =
                item.main.temp.toFixed(1);

            const humidityValue =
                item.main.humidity;

            const rainAmount =
                item.rain?.["3h"] ?? 0;

            const windSpeed =
                (item.wind.speed * 3.6).toFixed(1);

            const iconURL =
                `https://openweathermap.org/img/wn/${icon}@2x.png`;

            // CREATE FORECAST CARD

            const card =
                document.createElement("div");

            card.className = "forecast-card";

            const timeElement =
                document.createElement("h4");

            timeElement.textContent = time;

            const iconElement =
                document.createElement("img");

            iconElement.src = iconURL;
            iconElement.alt = description;

            const temperatureElement =
                document.createElement("h3");

            temperatureElement.textContent =
                temp + " °C";

            const conditionElement =
                document.createElement("p");

            conditionElement.textContent =
                description;

            const humidityElement =
                document.createElement("p");

            humidityElement.textContent =
                "Humidity: " + humidityValue + "%";

            const rainElement =
                document.createElement("p");

            rainElement.textContent =
                "Rain: " + rainAmount + " mm";

            const windElement =
                document.createElement("p");

            windElement.textContent =
                "Wind: " + windSpeed + " km/h";

            card.append(
                timeElement,
                iconElement,
                temperatureElement,
                conditionElement,
                humidityElement,
                rainElement,
                windElement
            );

            forecastContainer.appendChild(card);

        });

        if (forecastLocation) {
            forecastLocation.textContent =
                currentLocationName;
        }

        forecastStatus.textContent =
            "Forecast updated successfully";

    } catch (error) {

        if (requestNumber !== forecastRequestNumber) return;

        console.error("Forecast Error:", error);

        forecastStatus.textContent =
            error.message ||
            "Unable to retrieve forecast.";

    }

}


// ==========================================
// 21. CALCULATE SOLAR DRYING SUITABILITY
// ==========================================

function calculateSuitability() {

    if (!currentWeatherData) {

        alert("Please load weather data first.");

        return;
    }

    const selectedCrop = cropDropdown.value;

    const profile = cropProfiles[selectedCrop];

    if (!profile) return;

    const temp =
        currentWeatherData.main.temp;

    const humidityValue =
        currentWeatherData.main.humidity;

    const windSpeed =
        currentWeatherData.wind.speed * 3.6;

    const rainAmount =
        currentWeatherData.rain?.["1h"] ?? 0;


    // TEMPERATURE SCORE

    const tempScore = Math.max(
        0,
        100 - Math.abs(temp - profile.idealTemp) * 5
    );


    // HUMIDITY SCORE

    const humidityScore = Math.max(
        0,
        100 - Math.abs(
            humidityValue - profile.idealHumidity
        ) * 2
    );


    // RAIN SCORE

    const rainScore = Math.max(
        0,
        100 - rainAmount * 20
    );


    // WIND SCORE

    const windScore = Math.max(
        0,
        100 - Math.abs(windSpeed - 10) * 3
    );


    // SOLAR RADIATION IS UNAVAILABLE.
    // Use only the four available weather indicators.
    // The weights below are normalized to total 100%.

    const totalScore =
        (
            tempScore * 0.15 +
            humidityScore * 0.20 +
            rainScore * 0.25 +
            windScore * 0.10
        ) / 0.70;

    const finalScore =
        Math.round(totalScore);


    // DISPLAY SCORE

    document.getElementById("score").textContent =
        finalScore + "/100";


    // UPDATE PROGRESS BAR

    const scoreProgress =
        document.getElementById("scoreProgress");

    if (scoreProgress) {
        scoreProgress.style.width =
            finalScore + "%";
    }


    // CLASSIFICATION

    let classification;
    let recommendation;

    if (finalScore >= 80) {

        classification = "Highly Favorable";

        recommendation =
            "Current weather indicators are favorable for preliminary solar-drying assessment. Continue monitoring the forecast.";

    } else if (finalScore >= 60) {

        classification = "Moderately Favorable";

        recommendation =
            "Weather conditions appear moderately suitable. Monitor humidity, rain, and wind before drying.";

    } else if (finalScore >= 40) {

        classification = "Marginally Favorable";

        recommendation =
            "Conditions may be challenging. Consider using a protected or covered solar dryer.";

    } else {

        classification = "Unfavorable";

        recommendation =
            "Current weather conditions are not favorable. Postpone outdoor drying if possible.";

    }


    document.getElementById("classification").textContent =
        classification;

    document.getElementById("recommendation").textContent =
        recommendation;

    document.getElementById("limitations").textContent =
        "Preliminary estimate using temperature, humidity, precipitation, and wind. Solar radiation is unavailable from this API endpoint. The crop profile values are illustrative and must be validated against crop-specific drying standards.";

    document.getElementById("suitabilityStatus").textContent =
        "Analysis completed for " + selectedCrop +
        " in " + currentLocationName + ".";

}


// ==========================================
// 22. RESET SUITABILITY
// ==========================================

function resetSuitability() {

    const score =
        document.getElementById("score");

    const classification =
        document.getElementById("classification");

    const recommendation =
        document.getElementById("recommendation");

    const limitations =
        document.getElementById("limitations");

    const suitabilityStatus =
        document.getElementById("suitabilityStatus");

    const scoreProgress =
        document.getElementById("scoreProgress");

    if (score) {
        score.textContent = "--/100";
    }

    if (scoreProgress) {
        scoreProgress.style.width = "0%";
    }

    if (classification) {
        classification.textContent =
            "Waiting for analysis";
    }

    if (recommendation) {
        recommendation.textContent =
            "Select a location and calculate its suitability.";
    }

    if (limitations) {
        limitations.textContent =
            "The result is a preliminary weather-based estimate.";
    }

    if (suitabilityStatus) {
        suitabilityStatus.textContent =
            "Waiting for weather data.";
    }

}


// ==========================================
// 23. REFRESH WEATHER BUTTON
// ==========================================

if (refreshWeatherButton) {

    refreshWeatherButton.addEventListener("click", function () {

        getWeather();
        getForecast();

    });

}


// ==========================================
// 24. CALCULATE BUTTON
// ==========================================

if (calculateButton) {

    calculateButton.addEventListener(
        "click",
        calculateSuitability
    );

}


// ==========================================
// 25. CROP DROPDOWN EVENT
// ==========================================

if (cropDropdown) {

    cropDropdown.addEventListener(
        "change",
        updateCrop
    );

}


// ==========================================
// 26. INITIALIZE APPLICATION
// ==========================================

function initializeApp() {

    // Update selected crop.

    updateCrop();

    // Display all crop-specific locations.

    displayCropLocations("All");

    // Load initial weather.

    getWeather();

    // Load initial forecast.

    getForecast();

    // Fix Leaflet map sizing.

    setTimeout(() => {

        map.invalidateSize();

    }, 300);

}


// ==========================================
// 27. AUTOMATIC WEATHER REFRESH
// ==========================================

// Refresh weather and forecast every 30 minutes.

setInterval(() => {

    getWeather();

    getForecast();

}, 30 * 60 * 1000);


// ==========================================
// 28. START APPLICATION
// ==========================================

initializeApp();
