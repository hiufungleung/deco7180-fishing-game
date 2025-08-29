import fish_descriptions from "./fish_descriptions.js";
import spot_geo from "./spot_geo.js";
import spots_fishes from "./spots_fishes.js";
import { getWeather } from "./weather.js";

let searchExpanded = false;

function toggleSearch() {
    const searchInput = document.getElementById("search-input");
    const searchBar = document.getElementById("search-bar");

    if (!searchExpanded) {
        searchInput.classList.remove("closed");
        searchBar.classList.remove("closed");
        searchInput.focus();
        searchExpanded = true;
    } else {
        searchInput.classList.add("closed");
        searchBar.classList.add("closed");
        searchExpanded = false;
    }
}

window.toggleSearch = toggleSearch; // Expose toggleSearch to global scope

// Initialize sidebar functionality
document.addEventListener('DOMContentLoaded', () => {
    // Close sidebar button
    const closeSidebarBtn = document.getElementById('close-sidebar');
    if (closeSidebarBtn) {
        closeSidebarBtn.addEventListener('click', hideSidebar);
    }
    
    // Search functionality
    const searchIcon = document.getElementById('search-icon');
    const searchInput = document.getElementById('search-input');
    const searchBar = document.getElementById('search-bar');
    
    if (searchIcon && searchBar) {
        // Expand on hover (desktop only)
        if (window.innerWidth > 768) {
            searchBar.addEventListener('mouseenter', () => {
                if (!searchExpanded) {
                    toggleSearch();
                }
            });
            
            // Contract on mouse leave if empty
            searchBar.addEventListener('mouseleave', () => {
                if (searchExpanded && !searchInput.value.trim()) {
                    setTimeout(() => {
                        if (!searchInput.matches(':focus')) {
                            toggleSearch();
                        }
                    }, 200);
                }
            });
        }
        
        searchIcon.addEventListener('click', (e) => {
            // On mobile (≤768px), search icon always triggers search
            if (window.innerWidth <= 768) {
                if (searchInput.value.trim()) {
                    handleSearch();
                } else {
                    searchInput.focus(); // Focus on empty input
                }
            } else {
                // Desktop behavior: toggle first, then search
                if (!searchExpanded) {
                    toggleSearch();
                } else if (searchInput.value.trim()) {
                    handleSearch();
                }
            }
        });
    }
    
    if (searchInput) {
        searchInput.addEventListener('keyup', (event) => {
            if (event.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Close search when clicking outside
    document.addEventListener('click', (e) => {
        const searchBar = document.getElementById('search-bar');
        const searchInput = document.getElementById('search-input');
        const searchIcon = document.getElementById('search-icon');
        
        if (searchExpanded && !searchBar.contains(e.target)) {
            searchInput.classList.add('closed');
            searchBar.classList.add('closed');
            searchExpanded = false;
        }
    });
    
    // Play button functionality
    const playButton = document.querySelector('.play-button');
    if (playButton) {
        playButton.addEventListener('click', () => {
            const gameData = JSON.parse(localStorage.getItem('game_env'));
            if (gameData) {
                if (['snowy', 'thunderstorm'].includes(gameData.weather)) {
                    showPopup('bad-weather');
                } else {
                    window.location.href = './fishgame.html';
                }
            }
        });
    }
    
    // Initialize map
    const params = getQueryParams();
    if (params.spotName) {
        const coords = spot_geo[params.spotName];
        if (coords) {
            initializeMap([coords.lat, coords.lng]);
            setMarker([coords.lat, coords.lng], params.spotName, map, markers, redIcon);
            setTimeout(() => {
                showSidebar();
                updateSidebarLocationName(params.spotName);
                
                // Load spot data
                loadSpotData(params.spotName);
            }, 500);
        }
    } else {
        initializeMap([-37.8136, 144.9631]); // Default to Melbourne
        // Don't add any markers by default - user needs to search or come from fishdex
    }
    
    // Handle window resize to readjust map if sidebar is open on mobile
    window.addEventListener('resize', () => {
        const sidebar = document.getElementById('sidebar');
        if (sidebar && sidebar.classList.contains('open') && window.innerWidth <= 768 && markers.length > 0) {
            setTimeout(() => {
                adjustMapForMobileSidebar();
            }, 100);
        }
    });
});

const elementsToStopPropagation = ["search-input", "search-icon", "search-bar"];

elementsToStopPropagation.forEach((elementId) => {
    const element = document.getElementById(elementId);
    if (element) {
        L.DomEvent.disableClickPropagation(element);
        L.DomEvent.disableScrollPropagation(element);
        L.DomEvent.on(element, "mousedown touchstart", (e) => {
            if (e.target.id !== "search-input") {
                L.DomEvent.preventDefault(e);
            }
            L.DomEvent.stopPropagation(e);
        });
    }
});

let map;
let markers = [];
const redIcon = new L.Icon({
    iconUrl: './assets/images/icons/pin-with-shadow.png',
    iconSize: [55, 55],
});

function initializeMap(centerCoords) {
    map = L.map('map', { zoomControl: false }).setView(centerCoords, 7);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        minZoom: 7,
        maxZoom: 18,
        attribution: '©OpenStreetMap contributors',
    }).addTo(map);

    const bounds = L.latLngBounds(L.latLng(-45.0, 108), L.latLng(-9.0, 160.0));
    map.setMaxBounds(bounds);

    map.on('click', hideSidebar);
}

async function setMarker(coords, spotName, map, markers, redIcon) {
    const marker = L.marker(coords, { icon: redIcon }).addTo(map);
    markers.push(marker);

    marker.on("click", () => {
        showSidebar();
        updateSidebarLocationName(spotName);
        loadSpotData(spotName);
    });
}


function fitAllMarkers() {
    if (markers.length === 0) return;
    
    const markerPositions = markers.map(marker => marker.getLatLng());
    
    // Get the geographic bounds of all 5 points
    const latitudes = markerPositions.map(pos => pos.lat);
    const longitudes = markerPositions.map(pos => pos.lng);
    
    const minLat = Math.min(...latitudes);    // Southernmost point
    const maxLat = Math.max(...latitudes);    // Northernmost point  
    const minLng = Math.min(...longitudes);   // Westernmost point
    const maxLng = Math.max(...longitudes);   // Easternmost point
    
    // Calculate the spans
    const latSpan = maxLat - minLat;          // North-South span in degrees
    const lngSpan = maxLng - minLng;          // East-West span in degrees
    const maxSpan = Math.max(latSpan, lngSpan); // Use the larger span
    
    // Determine zoom level based on the maximum geographic span
    let targetZoom;
    if (maxSpan > 1.0) {          // Very large span (>1 degree ~111km)
        targetZoom = 9;
    } else if (maxSpan > 0.5) {   // Large span (0.5-1 degree ~55-111km)
        targetZoom = 10;
    } else if (maxSpan > 0.2) {   // Medium span (0.2-0.5 degree ~22-55km)
        targetZoom = 11;
    } else if (maxSpan > 0.1) {   // Small span (0.1-0.2 degree ~11-22km)
        targetZoom = 12;
    } else if (maxSpan > 0.05) {  // Very small span (0.05-0.1 degree ~5-11km)
        targetZoom = 13;
    } else {                      // Extremely small span (<0.05 degree ~5km)
        targetZoom = 14;
    }
    
    // Create bounds and fit map
    const bounds = new L.LatLngBounds(markerPositions);
    map.fitBounds(bounds, {
        padding: [30, 30], // Add padding around the bounds
        maxZoom: targetZoom,
        animate: true,
        duration: 1.0 // Smooth 1-second animation
    });
}

function clearMarkers() {
    markers.forEach((marker) => map.removeLayer(marker));
    markers = [];
}

function showSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.add('open');
    
    // Adjust map view on mobile when sidebar is shown
    if (window.innerWidth <= 768 && markers.length > 0) {
        setTimeout(() => {
            adjustMapForMobileSidebar();
        }, 500); // Wait for sidebar animation to complete
    }
}

function hideSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.remove('open');
    
    // Reset map view on mobile when sidebar is hidden
    if (window.innerWidth <= 768 && markers.length > 0) {
        setTimeout(() => {
            resetMapView();
        }, 500); // Wait for sidebar animation to complete
    }
}

