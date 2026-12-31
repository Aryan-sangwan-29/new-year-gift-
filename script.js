const home = document.getElementById("home");
const alertScreen = document.getElementById("alertScreen");
const blackScreen = document.getElementById("blackScreen");
const revealScreen = document.getElementById("revealScreen");

const startBtn = document.getElementById("startBtn");
const againBtn = document.getElementById("againBtn");

const countdown = document.getElementById("countdown");
const progressBar = document.getElementById("progressBar");
const statusText = document.getElementById("statusText");

let alertTimer = null;
let blackTimer = null;
let audioContext = null;
let soundTimers = [];

function showScreen(screen) {
    home.classList.remove("active");
    alertScreen.classList.remove("active");
    blackScreen.classList.remove("active");
    revealScreen.classList.remove("active");

    screen.classList.add("active");
}

function stopSound() {
    soundTimers.forEach(timer => clearInterval(timer));
    soundTimers = [];

    if (audioContext) {
        audioContext.close().catch(() => {});
        audioContext = null;
    }
}

function playRadarSound() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    audioContext = new AudioContext();

    const master = audioContext.createGain();
    master.gain.value = 0.65;
    master.connect(audioContext.destination);

    const startTime = audioContext.currentTime;

    const rumble = audioContext.createOscillator();
    const rumbleGain = audioContext.createGain();

    rumble.type = "sawtooth";
    rumble.frequency.value = 48;
    rumbleGain.gain.value = 0.035;

    rumble.connect(rumbleGain);
    rumbleGain.connect(master);
    rumble.start();

    function radarPing() {
        if (!audioContext) return;

        const now = audioContext.currentTime;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(1000, now);
        oscillator.frequency.exponentialRampToValueAtTime(380, now + 0.35);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.3, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now);
        oscillator.stop(now + 0.42);
    }

    radarPing();

    const radarInterval = setInterval(radarPing, 1200);
    soundTimers.push(radarInterval);

    function playHooter() {
        if (!audioContext) return;

        const now = audioContext.currentTime;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sawtooth";
        oscillator.frequency.setValueAtTime(420, now);
        oscillator.frequency.linearRampToValueAtTime(850, now + 0.7);
        oscillator.frequency.linearRampToValueAtTime(420, now + 1.4);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.15);
        gain.gain.setValueAtTime(0.22, now + 1.1);
        gain.gain.linearRampToValueAtTime(0.0001, now + 1.5);

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now);
        oscillator.stop(now + 1.55);
    }

    const hooterTimer = setTimeout(() => {
        if (!audioContext) return;

        playHooter();

        const repeatHooter = setInterval(playHooter, 1600);
        soundTimers.push(repeatHooter);
    }, 15000);

    soundTimers.push(hooterTimer);

    return startTime;
}

function startPrank() {
    showScreen(alertScreen);

    let seconds = 20;

    countdown.textContent = seconds;
    progressBar.style.width = "0%";
    statusText.textContent = "Scanning device...";

    playRadarSound();

    clearInterval(alertTimer);
    clearTimeout(blackTimer);

    alertTimer = setInterval(() => {
        seconds--;

        countdown.textContent = seconds;
        progressBar.style.width = ((20 - seconds) / 20) * 100 + "%";

        if (seconds === 15) {
            statusText.textContent = "Checking device security...";
        }

        if (seconds === 10) {
            statusText.textContent = "Checking simulated account details...";
        }

        if (seconds === 5) {
            statusText.textContent = "Final security check...";
        }

        if (seconds <= 0) {
            clearInterval(alertTimer);
            startBlackScreen();
        }
    }, 1000);
}

function startBlackScreen() {
    stopSound();

    showScreen(blackScreen);

    blackScreen.style.background = "#000";
    blackScreen.style.cursor = "default";

    blackTimer = setTimeout(() => {
        showScreen(revealScreen);
    }, 20000);
}

startBtn.addEventListener("click", startPrank);

againBtn.addEventListener("click", () => {
    clearInterval(alertTimer);
    clearTimeout(blackTimer);
    stopSound();

    showScreen(home);
});

window.addEventListener("pagehide", () => {
    stopSound();
});