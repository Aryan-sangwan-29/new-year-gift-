const home = document.getElementById("home");
const alertScreen = document.getElementById("alertScreen");
const blackScreen = document.getElementById("blackScreen");
const revealScreen = document.getElementById("revealScreen");

const startBtn = document.getElementById("startBtn");
const againBtn = document.getElementById("againBtn");
const countdown = document.getElementById("countdown");

const sirenAudio = new Audio("siren.mp3");

sirenAudio.loop = true;
sirenAudio.volume = 1;

let alertTimer = null;
let blackTimer = null;

function showScreen(screen) {
    [home, alertScreen, blackScreen, revealScreen].forEach(item => {
        item.classList.remove("active");
    });

    screen.classList.add("active");
}

function enterFullscreen() {
    const element = document.documentElement;

    if (element.requestFullscreen) {
        element.requestFullscreen().catch(() => {});
    } else if (element.webkitRequestFullscreen) {
        element.webkitRequestFullscreen();
    }
}

function stopSound() {
    sirenAudio.pause();
    sirenAudio.currentTime = 0;
}

function startPrank() {
    clearInterval(alertTimer);
    clearTimeout(blackTimer);

    enterFullscreen();

    showScreen(alertScreen);

    let seconds = 10;
    countdown.textContent = seconds;

    stopSound();

    sirenAudio.play().catch(() => {
        console.log("Audio playback was blocked by the browser.");
    });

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

window.addEventListener("pagehide", () => {
    clearInterval(alertTimer);
    clearTimeout(blackTimer);
    stopSound();
});