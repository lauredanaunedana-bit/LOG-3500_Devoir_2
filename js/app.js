document.addEventListener('DOMContentLoaded', () => {
    // Récupération des éléments HTML
    const weatherForm = document.getElementById('weather-form');
    const cityInput = document.getElementById('city-input');
    const searchError = document.getElementById('search-error');
    
    const loadingSpinner = document.getElementById('loading-spinner');
    const apiError = document.getElementById('api-error');
    const weatherCard = document.getElementById('weather-card');
    
    const weatherLocation = document.getElementById('weather-location');
    const weatherIcon = document.getElementById('weather-icon');
    const weatherTemp = document.getElementById('weather-temp');
    const weatherStatus = document.getElementById('weather-status');
    const weatherWind = document.getElementById('weather-wind');

    // Correspondance des codes météo de l'API Open-Meteo
    const weatherCodeMap = {
        0: { text: "Ensoleillé / Ciel dégagé", icon: "☀️" },
        1: { text: "Principalement dégagé", icon: "🌤️" },
        2: { text: "Partiellement nuageux", icon: "⛅" },
        3: { text: "Nuageux", icon: "☁️" },
        45: { text: "Brouillard", icon: "🌫️" },
        48: { text: "Brouillard givrant", icon: "🌫️" },
        51: { text: "Bruine légère", icon: "🌧️" },
        53: { text: "Bruine modérée", icon: "🌧️" },
        55: { text: "Bruine dense", icon: "🌧️" },
        61: { text: "Pluie faible", icon: "🌧️" },
        63: { text: "Pluie modérée", icon: "🌧️" },
        65: { text: "Pluie forte", icon: "🌧️" },
        71: { text: "Chute de neige légère", icon: "❄️" },
        73: { text: "Chute de neige modérée", icon: "❄️" },
        75: { text: "Chute de neige forte", icon: "❄️" },
        80: { text: "Averses de pluie faibles", icon: "🌦️" },
        81: { text: "Averses de pluie modérées", icon: "🌦️" },
        82: { text: "Averses de pluie violentes", icon: "⛈️" },
        95: { text: "Orage faible ou modéré", icon: "⛈️" },
        96: { text: "Orage avec grêle légère", icon: "⛈️" }
    };

    // Gestion de la soumission du formulaire
    weatherForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Empêche le rechargement de la page
        
        const cleanInput = cityInput.value.trim(); // Nettoie les espaces inutiles

        // Validation : Si le champ est vide
        if (cleanInput === "") {
            cityInput.setAttribute('aria-invalid', 'true'); 
            cityInput.setAttribute('aria-describedby', 'search-error'); 
            searchError.textContent = "Veuillez entrer le nom d'une ville avant de lancer la recherche."; 
            searchError.classList.remove('hidden');
            return;
        }

        resetUI();
        await fetchWeatherData(cleanInput);
    });

    // Efface le message d'erreur lors de la saisie
    cityInput.addEventListener('input', () => {
        if (cityInput.getAttribute('aria-invalid') === 'true') {
            cityInput.removeAttribute('aria-invalid'); 
            cityInput.removeAttribute('aria-describedby'); 
            searchError.textContent = ""; 
            searchError.classList.add('hidden');
        }
    });

    // Fonction principale de récupération des données de l'API
    async function fetchWeatherData(cityName) {
        try {
            loadingSpinner.classList.remove('hidden'); // Affiche l'indicateur de chargement

            // Étape 1 : Recherche des coordonnées de la ville (Latitude et Longitude)
            const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
            const geoResponse = await fetch(geocodingUrl); 

            if (!geoResponse.ok) throw new Error('network'); 

            const geoData = await geoResponse.json();

            // Si la recherche ne retourne aucun résultat
            if (!geoData.results || geoData.results.length === 0) {
                displayApiError("Aucun résultat trouvé pour cette recherche. Veuillez vérifier l'orthographe."); 
                return;
            }

            const targetCity = geoData.results[0];
            const name = targetCity.name;
            const country = targetCity.country || "";
            const lat = targetCity.latitude;
            const lon = targetCity.longitude;

            // Étape 2 : Récupération de la météo avec les coordonnées obtenues
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
            const weatherResponse = await fetch(weatherUrl); 

            if (!weatherResponse.ok) throw new Error('network'); 

            const weatherData = await weatherResponse.json();
            
            if (!weatherData.current_weather) {
                displayApiError("Impossible de récupérer les conditions météo.");
                return;
            }

            // Extraction des données météo actuelles
            const current = weatherData.current_weather;
            const temp = current.temperature;
            const windspeed = current.windspeed;
            const code = current.weathercode; 

            // Récupération de la description textuelle et de l'icône correspondante
            const weatherCondition = weatherCodeMap[code] || { text: "Conditions inconnues", icon: "❓" };

            // Injection sécurisée des données dans le DOM (textContent)
            weatherLocation.textContent = country ? `${name}, ${country}` : name; 
            weatherTemp.textContent = temp.toFixed(1); 
            weatherWind.textContent = windspeed.toFixed(1); 
            weatherStatus.textContent = weatherCondition.text; 
            weatherIcon.textContent = weatherCondition.icon; 

            weatherCard.classList.remove('hidden'); // Affiche la carte des résultats !

        } catch (error) {
            displayApiError("Connexion impossible. Veuillez vérifier votre accès à internet."); 
        } finally {
            loadingSpinner.classList.add('hidden'); // Masque l'indicateur de chargement
        }
    }

    // Réinitialise l'interface avant une nouvelle recherche
    function resetUI() {
        apiError.classList.add('hidden');
        apiError.textContent = ""; 
        weatherCard.classList.add('hidden');
    }

    // Affiche les messages d'erreur de l'API
    function displayApiError(message) {
        apiError.textContent = message; 
        apiError.classList.remove('hidden');
    }
});