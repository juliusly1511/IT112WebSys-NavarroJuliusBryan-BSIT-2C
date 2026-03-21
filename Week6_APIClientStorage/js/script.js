

// Global namespace
const Pollo = {};

// ========== MODAL SYSTEM ==========
Pollo.Modal = {
    show: function(message) {
        document.getElementById('modalMessage').innerHTML = message;
        document.getElementById('polloModal').style.display = 'block';
        
        setTimeout(() => {
            this.close();
        }, 3000);
    },
    
    close: function() {
        document.getElementById('polloModal').style.display = 'none';
    }
};

// ========== MAP FUNCTIONS ==========
Pollo.Map = {
    map: null,
    marker: null,
    
    init: function() {
        this.map = L.map('restaurant-map').setView([35.0844, -106.6504], 12);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
        }).addTo(this.map);
        
        // Add marker for HQ
        this.marker = L.marker([35.0844, -106.6504]).addTo(this.map)
            .bindPopup('<b>Los Pollos Hermanos</b><br>Albuquerque HQ')
            .openPopup();
    },
    
    selectLocation: function(lat, lon, name, element) {
        this.map.setView([lat, lon], 15);
        
        if (this.marker) {
            this.map.removeLayer(this.marker);
        }
        
        this.marker = L.marker([lat, lon]).addTo(this.map)
            .bindPopup(`<b>Los Pollos Hermanos</b><br>${name}`)
            .openPopup();
        
        document.getElementById('selectedLocation').innerHTML = 
            `<strong>Current Selection:</strong> ${name}`;
        
        // Update active location card
        document.querySelectorAll('.location-card').forEach(card => {
            card.classList.remove('active');
        });
        if (element) {
            element.classList.add('active');
        }
    },
    
    useMyLocation: function() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    
                    this.map.setView([lat, lon], 14);
                    
                    if (this.marker) {
                        this.map.removeLayer(this.marker);
                    }
                    
                    this.marker = L.marker([lat, lon]).addTo(this.map)
                        .bindPopup('<b>You are here</b><br>Find nearest Los Pollos!')
                        .openPopup();
                    
                    document.getElementById('selectedLocation').innerHTML = 
                        '<strong>Current Selection:</strong> Your Location';
                    
                    Pollo.Modal.show(' Found your location! Check nearby restaurants.');
                },
                (error) => {
                    Pollo.Modal.show('Could not get your location. Please enable location services.');
                }
            );
        } else {
            Pollo.Modal.show('Geolocation not supported by your browser.');
        }
    },
    
    resetToHQ: function() {
        this.selectLocation(35.0844, -106.6504, 'Albuquerque HQ', document.getElementById('loc-abq'));
    }
};

// ========== WEATHER FUNCTIONS ==========
Pollo.Weather = {
    apiKey: localStorage.getItem('weatherApiKey') || '',
    
    init: function() {
        document.getElementById('apiKey').value = this.apiKey;
    },
    
    saveApiKey: function() {
        const key = document.getElementById('apiKey').value.trim();
        if (key) {
            this.apiKey = key;
            localStorage.setItem('weatherApiKey', key);
            Pollo.Modal.show('API Key saved successfully!');
            this.getWeatherForCity(document.getElementById('cityInput').value);
        }
    },
    
    getWeatherForCity: function(city) {
        document.getElementById('cityInput').value = city;
        this.getWeather();
    },
    
    getWeather: async function() {
        const city = document.getElementById('cityInput').value.trim();
        
        if (!this.apiKey) {
            document.getElementById('travelAdvice').innerHTML = 
                'Please enter your OpenWeatherMap API key';
            return;
        }

        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (response.ok) {
                this.displayWeather(data);
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            document.getElementById('weatherDesc').innerHTML = 'Weather unavailable';
            document.getElementById('travelAdvice').innerHTML = 
                'Error fetching weather. Check API key.';
        }
    },
    
    displayWeather: function(data) {
        document.getElementById('temperature').innerHTML = `${Math.round(data.main.temp)}°C`;
        document.getElementById('humidity').innerHTML = `${data.main.humidity}%`;
        document.getElementById('windSpeed').innerHTML = `${data.wind.speed} m/s`;
        
        const desc = data.weather[0].description;
        document.getElementById('weatherDesc').innerHTML = desc;
        
        // Update weather icon
        const icon = document.getElementById('weatherIcon');
        const main = data.weather[0].main.toLowerCase();
        
        if (main.includes('cloud')) icon.className = 'bi bi-cloud-sun weather-icon';
        else if (main.includes('rain')) icon.className = 'bi bi-cloud-rain weather-icon';
        else if (main.includes('clear')) icon.className = 'bi bi-brightness-high weather-icon';
        else icon.className = 'bi bi-cloud weather-icon';
        
        // Give travel advice
        const temp = data.main.temp;
        const wind = data.wind.speed;
        const rain = data.weather[0].main;
        
        let advice = '';
        if (rain.includes('Rain')) {
            advice = 'Rainy - Good day to eat indoors!';
        } else if (temp > 30) {
            advice = 'Hot! Perfect for cold drinks and chicken!';
        } else if (temp < 10) {
            advice = 'Cold - Warm up with our spicy chicken!';
        } else if (wind > 10) {
            advice = 'Windy - Come inside for a cozy meal!';
        } else {
            advice = 'Perfect weather for Los Pollos!';
        }
        
        document.getElementById('travelAdvice').innerHTML = advice;
    }
};

