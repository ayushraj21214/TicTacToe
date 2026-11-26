
let board = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";

let xScore = Number(localStorage.getItem("xScore")) || 0;
let oScore = Number(localStorage.getItem("oScore")) || 0;
let drawScore = Number(localStorage.getItem("drawScore")) || 0;

let gameOver = false;

// Screen elements
const menuScreen = document.getElementById("menu-screen");
const gameScreen = document.getElementById("game-screen");
const gameResult = document.getElementById("game-result");

const cells = document.querySelectorAll(".cell");
const turnIndicator = document.getElementById("turn-indicator");
const resultMessage = document.getElementById("result-message");

// Buttons
const playButton = document.getElementById("play-button");
const resetScoreButton = document.getElementById("reset-score-button");
const playAgainButton = document.getElementById("play-again-button");
const mainMenuButton = document.getElementById("main-menu-button");

// Scoreboard elements
const xScoreDisplay = document.getElementById("x-score");
const oScoreDisplay = document.getElementById("o-score");
const drawScoreDisplay = document.getElementById("draw-score");

const menuXScore = document.getElementById("menu-x-score");
const menuOScore = document.getElementById("menu-o-score");
const menuDrawScore = document.getElementById("menu-draw-score");

// Sound effects using the browser's Web Audio API
let audioContext;

function playSound(type) {
    try {
        audioContext ??= new (window.AudioContext || window.webkitAudioContext)();

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        const sounds = {
            move: { frequency: 480, duration: 0.09, volume: 0.12 },
            win: { frequency: 720, duration: 0.35, volume: 0.15 },
            draw: { frequency: 300, duration: 0.25, volume: 0.12 }
        };

        const sound = sounds[type];
        if (!sound) return;

        oscillator.frequency.setValueAtTime(
            sound.frequency,
            audioContext.currentTime
        );

        if (type === "win") {
            oscillator.frequency.exponentialRampToValueAtTime(
                1050,
                audioContext.currentTime + sound.duration
            );
        }

        gain.gain.setValueAtTime(sound.volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + sound.duration
        );

        oscillator.start();
        oscillator.stop(audioContext.currentTime + sound.duration);
    } catch (error) {
        console.warn("Sound could not be played:", error);
    }
}

// Update and save scores
function updateScoreboard() {
    localStorage.setItem("xScore", xScore);
    localStorage.setItem("oScore", oScore);
    localStorage.setItem("drawScore", drawScore);

    menuXScore.textContent = xScore;
    menuOScore.textContent = oScore;
    menuDrawScore.textContent = drawScore;

    xScoreDisplay.textContent = xScore;
    oScoreDisplay.textContent = oScore;
    drawScoreDisplay.textContent = drawScore;
}

// Start a new match
function startGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    gameOver = false;

    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("x", "o", "winning", "mark-pop");
        cell.disabled = false;
    });

    turnIndicator.textContent = "PLAYER X'S TURN";
    turnIndicator.classList.remove("player-o");

    gameResult.classList.add("hidden");
    menuScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");
}

// Handle player move
function handleCellClick(event) {
    const cell = event.currentTarget;
    const index = Number(cell.dataset.index);

    if (board[index] !== "" || gameOver) {
        return;
    }

    board[index] = currentPlayer;

    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase(), "mark-pop");
    cell.disabled = true;

    playSound("move");

    const winningCombination = checkWinner();

    if (winningCombination) {
        winningCombination.forEach(index => {
            cells[index].classList.add("winning");
        });

        endGame("PLAYER " + currentPlayer + " WINS!");
        return;
    }

    if (!board.includes("")) {
        drawScore++;
        playSound("draw");
        endGame("IT'S A DRAW!");
        return;
    }

    currentPlayer = currentPlayer === "X" ? "O" : "X";

    turnIndicator.textContent = "PLAYER " + currentPlayer + "'S TURN";
    turnIndicator.classList.toggle("player-o", currentPlayer === "O");
}

// Check winning combinations
function checkWinner() {
    const winningCombinations = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
    ];

    return winningCombinations.find(combination => {
        const [a, b, c] = combination;

        return (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[a] === board[c]
        );
    }) || null;
}

// Finish match
function endGame(message) {
    gameOver = true;

    if (message.includes("X WINS")) {
        xScore++;
        playSound("win");
        resultMessage.style.color = "#41d2ff";
    } else if (message.includes("O WINS")) {
        oScore++;
        playSound("win");
        resultMessage.style.color = "#ffaa4b";
    } else {
        resultMessage.style.color = "#d8d8e8";
    }

    resultMessage.textContent = message;
    turnIndicator.textContent = "MATCH FINISHED";

    cells.forEach(cell => {
        cell.disabled = true;
    });

    updateScoreboard();

    gameResult.classList.remove("hidden");
}

// Reset all records
function resetRecord() {
    const confirmed = confirm("Are you sure you want to reset all records?");

    if (!confirmed) {
        return;
    }

    xScore = 0;
    oScore = 0;
    drawScore = 0;

    updateScoreboard();

    alert("All records have been reset!");
}

// Return to main menu
function showMainMenu() {
    gameScreen.classList.add("hidden");
    menuScreen.classList.remove("hidden");
}

// Event listeners
playButton.addEventListener("click", startGame);
playAgainButton.addEventListener("click", startGame);
mainMenuButton.addEventListener("click", showMainMenu);
resetScoreButton.addEventListener("click", resetRecord);

cells.forEach(cell => {
    cell.addEventListener("click", handleCellClick);
});

// Initial scoreboard
updateScoreboard();
