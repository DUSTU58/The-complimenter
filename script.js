const compliments = [
  "Your kindness makes the world feel a little softer.",
  "You have a way of making people feel truly seen.",
  "Your laugh is one of life's loveliest little surprises.",
  "You bring a special kind of light into every room.",
  "The care you give others says so much about your heart.",
  "You are more capable than you sometimes give yourself credit for.",
  "Your ideas make the world more interesting.",
  "You make ordinary moments feel worth remembering.",
  "Your courage shows up in ways you may not even notice.",
  "You have a wonderful gift for finding the good in people.",
  "The way you keep going is quietly inspiring.",
  "You deserve the same patience you so generously give others.",
  "You make being yourself look like a beautiful thing.",
  "Your presence is a comfort to the people who know you.",
  "You have a lovely way of making others feel welcome.",
  "Your curiosity keeps opening doors to wonderful things.",
  "You are allowed to be proud of how far you have come.",
  "You make thoughtful choices, and it shows.",
  "Your smile has a talent for brightening a day.",
  "You have a heart that knows how to make room for others.",
  "There is something wonderfully you about the way you see the world.",
  "You make hard things feel a little more possible.",
  "Your generosity leaves a bigger mark than you know.",
  "You are a lovely mix of strength and tenderness.",
  "You bring out the best in the people around you.",
  "Your honesty is refreshing and deeply appreciated.",
  "You have a knack for turning small ideas into good things.",
  "The world is better with your point of view in it.",
  "You deserve to celebrate every step forward, even the tiny ones.",
  "You make people feel at ease just by being yourself.",
  "Your determination is something special.",
  "You have a beautiful way of caring without asking for applause.",
  "Your imagination adds a little wonder to everything.",
  "You are the kind of person people feel lucky to know.",
  "You make kindness look effortless, even when it takes courage.",
  "Your growth is worth celebrating, at every pace.",
  "You have a talent for noticing the little things that matter.",
  "You make new beginnings feel a little less scary.",
  "You are wonderfully good at being you.",
  "Your warmth stays with people long after you say goodbye.",
  "You bring thoughtful energy wherever you go.",
  "You have already made it through so much with grace.",
  "You deserve good things simply because you are here.",
  "Your enthusiasm is wonderfully contagious.",
  "You make the people around you feel like they belong.",
  "You have a rare gift for making people feel encouraged.",
  "Your quiet efforts are making a real difference.",
  "You are someone worth cheering for, today and every day.",
  "You make life brighter in your own unmistakable way.",
  "There is so much ahead that will be glad to meet you."
];

const nameForm = document.querySelector("#nameForm");
const nameInput = document.querySelector("#nameInput");
const cardArea = document.querySelector("#cardArea");
const cardShell = document.querySelector("#cardShell");
const coverName = document.querySelector("#coverName");
const recipientName = document.querySelector("#recipientName");
const complimentText = document.querySelector("#complimentText");
const complimentCount = document.querySelector("#complimentCount");
const anotherButton = document.querySelector("#anotherButton");
const openCardButton = document.querySelector("#openCardButton");
const closeCardButton = document.querySelector("#closeCardButton");
const cardHint = document.querySelector("#cardHint");
const storageMessage = document.querySelector("#storageMessage");
const musicButton = document.querySelector("#musicButton");
const musicLabel = document.querySelector("#musicLabel");

let currentName = "";
let currentHistory = [];
let audioContext;
let melodyTimer;
let noteIndex = 0;
let confettiFrame;

function historyKey(name) {
  return `little-joys-compliments:${name.trim().toLocaleLowerCase()}`;
}

function readHistory(name) {
  const stored = localStorage.getItem(historyKey(name));
  if (!stored) return [];

  const parsed = JSON.parse(stored);
  if (!Array.isArray(parsed) || parsed.some((index) => !Number.isInteger(index) || index < 0 || index >= compliments.length)) {
    throw new Error("The saved compliment history is not in a readable format.");
  }
  return [...new Set(parsed)];
}

function saveHistory() {
  localStorage.setItem(historyKey(currentName), JSON.stringify(currentHistory));
}