// ========== PREFERENCES ==========
Pollo.Preferences = {
    load: function() {
        const theme = localStorage.getItem('polloTheme');
        const language = localStorage.getItem('polloLanguage');
        const favLocation = localStorage.getItem('polloFavLocation');
        
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            document.getElementById('themeSelect').value = 'dark';
            document.getElementById('themeToggle').innerHTML = 
                '<i class="bi bi-sun-fill me-2"></i>Light Mode';
        }
        
        if (language) {
            document.getElementById('languageSelect').value = language;
        }
        
        if (favLocation) {
            document.getElementById('favLocationSelect').value = favLocation;
            Pollo.Weather.getWeatherForCity(favLocation);
        }
    },
    
    savePreferences: function() {
        const theme = document.getElementById('themeSelect').value;
        const language = document.getElementById('languageSelect').value;
        const favLocation = document.getElementById('favLocationSelect').value;
        
        localStorage.setItem('polloTheme', theme);
        localStorage.setItem('polloLanguage', language);
        localStorage.setItem('polloFavLocation', favLocation);
        
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            document.getElementById('themeToggle').innerHTML = 
                '<i class="bi bi-sun-fill me-2"></i>Light Mode';
        } else {
            document.body.classList.remove('dark-mode');
            document.getElementById('themeToggle').innerHTML = 
                '<i class="bi bi-moon-fill me-2"></i>Dark Mode';
        }
        
        document.getElementById('savedMessage').style.display = 'block';
        setTimeout(() => {
            document.getElementById('savedMessage').style.display = 'none';
        }, 2000);
        
        Pollo.Weather.getWeatherForCity(favLocation);
        Pollo.Modal.show('Preferences saved!');
    }
};

// ========== ORDER LIST ==========
Pollo.Order = {
    load: function() {
        const tasks = JSON.parse(localStorage.getItem('polloOrder')) || [];
        const taskList = document.getElementById('taskList');
        taskList.innerHTML = '';
        
        tasks.forEach((task, index) => {
            this.addTaskToDOM(task, index);
        });
        
        this.updateCount();
    },
    
    addTask: function() {
        const input = document.getElementById('taskInput');
        const task = input.value.trim();
        
        if (task) {
            const tasks = JSON.parse(localStorage.getItem('polloOrder')) || [];
            tasks.push(task);
            localStorage.setItem('polloOrder', JSON.stringify(tasks));
            
            this.addTaskToDOM(task, tasks.length - 1);
            input.value = '';
            this.updateCount();
            
            Pollo.Modal.show('Item added to order!');
        }
    },
    
    addTaskToDOM: function(task, index) {
        const taskList = document.getElementById('taskList');
        const div = document.createElement('div');
        div.className = 'task-item';
        div.innerHTML = `
            <span>${task}</span>
            <button class="remove-task" onclick="Pollo.Order.removeTask(${index})">
                <i class="bi bi-trash"></i>
            </button>
        `;
        taskList.appendChild(div);
    },
    
    removeTask: function(index) {
        const tasks = JSON.parse(localStorage.getItem('polloOrder')) || [];
        tasks.splice(index, 1);
        localStorage.setItem('polloOrder', JSON.stringify(tasks));
        this.load();
        Pollo.Modal.show('Item removed from order');
    },
    
    updateCount: function() {
        const tasks = JSON.parse(localStorage.getItem('polloOrder')) || [];
        document.getElementById('taskCount').innerHTML = 
            `${tasks.length} item${tasks.length !== 1 ? 's' : ''} in order`;
    }
};

// ========== GITHUB ==========
Pollo.GitHub = {
    fetchProfile: async function() {
        const username = document.getElementById('githubInput').value.trim() || 'octocat';
        
        try {
            const response = await fetch(`https://api.github.com/users/${username}`);
            const data = await response.json();
            
            if (response.ok) {
                document.getElementById('githubAvatar').src = data.avatar_url;
                document.getElementById('githubName').innerHTML = data.name || data.login;
                document.getElementById('githubUsername').innerHTML = `@${data.login}`;
                document.getElementById('githubRepos').innerHTML = data.public_repos;
                document.getElementById('githubFollowers').innerHTML = data.followers;
                document.getElementById('githubFollowing').innerHTML = data.following;
            } else {
                Pollo.Modal.show('GitHub user not found');
            }
        } catch (error) {
            console.error('GitHub API error:', error);
            Pollo.Modal.show(' Error fetching GitHub profile');
        }
    }
};