function adjustMapForMobileSidebar() {
    if (!map || markers.length === 0) return;
    
    // Get the current marker position
    const marker = markers[0]; // Assuming we want to adjust for the first/main marker
    const markerLatLng = marker.getLatLng();
    
    // Calculate target position: 25% from top of the visible map area
    const mapContainer = map.getContainer();
    const mapHeight = mapContainer.clientHeight;
    const sidebarHeight = window.innerHeight * 0.7; // Sidebar takes up ~70vh
    const visibleMapHeight = mapHeight - sidebarHeight;
    const targetY = visibleMapHeight; // 25% from top of visible area
    
    // Get current marker pixel position
    const currentPixel = map.latLngToContainerPoint(markerLatLng);
    
    // Calculate how much to pan: move marker to target position
    const panY = currentPixel.y - targetY;
    
    map.panBy([0, panY], {
        animate: true,
        duration: 0.5
    });
}

function resetMapView() {
    if (!map || markers.length === 0) return;
    
    // Reset to original marker position (center of map)
    const marker = markers[0];
    const markerLatLng = marker.getLatLng();
    
    map.setView(markerLatLng, map.getZoom(), {
        animate: true,
        duration: 0.5
    });
}

function updateSidebarLocationName(name) {
    document.querySelector('#location h2').textContent = name;
    document.getElementById('location-name').textContent = name;
}

