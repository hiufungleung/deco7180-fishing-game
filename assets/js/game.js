const videoSource = document.getElementById('videoSource');
const fishModal = document.getElementById('fishModal');
const confirmButton = document.getElementById('confirmButton');
const textContainer = document.getElementById('textContainer');
const okButton = document.getElementById('ok-button');
const castButton = document.getElementById('cast-button');
const reelButton = document.getElementById('reel-button');
const message = document.getElementById('message');
const fishStatus = document.getElementById('fishStatus');
const image = document.getElementById('initial-image');
const videos = document.querySelectorAll('video');
const sunnyStart = document.getElementById('sunny-cast-start');
const sunnyVideo = document.getElementById('sunny-cast-loop');
const sunnyReelVideo = document.getElementById('sunny-reel');
const rainyStart = document.getElementById('rainy-cast-start');
const rainyVideo = document.getElementById('rainy-cast-loop');
const rainyReelVideo = document.getElementById('rainy-reel');

let fishList = [];
let weatherInfo = 'sunny';
let spotName = 'default';
let lastClickTime = 0;
let biteTime = 0;
let isFishing = false;
let totalFish = 0;
let timeout;

videos.forEach(video => video.controls = false);

const gameEnv = JSON.parse(localStorage.getItem("game_env"));
if (gameEnv) {
  fishList = gameEnv.fishes;
  weatherInfo = gameEnv.weather;
  spotName = gameEnv.spot_name;
  console.log(gameEnv);
}

function hideAllVideos() {
  videos.forEach(video => {
    video.style.display = 'none';
    video.classList.remove('active');
    video.pause();
  });
}

function playVideo(videoId) {
  hideAllVideos();
  const video = document.getElementById(videoId);
  if (video) {
    video.currentTime = 0;
    video.style.display = 'block';
    video.classList.add('active');
    
    // Ensure video plays
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log('Video play failed:', error);
      });
    }
  }
}

function hideImage() {
  if (image) {
    image.style.display = 'none';
  }
}

function showImage() {
  if (image) {
    hideAllVideos();
    image.style.display = 'block';
  }
}

function playCastAnimation() {
  hideImage();
  if (weatherInfo === "sunny") {
    playVideo('sunny-cast-start');
    sunnyStart.addEventListener('ended', () => {
      sunnyVideo.loop = true;
      playVideo('sunny-cast-loop');
    });
  } else {
    playVideo('rainy-cast-start');
    rainyStart.addEventListener('ended', () => {
      rainyVideo.loop = true;
      playVideo('rainy-cast-loop');
    });
  }
}

function playCatchAnimation() {
  playVideo(weatherInfo === "sunny" ? 'sunny-reel' : 'rainy-reel');
}

function getRandomFish() {
  return fishList[Math.floor(Math.random() * fishList.length)];
}

function randomTime() {
  return Math.floor(Math.random() * 10) + 6;
}

castButton.addEventListener('click', () => {
  document.getElementById('guide-container').style.display = 'none';
  casting();
});

reelButton.addEventListener('click', () => {
  document.getElementById('guide-container').style.display = 'none';
  reel();
});

document.addEventListener('keydown', event => {
  const guideContainer = document.getElementById('guide-container');
  if (guideContainer.style.display !== 'none') {
    guideContainer.style.display = 'none';
  } else {
    if (event.key === ' ') casting();
    if (event.key === 'Enter') reel();
  }
});

document.getElementById("return-button").addEventListener("click", () => {
  window.history.back();
});

function casting() {
  if (isFishing) return;
  playCastAnimation();
  isFishing = true;
  clearTimeout(timeout);

  message.textContent = 'Waiting for a fish to bite...';
  pop(message);
  lastClickTime = Date.now();

  timeout = setTimeout(() => {
    if (isFishing) {
      message.textContent = 'Fish is biting!';
      pop(message);
      biteTime = Date.now();
    }
  }, randomTime() * 1000);
}

function reel() {
  if (!isFishing) return;
  const currentTime = Date.now();
  const timePassed = currentTime - lastClickTime;
  const biteTimePassed = currentTime - biteTime;
  let textContent;
  let caughtFish = null;

  if (timePassed < 6000) {
    textContent = 'No fish caught, You reeled in too early.';
  } else if (biteTimePassed > 3000) {
    textContent = 'Too late, the fish has already escaped.';
  } else {
    caughtFish = getRandomFish();
    textContent = `You've caught a ${formatFishName(caughtFish)}!`;
    catchFish(caughtFish);
  }

  playCatchAnimation();
  
  if (caughtFish) {
    timeout = setTimeout(() => showFishCaughtModal(caughtFish), 2000);
  } else {
    timeout = setTimeout(() => fishingStatusMsg(textContent), 2000);
  }
  
  isFishing = false;
}

