const home = document.getElementById("home");
const alertScreen = document.getElementById("alertScreen");
const blackScreen = document.getElementById("blackScreen");
const revealScreen = document.getElementById("revealScreen");

const startBtn = document.getElementById("startBtn");
const againBtn = document.getElementById("againBtn");

const countdown = document.getElementById("countdown");

let alertTimer = null;
let blackTimer = null;
let audioContext = null;
let sirenInterval = null;

function showScreen(screen) {
    [home, alertScreen, blackScreen, revealScreen].forEach(item => {
        item.classList.remove("active");
    });

    screen.classList.add("active");
}

function enterFullscreen() {
    const element = document.documentElement;

    if (element.requestFullscreen) {
        element.requestFullscreen().catch(error => {
            console.log("Fullscreen unavailable:", error);
        });
    } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
    }
}

function stopSound() {
    if (sirenInterval) {
        clearInterval(sirenInterval);
        sirenInterval = null;
    }

    if (audioContext) {
        audioContext.close().catch(() => {});
        audioContext = null;
    }
}

function playSiren() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    audioContext = new AudioContext();

    const master = audioContext.createGain();

    master.gain.value = 0.55;
    master.connect(audioContext.destination);

    function sirenPulse() {
        if (!audioContext || audioContext.state === "closed") return;

        const now = audioContext.currentTime;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sawtooth";

        oscillator.frequency.setValueAtTime(520, now);
        oscillator.frequency.linearRampToValueAtTime(950, now + 0.8);
        oscillator.frequency.linearRampToValueAtTime(520, now + 1.6);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
        gain.gain.setValueAtTime(0.25, now + 1.2);
        gain.gain.linearRampToValueAtTime(0.0001, now + 1.6);

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now);
        oscillator.stop(now + 1.65);
    }

    sirenPulse();

    sirenInterval = setInterval(sirenPulse, 1700);
}

function startPrank() {
    enterFullscreen();

    showScreen(alertScreen);

    let seconds = 10;

    countdown.textContent = seconds;

    stopSound();
    playSiren();

    clearInterval(alertTimer);
    clearTimeout(blackTimer);

    alertTimer = setInterval(() => {
        seconds--;

        countdown.textContent = seconds;

        if (seconds <= 0) {
            clearInterval(alertTimer);
            alertTimer = null;

            startBlackScreen();
        }
    }, 1000);
}

function startBlackScreen() {
    stopSound();

    showScreen(blackScreen);

    blackScreen.style.background = "#000";

    blackTimer = setTimeout(() => {
        showScreen(revealScreen);
        blackTimer = null;
    }, 20000);
}

startBtn.addEventListener("click", startPrank);

againBtn.addEventListener("click", () => {
    clearInterval(alertTimer);
    clearTimeout(blackTimer);

    alertTimer = null;
    blackTimer = null;

    stopSound();

    showScreen(home);
});

window.addEventListener("pagehide", stopSound);