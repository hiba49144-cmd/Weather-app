
const API_KEY = "713d7815d6152100311b182fc5e5d89c";


const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const errorMsg = document.getElementById("errorMsg");
const favoritesList = document.getElementById("favoritesList");
const themeBtn = document.getElementById("themeBtn");
const loader = document.getElementById("loader");
const forecastContainer = document.getElementById("forecastContainer");


async function getWeather(city) {

    try {

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();

        return {
            city: data.name,
            country: data.sys.country,
            temp: Math.round(data.main.temp),
            feelsLike: Math.round(data.main.feels_like),
            description: data.weather[0].description,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed,
            icon: data.weather[0].icon
        };

    } catch (error) {
        throw error;
    }
}


async function getForecast(city) {

    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
    );

    const data = await response.json();

    return data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );
}


async function searchWeather(city) {

    errorMsg.style.display = "none";
    loader.style.display = "block";
    weatherCard.style.display = "none";

    try {

        const weather = await getWeather(city);

        weatherCard.style.display = "block";

        weatherCard.innerHTML = `
            <h2>${weather.city}, ${weather.country}</h2>

            <img
            src="https://openweathermap.org/img/wn/${weather.icon}@4x.png">

            <h1>${weather.temp}°C</h1>

            <h3>${weather.description}</h3>

            <p><strong>Feels Like:</strong>
            ${weather.feelsLike}°C</p>

            <p><strong>Humidity:</strong>
            ${weather.humidity}%</p>

            <p><strong>Wind Speed:</strong>
            ${weather.windSpeed} m/s</p>

            <button onclick="addFavorite('${weather.city}')">
                ❤️ Add To Favorites
            </button>
        `;

        const forecast = await getForecast(city);

        displayForecast(forecast);

    } catch (error) {

        errorMsg.style.display = "block";
        errorMsg.textContent = error.message;

    } finally {

        loader.style.display = "none";
    }
}


function displayForecast(forecast) {

    forecastContainer.innerHTML = "";

    forecast.forEach(day => {

        const date = new Date(day.dt_txt);

        forecastContainer.innerHTML += `
            <div class="forecast-box">

                <h3>
                    ${date.toLocaleDateString("en-US", {
                        weekday: "short"
                    })}
                </h3>

                <img
                src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">

                <h4>${Math.round(day.main.temp)}°C</h4>

                <p>${day.weather[0].description}</p>

            </div>
        `;
    });
}


function addFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    if (!favorites.includes(city)) {

        favorites.push(city);

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

        loadFavorites();
    }
}


function removeFavorite(city) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(item => item !== city);

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    loadFavorites();
}


function loadFavorites() {

    const favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favoritesList.innerHTML = "";

    if (favorites.length === 0) {

        favoritesList.innerHTML = `
            <p>No favorites yet</p>
        `;

        return;
    }

    favorites.forEach(city => {

        favoritesList.innerHTML += `
            <div class="favorite-item">

                <span
                style="cursor:pointer"
                onclick="searchWeather('${city}')">
                    ${city}
                </span>

                <button onclick="removeFavorite('${city}')">
                    ❌
                </button>

            </div>
        `;
    });
}


let debounceTimer;

function debounceSearch() {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

        const city = cityInput.value.trim();

        if (city !== "") {
            searchWeather(city);
        }

    }, 500);
}


themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        themeBtn.innerHTML = "☀️ Light";

    } else {

        themeBtn.innerHTML = "🌙 Dark";
    }
});


document.addEventListener("DOMContentLoaded", () => {

    loadFavorites();

    searchBtn.addEventListener("click", () => {

        const city = cityInput.value.trim();

        if (city !== "") {
            searchWeather(city);
        }
    });

    cityInput.addEventListener("input", debounceSearch);

    cityInput.addEventListener("keypress", (e) => {

        if (e.key === "Enter") {

            const city = cityInput.value.trim();

            if (city !== "") {
                searchWeather(city);
            }
        }
    });
});


window.searchWeather = searchWeather;
window.addFavorite = addFavorite;
window.removeFavorite = removeFavorite;