function updateSidebarWeatherData(data) {
    document.querySelector('#temperature div').textContent = data.temperature;
    document.querySelector('#weather-condition div').textContent = formatWeather(data.weather);
    document.querySelector('.temperature-image').src = './assets/images/icons/temperature.png';
    document.querySelector('.weather-image').src = getWeatherIconUrl(data.weather);
}

function togglePlayButton(weather) {
    const playButton = document.querySelector('.play-button');
    if (['snowy', 'thunderstorm'].includes(weather)) {
        playButton.classList.add('cannot-play');
    } else {
        playButton.classList.remove('cannot-play');
    }
}

function formatWeather(weather) {
    return weather.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
}

function getWeatherIconUrl(weatherCondition) {
    const icons = {
        sunny: './assets/images/weather/sunny.png',
        rainy: './assets/images/weather/rainy.png',
        cloudy: './assets/images/weather/cloudy.png',
        snowy: './assets/images/weather/snowy.png',
        thunderstorm: './assets/images/weather/thunderstorm.png',
    };
    return icons[weatherCondition.toLowerCase()] || '';
}

function getQueryParams() {
    return Object.fromEntries(new URLSearchParams(window.location.search));
}

function getNearSpotsAndSetMarkers(lat, lon) {
    const distances = Object.entries(spot_geo).map(([spotName, coords]) => ({
        spotName,
        distance: haversineDistance(lat, lon, coords.lat, coords.lng),
        coords,
    }));
    distances.sort((a, b) => a.distance - b.distance);
    const nearestSpots = distances.slice(0, 5);

    clearMarkers();
    nearestSpots.forEach(({ spotName, coords }) => setMarker([coords.lat, coords.lng], spotName, map, markers, redIcon));
    fitAllMarkers();
}

function haversineDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

async function victoriaCheck(locationData, callback) {
    const location = `${locationData.lat},${locationData.lon}`;
    try {
        const response = await fetch(`https://geocode.maps.co/reverse?lat=${locationData.lat}&lon=${locationData.lon}`);
        if (response.ok) {
            const data = await response.json();
            const isInVictoria = data.address?.country === "Australia" && data.address?.state === "Victoria";
            callback(isInVictoria);
        }
    } catch (error) {
        console.error("Error fetching data", error);
        callback(false);
    }
}


function showPopup(elementId) {
    const popup = document.getElementById(elementId);
    if (popup) {
        popup.style.visibility = 'visible';
        setTimeout(() => (popup.style.visibility = 'hidden'), 3500);
    }
}