function chooseCompliment() {
  const remaining = compliments
    .map((_, index) => index)
    .filter((index) => !currentHistory.includes(index));

  if (remaining.length === 0) {
    complimentText.textContent = "You've received all 50 kind words! Keep this card as a little reminder of how wonderful you are.";
    complimentCount.textContent = "50 of 50";
    anotherButton.disabled = true;
    return;
  }

  const selected = remaining[Math.floor(Math.random() * remaining.length)];
  currentHistory.push(selected);
  try {
    saveHistory();
    storageMessage.textContent = "";
  } catch (error) {
    storageMessage.textContent = "Your browser couldn't save your compliment history, so it may not be remembered after you leave.";
    console.error("Could not save compliment history:", error);
  }
  complimentText.textContent = compliments[selected];
  complimentCount.textContent = `${currentHistory.length} of ${compliments.length}`;
  anotherButton.disabled = currentHistory.length >= compliments.length;
}

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) {
    nameInput.focus();
    return;
  }

  currentName = name;
  coverName.textContent = name;
  recipientName.textContent = name;
  storageMessage.textContent = "";
  try {
    currentHistory = readHistory(name);
  } catch (error) {
    currentHistory = [];
    storageMessage.textContent = "We couldn't read this name's saved history, so this card starts a fresh set of compliments.";
    console.error("Could not read compliment history:", error);
  }
  cardShell.classList.remove("is-open");
  cardShell.querySelector("#cardInside").setAttribute("aria-hidden", "true");
  cardArea.hidden = false;
  cardHint.textContent = `Your card is ready, ${name}. Tap to open a little New Year magic.`;
  cardArea.scrollIntoView({ behavior: "smooth", block: "center" });
});

function openCard() {
  if (cardShell.classList.contains("is-open")) return;
  cardShell.classList.add("is-open");
  cardShell.querySelector("#cardInside").setAttribute("aria-hidden", "false");
  cardHint.textContent = "Your card is open. Close it any time to keep the surprise.";
  chooseCompliment();
  launchConfetti();
  closeCardButton.focus();
}

openCardButton.addEventListener("click", openCard);
closeCardButton.addEventListener("click", () => {
  cardShell.classList.remove("is-open");
  cardShell.querySelector("#cardInside").setAttribute("aria-hidden", "true");
  cardHint.textContent = `Your card is waiting for you, ${currentName}. Open it whenever you like.`;
  openCardButton.focus();
});
anotherButton.addEventListener("click", chooseCompliment);

const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

function playNote() {
  if (!audioContext || audioContext.state !== "running") return;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.value = notes[noteIndex % notes.length];
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.035, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.62);
  noteIndex += 1;
}

musicButton.addEventListener("click", async () => {
  if (melodyTimer) {
    window.clearInterval(melodyTimer);
    melodyTimer = undefined;
    if (audioContext) await audioContext.suspend();
    musicButton.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Play a little music";
    return;
  }

  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error("This browser does not support musical playback.");
    audioContext = audioContext || new AudioContextClass();
    await audioContext.resume();
    musicButton.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Pause the music";
    playNote();
    melodyTimer = window.setInterval(playNote, 440);
  } catch (error) {
    musicLabel.textContent = "Music unavailable";
    console.error("Could not start the music:", error);
  }
});

const confettiCanvas = document.querySelector("#confetti");
const confettiContext = confettiCanvas.getContext("2d");
const confettiColors = ["#ff9ac4", "#ffd889", "#c7a4ff", "#9ee8d1", "#ffb891"];
let confettiPieces = [];

function launchConfetti() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  window.cancelAnimationFrame(confettiFrame);
  const scale = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * scale;
  confettiCanvas.height = window.innerHeight * scale;
  confettiContext.setTransform(scale, 0, 0, scale, 0, 0);
  confettiPieces = Array.from({ length: 110 }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.45,
    width: 4 + Math.random() * 5,
    height: 6 + Math.random() * 8,
    speed: 2 + Math.random() * 3,
    drift: (Math.random() - 0.5) * 2,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.12,
    color: confettiColors[Math.floor(Math.random() * confettiColors.length)]
  }));

  function draw() {
    confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    confettiPieces = confettiPieces.filter((piece) => piece.y < window.innerHeight + 20);
    for (const piece of confettiPieces) {
      piece.y += piece.speed;
      piece.x += piece.drift;
      piece.rotation += piece.spin;
      confettiContext.save();
      confettiContext.translate(piece.x, piece.y);
      confettiContext.rotate(piece.rotation);
      confettiContext.fillStyle = piece.color;
      confettiContext.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      confettiContext.restore();
    }
    if (confettiPieces.length) {
      confettiFrame = window.requestAnimationFrame(draw);
    } else {
      confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  draw();
}
