const giftScreen = document.getElementById('giftScreen');
const alertScreen = document.getElementById('alertScreen');
const blackScreen = document.getElementById('blackScreen');
const revealScreen = document.getElementById('revealScreen');
const countdownDisplay = document.getElementById('countdown');

let countdownInterval;
let soundInterval;
let audioContext;
let soundGain;
let soundOscillator;

function startRadarSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext = new AudioContextClass();
  soundGain = audioContext.createGain();
  soundGain.gain.value = 0.0001;
  soundGain.connect(audioContext.destination);

  soundOscillator = audioContext.createOscillator();
  soundOscillator.type = 'sine';
  soundOscillator.frequency.value = 880;
  soundOscillator.connect(soundGain);
  soundOscillator.start();

  let loud = false;
  soundInterval = window.setInterval(() => {
    loud = !loud;
    soundGain.gain.setTargetAtTime(
      loud ? 0.10 : 0.0001,
      audioContext.currentTime,
      0.025
    );
  }, 430);
}

function stopRadarSound() {
  window.clearInterval(soundInterval);
  if (audioContext) {
    if (soundOscillator) {
      try { soundOscillator.stop(); } catch (error) {}
    }
    audioContext.close();
    audioContext = null;
  }
}

function showScreen(screen) {
  [giftScreen, alertScreen, blackScreen, revealScreen].forEach(item => {
    item.classList.add('hidden');
  });
  screen.classList.remove('hidden');
}

async function startPrank() {
  showScreen(alertScreen);

  if (document.documentElement.requestFullscreen) {
    try {
      await document.documentElement.requestFullscreen();
    } catch (error) {
      // Fullscreen can be declined or unavailable in some browsers.
    }
  }

  startRadarSound();
  let seconds = 10;
  countdownDisplay.textContent = seconds;

  countdownInterval = window.setInterval(() => {
    seconds -= 1;
    countdownDisplay.textContent = seconds;

    if (seconds <= 0) {
      window.clearInterval(countdownInterval);
      stopRadarSound();
      showScreen(blackScreen);

      window.setTimeout(() => {
        showScreen(revealScreen);
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }, 2500);
    }
  }, 1000);
}

function playAgain() {
  window.clearInterval(countdownInterval);
  stopRadarSound();
  countdownDisplay.textContent = '10';
  showScreen(giftScreen);
}

document.getElementById('giftButton').addEventListener('click', startPrank);
document.getElementById('againButton').addEventListener('click', playAgain);