// ========== TIME ==========
Pollo.Time = {
    update: function() {
        const now = new Date();
        const timeString = now.toLocaleTimeString();
        document.getElementById('currentTime').innerHTML = 
            `Los Pollos Time: ${timeString}`;
    }
};

// ========== THEME TOGGLE ==========
Pollo.Theme = {
    toggle: function() {
        if (document.body.classList.contains('dark-mode')) {
            document.body.classList.remove('dark-mode');
            document.getElementById('themeSelect').value = 'light';
            document.getElementById('themeToggle').innerHTML = '<i class="bi bi-moon-fill me-2"></i>Dark Mode';
            localStorage.setItem('polloTheme', 'light');
        } else {
            document.body.classList.add('dark-mode');
            document.getElementById('themeSelect').value = 'dark';
            document.getElementById('themeToggle').innerHTML = '<i class="bi bi-sun-fill me-2"></i>Light Mode';
            localStorage.setItem('polloTheme', 'dark');
        }
    }
};


document.addEventListener('keydown', function(e) {
    // Check if the active element is an input, textarea, or select
    const activeElement = document.activeElement;
    const isInputField = activeElement.tagName === 'INPUT' || 
                         activeElement.tagName === 'TEXTAREA' || 
                         activeElement.tagName === 'SELECT';
    
    // If we're in an input field, don't trigger shortcuts
    if (isInputField) {
        return; // Exit early, let the user type normally
    }
    
    // Only trigger shortcuts when not typing in input fields
    if (e.key.toLowerCase() === 'b') {
        e.preventDefault(); // Prevent default browser behavior
        document.body.style.backgroundColor = 'blue';
        Pollo.Modal.show('Blue mode activated! Press R to reset');
    }
    
    if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        document.body.style.backgroundColor = '';
        const theme = localStorage.getItem('polloTheme');
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        Pollo.Modal.show('Reset to saved theme');
    }
    
    if (e.key.toLowerCase() === 'd') {
        e.preventDefault();
        Pollo.Theme.toggle();
    }
    
    if (e.key.toLowerCase() === 'w') {
        e.preventDefault();
        Pollo.Weather.getWeatherForCity(document.getElementById('cityInput').value);
        Pollo.Modal.show('Updating weather...');
    }
    
    if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        Pollo.Modal.show('Shortcuts: B=Blue, R=Reset, D=Dark mode, W=Weather (not active in input fields)');
    }
});

// ========== WINDOW CLICK FOR MODAL ==========
window.addEventListener('click', function(e) {
    if (e.target === document.getElementById('polloModal')) {
        Pollo.Modal.close();
    }
});

// ========== INITIALIZATION ==========
window.onload = function() {
    // Initialize all modules
    Pollo.Map.init();
    Pollo.Weather.init();
    Pollo.Preferences.load();
    Pollo.Order.load();
    
    // Start time updates
    Pollo.Time.update();
    setInterval(() => Pollo.Time.update(), 1000);
    
    // Load default GitHub profile
    Pollo.GitHub.fetchProfile();
    
    // Load weather for default city if API key exists
    if (Pollo.Weather.apiKey) {
        Pollo.Weather.getWeatherForCity('Albuquerque');
    }
    
    // Add event listeners
    document.getElementById('themeToggle').addEventListener('click', Pollo.Theme.toggle);
    
    // Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Add focus/blur listeners to show when shortcuts are disabled
    const inputs = document.querySelectorAll('input, textarea, select');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            // Optional: Show a small hint that shortcuts are disabled
            this.setAttribute('placeholder', 'Shortcuts disabled while typing...');
        });
        input.addEventListener('blur', function() {
            // Restore original placeholder
            if (this.id === 'apiKey') {
                this.setAttribute('placeholder', 'Enter your API key');
            } else if (this.id === 'cityInput') {
                this.setAttribute('placeholder', 'Enter city (e.g., Albuquerque)');
            } else if (this.id === 'taskInput') {
                this.setAttribute('placeholder', 'Add item (e.g., 12pc bucket)');
            } else if (this.id === 'githubInput') {
                this.setAttribute('placeholder', 'GitHub username');
            }
        });
    });
};

// Export for global use
window.Pollo = Pollo;
window.PolloMap = Pollo.Map;
window.PolloWeather = Pollo.Weather;
window.PolloPreferences = Pollo.Preferences;
window.PolloOrder = Pollo.Order;
window.PolloGitHub = Pollo.GitHub;
window.PolloModal = Pollo.Modal;