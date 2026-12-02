/* ==========================================================================
   Rock · Paper · Scissors · Lizard · Spock
   Round logic + UI. No dependencies.
   ========================================================================== */

const CHOICES = ["rock", "paper", "scissors", "lizard", "spock"];

/** What each throw beats. */
const BEATS = {
  rock: ["scissors", "lizard"],
  paper: ["rock", "spock"],
  scissors: ["paper", "lizard"],
  lizard: ["spock", "paper"],
  spock: ["scissors", "rock"],
};

/** Verb for a winning throw against a losing one: VERBS[winner][loser]. */
const VERBS = {
  rock: { scissors: "crushes", lizard: "crushes" },
  paper: { rock: "covers", spock: "disproves" },
  scissors: { paper: "cuts", lizard: "decapitates" },
  lizard: { spock: "poisons", paper: "eats" },
  spock: { scissors: "smashes", rock: "vaporizes" },
};

const WIN_TARGET = 5;
const HISTORY_LIMIT = 15;

const el = {
  playerScore: document.querySelector("#playerScore"),
  botScore: document.querySelector("#botScore"),
  playerPips: document.querySelector("#playerPips"),
  botPips: document.querySelector("#botPips"),
  roundCount: document.querySelector("#roundCount"),
  result: document.querySelector("#result"),
  picks: [...document.querySelectorAll(".pick")],
  playerHand: document.querySelector("#playerHand"),
  botHand: document.querySelector("#botHand"),
  playerHandImg: document.querySelector("#playerHandImg"),
  botHandImg: document.querySelector("#botHandImg"),
  historyBody: document.querySelector("#historyBody"),
  tableWrap: document.querySelector(".table-wrap"),
  tieCount: document.querySelector("#tieCount"),
  resetBtn: document.querySelector("#resetBtn"),
  rulesBtn: document.querySelector("#rulesBtn"),
  rulesDialog: document.querySelector("#rulesDialog"),
};

const state = {
  player: 0,
  bot: 0,
  ties: 0,
  round: 0,
  over: false,
};

/* --------------------------------------------------------------- rendering */

function renderScore() {
  el.playerScore.textContent = state.player;
  el.botScore.textContent = state.bot;
  el.roundCount.textContent = `Round ${state.round}`;

  for (const [pips, value] of [
    [el.playerPips, state.player],
    [el.botPips, state.bot],
  ]) {
    if (pips.children.length !== WIN_TARGET) {
      pips.replaceChildren(...Array.from({ length: WIN_TARGET }, () => document.createElement("i")));
    }
    [...pips.children].forEach((pip, index) => pip.classList.toggle("on", index < value));
  }

  el.tieCount.hidden = state.ties === 0;
  el.tieCount.textContent = state.ties === 1 ? "1 tie so far" : `${state.ties} ties so far`;
  el.resetBtn.disabled = state.round === 0 && !state.over;
}

function setHands(playerChoice, botChoice) {
  el.playerHandImg.src = `./assets/${playerChoice}.png`;
  el.playerHandImg.alt = `Your throw: ${playerChoice}`;
  el.botHandImg.src = `./assets/${botChoice}.png`;
  el.botHandImg.alt = `Bot throw: ${botChoice}`;

  for (const hand of [el.playerHand, el.botHand]) {
    hand.classList.remove("throw");
    void hand.offsetWidth; // restart the animation
    hand.classList.add("throw");
  }
}

/** @param {"win"|"loss"|"tie"} kind */
function addHistory(playerChoice, botChoice, kind, label) {
  if (el.historyBody.querySelector(".empty-row")) el.historyBody.replaceChildren();

  const row = document.createElement("tr");
  const cells = [state.round, playerChoice, botChoice, label];
  cells.forEach((value, index) => {
    const cell = document.createElement("td");
    cell.textContent = value;
    if (index === 3) cell.className = `result-${kind}`;
    row.append(cell);
  });

  el.historyBody.prepend(row);
  while (el.historyBody.children.length > HISTORY_LIMIT) el.historyBody.lastElementChild.remove();

  el.tableWrap.classList.remove("is-fresh");
  void el.tableWrap.offsetWidth;
  el.tableWrap.classList.add("is-fresh");
}