function fishingStatusMsg(content) {
  message.textContent = content;
  pop(message);
  showImage();
}

function pop(info) {
  info.style.visibility = "visible";
  info.classList.add("show");
  setTimeout(() => {
    info.classList.remove("show");
    setTimeout(() => info.style.visibility = 'hidden', 300);
  }, 2000);
}

okButton.addEventListener('click', () => {
  document.getElementById('guide-container').style.visibility = 'hidden';
});

// Initialize fish count display
document.addEventListener('DOMContentLoaded', () => {
  updateTotalFishCount();
});

// Fish caught modal event listeners
document.getElementById('continue-fishing').addEventListener('click', closeFishCaughtModal);

// Close modal when clicking outside
document.getElementById('fish-caught-modal').addEventListener('click', (e) => {
  if (e.target.id === 'fish-caught-modal') {
    closeFishCaughtModal();
  }
});

// Close modal with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const modal = document.getElementById('fish-caught-modal');
    if (modal.classList.contains('show')) {
      closeFishCaughtModal();
    }
  }
});

function catchFish(fishName) {
  const userFishData = JSON.parse(localStorage.getItem("caught_fishes")) || {};
  userFishData[fishName] = (userFishData[fishName] || 0) + 1;
  localStorage.setItem("caught_fishes", JSON.stringify(userFishData));
  totalFish += 1;
  updateTotalFishCount();
}

function showFishCaughtModal(fishName) {
  const modal = document.getElementById('fish-caught-modal');
  const fishImage = document.getElementById('caught-fish-image');
  const fishNameEl = document.getElementById('caught-fish-name');
  const fishMessage = document.getElementById('caught-fish-message');
  
  const formattedName = formatFishName(fishName);
  fishImage.src = `./assets/images/fishes/${fishName}.png`;
  fishImage.onerror = () => {
    fishImage.src = './assets/images/icons/fishing-logo-light-mode.png';
  };
  
  fishNameEl.textContent = `You caught a ${formattedName}!`;
  fishMessage.textContent = 'Great catch! Keep fishing to catch more.';
  
  modal.style.display = 'flex';
  setTimeout(() => {
    modal.classList.add('show');
  }, 50);
  
  // Prevent body scroll when modal is open
  document.body.style.overflow = 'hidden';
}

function closeFishCaughtModal() {
  const modal = document.getElementById('fish-caught-modal');
  modal.classList.remove('show');
  
  setTimeout(() => {
    modal.style.display = 'none';
    showImage();
  }, 300);
  
  // Restore body scroll
  document.body.style.overflow = 'auto';
}

function formatFishName(fishName) {
  return fishName.replace(/-/g, " ").replace(/\b\w/g, char => char.toUpperCase());
}

function updateTotalFishCount() {
  const userFishData = JSON.parse(localStorage.getItem("caught_fishes")) || {};
  const fishEntries = Object.entries(userFishData);
  const totalCount = Object.values(userFishData).reduce((sum, count) => sum + count, 0);
  
  const countHeader = document.querySelector('.count-header');
  const fishList = document.getElementById('fish-list');
  
  countHeader.textContent = `${totalCount} Fish Caught!`;
  fishList.innerHTML = '';
  
  if (fishEntries.length === 0) {
    const noFish = document.createElement('div');
    noFish.textContent = 'No fish caught yet!';
    noFish.style.textAlign = 'center';
    noFish.style.color = '#666';
    noFish.style.fontStyle = 'italic';
    fishList.appendChild(noFish);
    return;
  }
  
  fishEntries
    .sort(([,a], [,b]) => b - a) // Sort by count descending
    .forEach(([fishName, count]) => {
      const fishItem = document.createElement('div');
      fishItem.className = 'fish-item';
      
      const fishImg = document.createElement('img');
      fishImg.src = `./assets/images/fishes/${fishName}.png`;
      fishImg.onerror = () => {
        fishImg.src = './assets/images/icons/fishing-logo-light-mode.png';
      };
      
      const fishInfo = document.createElement('div');
      fishInfo.className = 'fish-item-info';
      
      const fishNameDiv = document.createElement('div');
      fishNameDiv.className = 'fish-name';
      fishNameDiv.textContent = formatFishName(fishName);
      
      const fishCountDiv = document.createElement('div');
      fishCountDiv.className = 'fish-count';
      fishCountDiv.textContent = `Caught: ${count}`;
      
      fishInfo.appendChild(fishNameDiv);
      fishInfo.appendChild(fishCountDiv);
      
      fishItem.appendChild(fishImg);
      fishItem.appendChild(fishInfo);
      
      fishList.appendChild(fishItem);
    });
}