// Enhanced search functionality
function handleSearch() {
    const inputValue = document.getElementById("search-input").value.trim();
    if (!inputValue) return;
    
    // Show loading state
    const searchIcon = document.getElementById('search-icon');
    const originalBg = searchIcon.style.backgroundImage;
    searchIcon.style.backgroundImage = 'none';
    searchIcon.textContent = '...';
    searchIcon.style.fontSize = '12px';
    searchIcon.style.color = '#666';
    
    const geocodingApiUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${inputValue}&countrycodes=AU&addressdetails=1`;
    
    fetch(geocodingApiUrl)
        .then(response => response.json())
        .then(data => {
            // Reset search icon
            searchIcon.style.backgroundImage = originalBg;
            searchIcon.textContent = '';
            
            if (data.length > 0) {
                const locationData = data[0];
                
                victoriaCheck(locationData, (isInVictoria) => {
                    if (!isInVictoria) {
                        showPopup('wrong-place');
                    } else {
                        const { lat, lon } = locationData;
                        // Don't set a fixed zoom - let fitAllMarkers() calculate the appropriate zoom
                        getNearSpotsAndSetMarkers(parseFloat(lat), parseFloat(lon));
                        
                        // Close search after successful search
                        const searchInput = document.getElementById('search-input');
                        const searchBar = document.getElementById('search-bar');
                        searchInput.classList.add('closed');
                        searchBar.classList.add('closed');
                        searchExpanded = false;
                    }
                });
            } else {
                alert('No results found. Please try a different location.');
            }
        })
        .catch(error => {
            console.error('Error fetching geolocation:', error);
            // Reset search icon
            searchIcon.style.backgroundImage = originalBg;
            searchIcon.textContent = '';
            alert('Error searching for location. Please try again.');
        });
}

// Search event listeners are handled in the main DOMContentLoaded above

function loadThumbnails(fishes) {
    const thumbnailContainer = document.getElementById('thumbnail-container');
    thumbnailContainer.innerHTML = '';

    if (fishes.length === 0) {
        const noFish = document.createElement('div');
        noFish.textContent = 'No fish data available for this location.';
        noFish.style.textAlign = 'center';
        noFish.style.color = '#666';
        noFish.style.fontStyle = 'italic';
        noFish.style.padding = '20px';
        thumbnailContainer.appendChild(noFish);
        return;
    }

    fishes.forEach((fishName, index) => {
        const fishImage = document.createElement('img');
        fishImage.src = `./assets/images/fishes/${fishName}.png`;
        fishImage.alt = formatFishName(fishName);
        fishImage.title = formatFishName(fishName);
        fishImage.className = 'sidebar-thumbnail';
        
        // Add loading animation
        fishImage.style.opacity = '0';
        fishImage.style.transform = 'translateY(10px)';
        fishImage.style.transition = 'all 0.3s ease';
        
        fishImage.onerror = () => {
            fishImage.src = './assets/images/icons/fishing-logo-light-mode.png';
        };
        
        fishImage.onload = () => {
            setTimeout(() => {
                fishImage.style.opacity = '1';
                fishImage.style.transform = 'translateY(0)';
            }, index * 50);
        };
        
        fishImage.addEventListener('click', () => navigateToFishdex(fishName));

        thumbnailContainer.appendChild(fishImage);
    });
}

function navigateToFishdex(fishName) {
    window.location.href = `./fishdex.html?fish=${encodeURIComponent(fishName)}`;
}

function formatFishName(fishName) {
    return fishName.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
}

// Load data for a specific spot
async function loadSpotData(spotName) {
    try {
        const { weather, temperature } = await getWeather(spotName);
        const fishes = spots_fishes[spotName] || [];
        
        updateSidebarWeatherData({ weather, temperature });
        loadThumbnails(fishes);
        togglePlayButton(weather);
        
        const gameData = {
            spot_name: spotName,
            weather: weather.toLowerCase(),
            fishes: fishes
        };
        localStorage.setItem("game_env", JSON.stringify(gameData));
        console.log("Game environment stored:", gameData);
    } catch (error) {
        console.error("Error fetching spot info:", error);
    }
}

// This initialization is now handled in the DOMContentLoaded event listener above