/* ------------------------------------------------------------------- play */

function playRound(playerChoice) {
  if (state.over) return;

  const botChoice = CHOICES[Math.floor(Math.random() * CHOICES.length)];
  state.round += 1;

  const tie = playerChoice === botChoice;
  const playerWins = !tie && BEATS[playerChoice].includes(botChoice);

  let kind;
  let outcome;
  if (tie) {
    kind = "tie";
    outcome = "Tie";
    state.ties += 1;
    el.result.className = "callout";
    el.result.innerHTML = `<span class="tie">Tie</span> — you both threw ${playerChoice}.`;
  } else if (playerWins) {
    kind = "win";
    outcome = "You win";
    state.player += 1;
    el.result.className = "callout";
    el.result.innerHTML = `<span class="win">You win</span> — ${playerChoice} ${VERBS[playerChoice][botChoice]} ${botChoice}.`;
  } else {
    kind = "loss";
    outcome = "Bot wins";
    state.bot += 1;
    el.result.className = "callout";
    el.result.innerHTML = `<span class="lose">Bot wins</span> — ${botChoice} ${VERBS[botChoice][playerChoice]} your ${playerChoice}.`;
  }

  el.picks.forEach((pick) => pick.classList.toggle("chosen", pick.dataset.choice === playerChoice));

  setHands(playerChoice, botChoice);
  addHistory(playerChoice, botChoice, kind, outcome);
  renderScore();

  if (state.player >= WIN_TARGET || state.bot >= WIN_TARGET) endMatch(state.player >= WIN_TARGET);
}

function endMatch(won) {
  state.over = true;
  el.picks.forEach((pick) => {
    pick.disabled = true;
    pick.classList.remove("chosen");
  });

  el.result.className = `callout final${won ? "" : " lost"}`;
  el.result.innerHTML = won
    ? `<span class="win">Match won ${state.player}–${state.bot}.</span> Five points to you.`
    : `<span class="lose">Match lost ${state.player}–${state.bot}.</span> The bot takes it.`;
  el.resetBtn.textContent = "Play again";
}

function resetMatch() {
  state.player = 0;
  state.bot = 0;
  state.ties = 0;
  state.round = 0;
  state.over = false;

  el.picks.forEach((pick) => {
    pick.disabled = false;
    pick.classList.remove("chosen");
  });

  el.playerHandImg.src = "./assets/rock.png";
  el.playerHandImg.alt = "Your throw: none yet";
  el.botHandImg.src = "./assets/rock.png";
  el.botHandImg.alt = "Bot throw: none yet";
  el.playerHand.classList.remove("throw");
  el.botHand.classList.remove("throw");

  el.result.className = "callout";
  el.result.textContent = "Choose your throw to start.";
  el.resetBtn.textContent = "New match";

  const empty = document.createElement("tr");
  empty.className = "empty-row";
  const cell = document.createElement("td");
  cell.colSpan = 4;
  cell.textContent = "No rounds played yet.";
  empty.append(cell);
  el.historyBody.replaceChildren(empty);

  renderScore();
}

/* ----------------------------------------------------------------- events */

el.picks.forEach((pick) => {
  pick.addEventListener("click", () => playRound(pick.dataset.choice));
});

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (el.rulesDialog.open) return;
  if (event.target instanceof Element && event.target.closest("input, textarea, select")) return;

  const index = Number(event.key) - 1;
  if (Number.isInteger(index) && index >= 0 && index < CHOICES.length) {
    event.preventDefault();
    playRound(CHOICES[index]);
  }
});

el.resetBtn.addEventListener("click", resetMatch);

el.rulesBtn.addEventListener("click", () => {
  if (typeof el.rulesDialog.showModal === "function") el.rulesDialog.showModal();
  else el.rulesDialog.setAttribute("open", "");
});

el.rulesDialog.addEventListener("click", (event) => {
  if (event.target === el.rulesDialog) el.rulesDialog.close();
});

renderScore();
