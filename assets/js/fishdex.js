import fish_descriptions from "./fish_descriptions.js";
import fish_spots from "./fish_spots.js";

function loadThumbnails() {
    const thumbnailContainer = document.getElementById("thumbnail-container");
    
    Object.keys(fish_spots).forEach((fishName, index) => {
        const thumbnail = document.createElement("div");
        thumbnail.classList.add("fishdex-thumbnail");
        thumbnail.style.backgroundImage = `url(./assets/images/fishes/${fishName}.png)`;
        thumbnail.dataset.index = index;
        thumbnail.dataset.fishName = formatFishName(fishName);
        
        // Add smooth transitions
        thumbnail.style.transition = 'all 0.3s ease';
        
        thumbnail.addEventListener("click", () => {
            // Remove previous selection
            document.querySelectorAll('.fishdex-thumbnail.selected').forEach(t => t.classList.remove('selected'));
            
            // Add selection to current thumbnail
            thumbnail.classList.add('selected');
            
            updateGallery(fishName);
        });
        
        // Add hover effects
        thumbnail.addEventListener("mouseenter", () => {
            if (window.innerWidth > 768) {
                thumbnail.style.transform = 'scale(1.05)';
            }
        });
        
        thumbnail.addEventListener("mouseleave", () => {
            if (window.innerWidth > 768) {
                thumbnail.style.transform = 'scale(1)';
            }
        });

        thumbnailContainer.appendChild(thumbnail);
    });
}

function updateGallery(fishName) {
    // Add loading state
    const galleryContainer = document.querySelector(".gallery-container");
    const mainImg = document.getElementById("mainImg");
    
    // Fade out current content
    galleryContainer.style.opacity = '0.5';
    
    // Update image with error handling
    const imgPath = `./assets/images/fishes/${fishName}.png`;
    mainImg.onload = () => {
        galleryContainer.style.opacity = '1';
    };
    mainImg.onerror = () => {
        console.warn(`Image not found: ${imgPath}`);
        mainImg.src = './assets/images/icons/fishing-logo-light-mode.png'; // Fallback image
        galleryContainer.style.opacity = '1';
    };
    mainImg.src = imgPath;
    
    const formattedName = formatFishName(fishName);
    document.querySelector(".description-title").textContent = formattedName;

    const description = fish_descriptions[fishName] || "No description available for this fish.";
    document.getElementById("fish-description").textContent = description;

    // Update spots list with enhanced styling
    const spotsList = document.querySelector(".spots-list");
    spotsList.innerHTML = "";

    const spots = fish_spots[fishName] || [];
    if (spots.length === 0) {
        const noSpots = document.createElement("div");
        noSpots.classList.add("spot", "no-spots");
        noSpots.textContent = "No fishing spots available for this fish.";
        noSpots.style.fontStyle = "italic";
        noSpots.style.opacity = "0.7";
        spotsList.appendChild(noSpots);
    } else {
        spots.forEach((locationName, index) => {
            const spotDiv = document.createElement("div");
            spotDiv.classList.add("spot");
            spotDiv.textContent = locationName;
            
            // Add staggered animation
            setTimeout(() => {
                spotDiv.style.opacity = '1';
                spotDiv.style.transform = 'translateY(0)';
            }, index * 50);
            
            spotDiv.style.opacity = '0';
            spotDiv.style.transform = 'translateY(20px)';
            spotDiv.style.transition = 'all 0.3s ease';
            
            spotsList.appendChild(spotDiv);
        });
    }

    // Update catch count
    const userFishData = JSON.parse(localStorage.getItem("caught_fishes")) || {};
    const fishAmount = document.getElementById("count-the-fish");
    const amount = userFishData[fishName];
    
    if (amount !== undefined && amount > 0) {
        fishAmount.textContent = `You have caught ${amount} ${formattedName}${amount > 1 ? 's' : ''}.`;
        fishAmount.style.color = '#2e8b57'; // Green for caught fish
    } else {
        fishAmount.textContent = "You haven't caught this fish yet!";
        fishAmount.style.color = '#666'; // Gray for uncaught fish
    }

    // Show gallery with smooth transition
    galleryContainer.classList.remove("hidden");
    
    // Update URL without page reload
    const newUrl = new URL(window.location);
    newUrl.searchParams.set('fish', fishName);
    window.history.pushState({fish: fishName}, '', newUrl);
}

