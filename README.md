# 🎣 Legendary Angler

> An interactive fishing experience that brings Victoria's coastal waters to your screen

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit_Site-blue?style=for-the-badge)](https://hiufungleung.github.io/legendary-angler/)
[![Built with](https://img.shields.io/badge/Built_with-HTML_CSS_JS-orange?style=for-the-badge)](#tech-stack)
[![Responsive](https://img.shields.io/badge/📱_Responsive-Mobile_Friendly-green?style=for-the-badge)](#features)

## 🌊 About

**Legendary Angler** is an immersive web-based fishing game developed as a course project for **DECO7180 - Design Computing Studio I - Interactive Technology**. Explore Victoria's pristine fishing spots, catch diverse marine species, and build your ultimate fish collection.

### 🎮 [**Play Now →**](https://hiufungleung.github.io/legendary-angler/)

## ✨ Features

### 🗺️ **Interactive Map Experience**
- **Smart Location Search**: Find fishing spots across Victoria with intelligent location validation
- **Dynamic Zoom**: Automatically adjusts to show 5 nearest fishing spots with optimal viewing
- **Mobile-Optimized**: Responsive design with touch-friendly controls and adaptive sidebar

### 🎣 **Realistic Fishing Gameplay**
- **Weather Integration**: Real-time weather affects fishing conditions (no fishing in storms!)
- **Timing-Based Mechanics**: Master the art of casting and reeling with precise timing
- **Species Variety**: Discover and catch authentic Victorian marine life

### 📚 **Comprehensive Fishdex**
- **Species Encyclopedia**: Detailed information on each fish species
- **Catch Tracking**: Monitor your fishing achievements and collection progress
- **Location Mapping**: Find exactly where each species can be caught

### 📱 **Cross-Platform Design**
- **Desktop Experience**: Hover-to-expand search, detailed tooltips, and spacious layouts
- **Mobile Optimized**: Always-visible search bar, touch-friendly controls, and compact UI
- **Responsive Typography**: Beautiful Montserrat font family across all devices

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Mapping**: Leaflet.js with OpenStreetMap tiles
- **Styling**: Custom CSS with CSS Grid and Flexbox
- **APIs**: Open-Meteo Weather API, Australian Government Data
- **Responsive**: Mobile-first design principles

## 🏗️ Project Structure

```
legendary-angler/
├── 📄 index.html          # Main map interface
├── 📄 fishdex.html        # Species encyclopedia  
├── 📄 fishgame.html       # Interactive fishing game
├── 📁 assets/
│   ├── 🎨 css/            # Stylesheets
│   ├── ⚡ js/             # JavaScript modules
│   ├── 🖼️ images/         # Game assets & species photos
│   └── 🎬 gamevideo/      # Fishing animations
└── 📚 README.md
```

## 🔧 APIs & Data Sources

### 🌤️ Weather Integration
- **[Open-Meteo API](https://open-meteo.com/)** - Real-time weather data for accurate fishing conditions

### 🐟 Species & Location Data  
- **[Australian Government Data](https://data.gov.au/data/api/3/action/datastore_search_sql?sql=SELECT%20*%20from%20%22d950b44e-1f02-46f0-9e59-ca14dd052770%22)** - Official Victorian fishing spot and species information

## 🎨 Design Credits

### 🌦️ Weather Icons
- **Rain**: [tulpahn - Flaticon](https://www.flaticon.com/free-icons/rain)
- **Sun**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/sun)  
- **Clouds**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/partly-cloudy)
- **Snow**: [Icongeek26 - Flaticon](https://www.flaticon.com/free-icons/snowy)
- **Thunderstorm**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/thunderstorm)
- **Temperature**: [Vitaly Gorbachev - Flaticon](https://www.flaticon.com/free-icons/temperature)

### 🎮 Game Interface Icons
- **Fishing Logo**: [Victoruler - Flaticon](https://www.flaticon.com/free-icons/fishing)
- **Cast Button**: [AmethystDesign - Flaticon](https://www.flaticon.com/free-icons/fishing-rod)
- **Reel Button**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/fishing)
- **Play Button**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/start-button)
- **No Fishing**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/no-fishing)

### 🏠 Navigation Icons
- **Home**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/home-button)
- **Back**: [Yogi Aprelliyanto - Flaticon](https://www.flaticon.com/free-icons/camera-back)
- **Find Fish**: [Freepik - Flaticon](https://www.flaticon.com/free-icons/map)

### ⌨️ Control Icons
- **Space Key**: [Bharat Icons - Flaticon](https://www.flaticon.com/free-icons/ui)
- **Enter Key**: [Rahul Kaklotar - Flaticon](https://www.flaticon.com/free-icons/enter)

### 🖼️ Background Images
- **Sidebar Background**: [rawpixel.com - Freepik](https://www.freepik.com/free-vector/blue-pink-halftone-background_14547742.htm)
- **Fishdex Background**: [Hello-Pixel - Freepik](https://www.freepik.com/free-vector/abstract-watercolor-pastel-background_20603977.htm)
- **Alternative Backgrounds**: [Vectonauta](https://www.freepik.com/free-vector/blue-watercolor-texture_14688978.htm) & [Freepik](https://www.freepik.com/free-vector/watercolor-blue-background_23985360.htm)
- **Popup Background**: [Creative_hat - Freepik](https://www.freepik.com/free-vector/soft-colorful-watercolor-texture-decorative-background_29463531.htm)

## 🚀 Getting Started

1. **Visit the Live Demo**: [https://hiufungleung.github.io/legendary-angler/](https://hiufungleung.github.io/legendary-angler/)

2. **Or Run Locally**:
   ```bash
   git clone https://github.com/hiufungleung/legendary-angler.git
   cd legendary-angler
   # Open index.html in your browser or serve with a local server
   ```

## 📖 How to Play

1. **🔍 Search**: Enter a Victorian location to find nearby fishing spots
2. **📍 Explore**: Click on red markers to discover fishing locations  
3. **🌤️ Check Weather**: Ensure conditions are suitable for fishing
4. **🎣 Start Fishing**: Click the play button to begin your fishing adventure
5. **⏰ Master Timing**: Cast when ready, reel when fish bite!
6. **📚 Build Collection**: Track your catches in the comprehensive Fishdex

## 🏆 Educational Value

This project demonstrates:
- **Interactive Web Development**: Modern JavaScript, responsive CSS, and HTML5
- **API Integration**: Real-time data incorporation and processing
- **UX/UI Design**: Mobile-first responsive design principles
- **Geographic Data Visualization**: Interactive mapping and location services
- **Game Mechanics**: Timing-based gameplay and progression systems

---

<div align="center">

**🎣 [Start Your Fishing Adventure](https://hiufungleung.github.io/legendary-angler/) 🎣**

*Developed with ❤️ for DECO7180 - Interactive Technology*

</div>