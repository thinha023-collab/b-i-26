"use strict";

const STUDENT_ID = "241A010703";
const LEVEL_MAX_SCORE = 6;
const LEVEL_ADVANCE_SCORE = Math.floor((LEVEL_MAX_SCORE * 2) / 3) + 1;
const LEVEL_SPEEDS = [1800, 1200, 700];
const LEVEL_NAMES = ["chậm", "trung bình", "nhanh"];
const LEADERBOARD_KEY = "baitap26-reflex-leaderboard-v1";

const btnBgColor = document.getElementById("btnBgColor");
const btnPlayer = document.getElementById("btnPlayer");
const playerInfo = document.getElementById("playerInfo");
const timeSelect = document.getElementById("timeSelect");
const playerNameInput = document.getElementById("playerName");
const btnStart = document.getElementById("btnStart");
const timeLeftDisplay = document.getElementById("timeLeft");
const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const levelProgressDisplay = document.getElementById("levelProgress");
const levelMessage = document.getElementById("levelMessage");
const playArea = document.getElementById("playArea");
const target = document.getElementById("target");
const playHint = document.getElementById("playHint");
const resultMessage = document.getElementById("resultMessage");
const leaderboardList = document.getElementById("leaderboardList");
const leaderboardEmpty = document.getElementById("leaderboardEmpty");

let score = 0;
let levelScore = 0;
let level = 1;
let timeLeft = Number(timeSelect.value);
let endAt = 0;
let countdownTimer = null;
let movementTimer = null;
let isPlaying = false;

function renderScore() {
    scoreDisplay.textContent = String(score);
    levelDisplay.textContent = `Level ${level}`;
    levelProgressDisplay.textContent = `${Math.min(levelScore, LEVEL_MAX_SCORE)} / ${LEVEL_MAX_SCORE}`;
    levelMessage.textContent = level < 3
        ? `Level ${level} — ${LEVEL_NAMES[level - 1]}. Đạt ${LEVEL_ADVANCE_SCORE}/${LEVEL_MAX_SCORE} điểm cấp để lên level tiếp theo.`
        : `Level 3 — ${LEVEL_NAMES[2]}. Đây là cấp cuối; hãy ghi thêm điểm trước khi hết giờ.`;
}

function moveTarget() {
    const maxX = Math.max(0, playArea.clientWidth - target.offsetWidth);
    const maxY = Math.max(0, playArea.clientHeight - target.offsetHeight);
    target.style.left = `${Math.floor(Math.random() * (maxX + 1))}px`;
    target.style.top = `${Math.floor(Math.random() * (maxY + 1))}px`;
}

function startTargetMovement() {
    window.clearInterval(movementTimer);
    movementTimer = window.setInterval(moveTarget, LEVEL_SPEEDS[level - 1]);
}

function setPlayingControls(playing) {
    btnBgColor.disabled = playing;
    btnPlayer.disabled = playing;
    timeSelect.disabled = playing;
    playerNameInput.disabled = playing;
    btnStart.disabled = playing;
}

function startGame() {
    if (isPlaying) {
        return;
    }

    score = 0;
    levelScore = 0;
    level = 1;
    timeLeft = Number(timeSelect.value);
    endAt = Date.now() + timeLeft * 1000;
    isPlaying = true;

    scoreDisplay.textContent = "0";
    timeLeftDisplay.textContent = String(timeLeft);
    resultMessage.textContent = "";
    playHint.hidden = true;
    target.hidden = false;
    btnStart.textContent = "Đang chơi…";
    setPlayingControls(true);
    renderScore();
    moveTarget();
    startTargetMovement();

    countdownTimer = window.setInterval(() => {
        timeLeft = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
        timeLeftDisplay.textContent = String(timeLeft);
        if (timeLeft <= 0) {
            endGame();
        }
    }, 100);
}

function readLeaderboard() {
    try {
        const saved = window.localStorage.getItem(LEADERBOARD_KEY);
        if (!saved) {
            return [];
        }

        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
            throw new TypeError("Bảng xếp hạng phải là một danh sách.");
        }
        return parsed.filter((entry) =>
            entry &&
            typeof entry.name === "string" &&
            Number.isFinite(entry.score) &&
            typeof entry.date === "string"
        );
    } catch (error) {
        console.error("Không thể đọc bảng xếp hạng đã lưu.", error);
        resultMessage.textContent = "Không thể đọc bảng xếp hạng đã lưu trong trình duyệt.";
        return [];
    }
}

function renderLeaderboard() {
    const entries = readLeaderboard()
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

    leaderboardList.replaceChildren();
    leaderboardEmpty.hidden = entries.length > 0;

    for (const entry of entries) {
        const item = document.createElement("li");
        const name = document.createElement("span");
        const points = document.createElement("span");
        const date = document.createElement("span");

        name.textContent = entry.name;
        points.className = "leaderboard-score";
        points.textContent = `${entry.score} điểm`;
        date.className = "leaderboard-date";
        date.textContent = entry.date;
        item.append(name, points, date);
        leaderboardList.append(item);
    }
}

function saveResult() {
    const name = playerNameInput.value.trim() || "Người chơi";
    const entries = readLeaderboard();
    entries.push({
        name,
        score,
        date: new Date().toLocaleString("vi-VN")
    });
    entries.sort((a, b) => b.score - a.score);

    try {
        window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(entries.slice(0, 5)));
        renderLeaderboard();
        return true;
    } catch (error) {
        console.error("Không thể lưu bảng xếp hạng trong trình duyệt.", error);
        return false;
    }
}

function endGame() {
    if (!isPlaying) {
        return;
    }

    isPlaying = false;
    window.clearInterval(countdownTimer);
    window.clearInterval(movementTimer);
    target.hidden = true;
    playHint.hidden = false;
    playHint.textContent = "Ván chơi đã kết thúc. Bấm “Chơi lại” để bắt đầu ván mới.";
    timeLeft = 0;
    timeLeftDisplay.textContent = "0";
    btnBgColor.disabled = true;
    btnPlayer.disabled = true;
    timeSelect.disabled = true;
    playerNameInput.disabled = true;
    btnStart.disabled = false;

    const saved = saveResult();
    resultMessage.textContent = saved
        ? `Hết giờ! ${playerNameInput.value.trim() || "Người chơi"} đạt tổng cộng ${score} điểm.`
        : `Hết giờ! Tổng số điểm: ${score}. Không thể lưu bảng xếp hạng trên trình duyệt này.`;
    btnStart.textContent = "Chơi lại";
}

btnBgColor.addEventListener("click", () => {
    const colors = ["#dce8f6", "#f7e6d8", "#e0f0e5", "#efe4f7", "#f6e5ec", "#e4edf0"];
    const current = getComputedStyle(document.documentElement).getPropertyValue("--game-background").trim();
    const choices = colors.filter((color) => color !== current);
    document.documentElement.style.setProperty("--game-background", choices[Math.floor(Math.random() * choices.length)]);
});

btnPlayer.addEventListener("click", () => {
    playerInfo.textContent = `Mã sinh viên: ${STUDENT_ID}`;
});

btnStart.addEventListener("click", startGame);

timeSelect.addEventListener("change", () => {
    timeLeftDisplay.textContent = timeSelect.value;
});

target.addEventListener("click", () => {
    if (!isPlaying) {
        return;
    }

    score += 1;
    levelScore += 1;
    if (level < 3 && levelScore >= LEVEL_ADVANCE_SCORE) {
        level += 1;
        levelScore = 0;
        startTargetMovement();
    }

    renderScore();
    moveTarget();
});

renderScore();
renderLeaderboard();