function getURLParameter(name) {
    const result = new URLSearchParams(window.location.search).get(name);
    return result ? decodeURIComponent(result) : null;
}

// Initialize selected fish from URL parameter
const selectedFish = getURLParameter("fish");
if (selectedFish && Object.keys(fish_spots).includes(selectedFish)) {
    // Wait for DOM to be ready
    document.addEventListener("DOMContentLoaded", () => {
        setTimeout(() => {
            const thumbnail = document.querySelector(`[data-index]`);
            const thumbnails = Array.from(document.querySelectorAll('.fishdex-thumbnail'));
            const targetThumbnail = thumbnails.find(t => {
                const fishName = Object.keys(fish_spots)[t.dataset.index];
                return fishName === selectedFish;
            });
            
            if (targetThumbnail) {
                targetThumbnail.click();
                targetThumbnail.scrollIntoView({behavior: 'smooth', block: 'center'});
            }
        }, 100);
    });
}

function formatFishName(fishName) {
    return fishName.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
}

document.getElementById("return-button").addEventListener("click", () => {
    window.history.back();
});

document.querySelector(".all-spots-btn").addEventListener("click", () => {
    const popup = document.getElementById("fishing-spots-popup");
    popup.style.display = "flex";
    popup.classList.add("show");
    
    // Prevent body scroll when popup is open
    document.body.style.overflow = 'hidden';
});

function closePopup() {
    const popup = document.getElementById("fishing-spots-popup");
    popup.classList.add("fade-out");
    popup.classList.remove("show");
    
    setTimeout(() => {
        popup.style.display = "none";
        popup.classList.remove("fade-out");
    }, 300);
    
    // Restore body scroll
    document.body.style.overflow = 'auto';
}

document.getElementById("fishing-spots-popup").addEventListener("click", closePopup);

document.getElementById("close-popup").addEventListener("click", closePopup);

// Close popup with Escape key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closePopup();
    }
});

document.querySelector(".popup-content").addEventListener("click", e => {
    e.stopPropagation();
});

document.querySelector(".spots-list").addEventListener("click", e => {
    if (e.target.classList.contains("spot")) {
        const spotName = e.target.textContent;
        window.location.href = `./index.html?spotName=${encodeURIComponent(spotName)}`;
    }
});

// Handle browser back/forward navigation
window.addEventListener('popstate', (event) => {
    if (event.state && event.state.fish) {
        updateGallery(event.state.fish);
    }
});

// Initialize on DOM content loaded
document.addEventListener("DOMContentLoaded", () => {
    loadThumbnails();
    
    // Add keyboard navigation
    document.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            const thumbnails = Array.from(document.querySelectorAll('.fishdex-thumbnail'));
            const selectedIndex = thumbnails.findIndex(t => t.classList.contains('selected'));
            
            if (selectedIndex !== -1) {
                e.preventDefault();
                let newIndex;
                
                if (e.key === "ArrowRight") {
                    newIndex = (selectedIndex + 1) % thumbnails.length;
                } else {
                    newIndex = selectedIndex === 0 ? thumbnails.length - 1 : selectedIndex - 1;
                }
                
                thumbnails[newIndex].click();
            }
        }
    });
});

// Add smooth scrolling for mobile thumbnail navigation
if (window.innerWidth <= 768) {
    const thumbnailContainer = document.getElementById("thumbnail-container");
    let isScrolling = false;
    
    thumbnailContainer.addEventListener('scroll', () => {
        if (!isScrolling) {
            // Add scroll indicator or smooth scrolling behavior here if needed
        }
    });
}
