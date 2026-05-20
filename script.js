const DEALER_HITS_SOFT_17 = false;
const DECKS_IN_SHOE = 6;
const RESHUFFLE_THRESHOLD = 52;
const DEFAULT_BANKROLL = 1000;

const dealerHandEl = document.getElementById("dealer-hand");
const playerHandsEl = document.getElementById("player-hands");
const dealerStatusEl = document.getElementById("dealer-status");
const dealerTotalEl = document.getElementById("dealer-total");
const dealerUpcardEl = document.getElementById("dealer-upcard");
const resultEl = document.getElementById("result");
const cardsLeftEl = document.getElementById("cards-left");
const roundCountEl = document.getElementById("round-count");
const bankrollEl = document.getElementById("bankroll");
const profitLossEl = document.getElementById("profit-loss");
const bankrollInputEl = document.getElementById("bankroll-input");
const bankrollSetBtn = document.getElementById("bankroll-set-btn");
const betInputEl = document.getElementById("bet-input");
const runningCountEl = document.getElementById("running-count");
const trueCountEl = document.getElementById("true-count");
const bookMoveEl = document.getElementById("book-move");
const countMoveEl = document.getElementById("count-move");
const countMathListEl = document.getElementById("count-math-list");
const bookAccuracyEl = document.getElementById("book-accuracy");
const countAccuracyEl = document.getElementById("count-accuracy");
const recommendedBetUnitsEl = document.getElementById("recommended-bet-units");
const recommendedBetKellyEl = document.getElementById("recommended-bet-kelly");
const trainerSpeedEl = document.getElementById("trainer-speed");
const trainerModeEl = document.getElementById("trainer-mode");
const trainerStartBtn = document.getElementById("trainer-start-btn");
const trainerBatchEl = document.getElementById("trainer-batch");
const trainerAccuracyEl = document.getElementById("trainer-accuracy");
const trainerCardsEl = document.getElementById("trainer-cards");
const trainerGuessInputEl = document.getElementById("trainer-guess-input");
const trainerSubmitBtn = document.getElementById("trainer-submit-btn");
const trainerFeedbackEl = document.getElementById("trainer-feedback");
const trainerActualEl = document.getElementById("trainer-actual");
const trainerScoreEl = document.getElementById("trainer-score");
const trainerRoundEl = document.getElementById("trainer-round");
const trainerTimeEl = document.getElementById("trainer-time");
const trainerPracticeTimeEl = document.getElementById("trainer-practice-time");
const trainerPracticeStatsEl = document.getElementById("trainer-practice-stats");
const trainerSurvivalPanelEl = document.getElementById("trainer-survival-panel");

const screenBlackjackBtn = document.getElementById("screen-blackjack-btn");
const screenTrainerBtn = document.getElementById("screen-trainer-btn");
const blackjackScreenEl = document.getElementById("blackjack-screen");
const trainerScreenEl = document.getElementById("trainer-screen");

const dealBtn = document.getElementById("deal-btn");
const hitBtn = document.getElementById("hit-btn");
const standBtn = document.getElementById("stand-btn");
const doubleBtn = document.getElementById("double-btn");
const splitBtn = document.getElementById("split-btn");
const resetShoeBtn = document.getElementById("reset-shoe-btn");
const actionHintEl = document.getElementById("action-hint");
const rebetBtn = document.getElementById("rebet-btn");
const autoDealToggle = document.getElementById("auto-deal-toggle");
const winLossFloatEl = document.getElementById("win-loss-float");
const betChipsEl = document.getElementById("bet-chips");
const quickBetChips = document.querySelectorAll(".chip[data-bet]");

let shoe = [];
let dealerHand = [];
let playerHands = [];
let activeHandIndex = 0;
let roundCount = 0;
let roundInProgress = false;
let bankroll = DEFAULT_BANKROLL;
let startingBankroll = DEFAULT_BANKROLL;
let runningCount = 0;
let exposedCards = [];
let lastTrueCount = 0;
let lastBet = Number(betInputEl?.value) || 0;
let roundStartBankroll = DEFAULT_BANKROLL;
let autoDealTimeoutId = null;
const moveStats = {
  total: 0,
  bookMatch: 0,
  countMatch: 0,
};

const BET_UNIT_FRACTION = 0.01;
const FRACTIONAL_KELLY_FACTOR = 0.75;
const TRAINER_MIN_BATCH = 6;
const TRAINER_MAX_BATCH = 10;
const SURVIVAL_START_TIME_MS = 5000;
const SURVIVAL_TIME_DECAY_MS = 300;
const SURVIVAL_MIN_TIME_MS = 2000;
const SURVIVAL_CARDS_INCREMENT = 2;
const PRACTICE_TIME_MS = 6000;

const trainerState = {
  runningCount: 0,
  totalRounds: 0,
  correctRounds: 0,
  inProgress: false,
  awaitingGuess: false,
};

const survivalState = {
  active: false,
  round: 0,
  score: 0,
  timeLimitMs: SURVIVAL_START_TIME_MS,
  cardsPerRound: TRAINER_MIN_BATCH,
  roundEndAt: 0,
};

let trainerRevealTimeoutId = null;
let survivalCountdownId = null;
let practiceResetTimeoutId = null;

const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const suits = ["♠", "♥", "♦", "♣"];
const suitClassMap = {
  "♠": "spades",
  "♥": "hearts",
  "♦": "diamonds",
  "♣": "clubs",
};

const ACTION_LABELS = {
  H: "Hit",
  S: "Stand",
  D: "Double",
  P: "Split",
};

function buildShoe() {
  shoe = [];
  for (let i = 0; i < DECKS_IN_SHOE; i += 1) {
    for (const rank of ranks) {
      for (const suit of suits) {
        shoe.push({ rank, suit, isCounted: false });
      }
    }
  }
  shuffle(shoe);
  updateCardsLeft();
  resetCountTracking();
}

function shuffle(cards) {
  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
}

function drawCard() {
  if (shoe.length === 0 || shoe.length < RESHUFFLE_THRESHOLD) {
    buildShoe();
  }
  const card = shoe.pop();
  updateCardsLeft();
  updateCountDisplay();
  return card;
}

function getCardTag(rank) {
  if (["2", "3", "4", "5", "6"].includes(rank)) return 1;
  if (["7", "8", "9"].includes(rank)) return 0;
  return -1;
}

function formatTag(tag) {
  if (tag > 0) return `+${tag}`;
  return String(tag);
}

function formatUpcardRank(rank) {
  return rank === "T" ? "10" : rank;
}

function getSuitClass(suit) {
  return suitClassMap[suit] || "spades";
}

function resetCountTracking() {
  runningCount = 0;
  exposedCards = [];
  updateCountDisplay();
}

function getTrueCount() {
  const decksRemaining = shoe.length > 0 ? shoe.length / 52 : 0;
  return decksRemaining > 0 ? runningCount / decksRemaining : 0;
}

function getMinBet() {
  const min = Number(betInputEl?.min);
  return Number.isFinite(min) && min > 0 ? min : 0;
}

function getBetStep() {
  const step = Number(betInputEl?.step);
  return Number.isFinite(step) && step > 0 ? step : 1;
}

function clampBet(amount) {
  const minBet = getMinBet();
  const step = getBetStep();
  const rounded = Math.round(amount / step) * step;
  const clamped = Math.min(Math.max(rounded, minBet), bankroll);
  return Number.isFinite(clamped) ? clamped : 0;
}

function getEdgePct(trueCount) {
  return Math.max(0, (trueCount - 1) * 0.5);
}

function getTcUnitMultiplier(trueCount) {
  if (trueCount >= 6) return 3.5;
  if (trueCount >= 5) return 2.5;
  if (trueCount >= 4) return 2;
  if (trueCount >= 3) return 1.5;
  if (trueCount >= 2) return 1;
  return 0.5;
}

function calculateRecommendedBets(trueCount) {
  const unit = bankroll * BET_UNIT_FRACTION;
  const multiplier = getTcUnitMultiplier(trueCount);
  const tcBet = clampBet(unit * multiplier);

  const edgePct = getEdgePct(trueCount);
  const kellyRaw = bankroll * (edgePct / 100) * FRACTIONAL_KELLY_FACTOR;
  const kellyBet = edgePct > 0 ? clampBet(kellyRaw) : clampBet(getMinBet());

  return { unit, multiplier, tcBet, edgePct, kellyBet };
}

function formatCurrency(amount) {
  return `$${Math.round(amount)}`;
}

function updateProfitLoss() {
  if (!profitLossEl) return;
  const delta = bankroll - startingBankroll;
  const sign = delta >= 0 ? "+" : "-";
  profitLossEl.textContent = `${sign}$${Math.abs(Math.round(delta))}`;
}

function setBankroll(newAmount) {
  const amount = Number(newAmount);
  if (!Number.isFinite(amount) || amount < 0) return;
  bankroll = Math.round(amount);
  startingBankroll = bankroll;
  updateBankroll();
}

function updateMoveAccuracyDisplay() {
  if (!bookAccuracyEl && !countAccuracyEl) return;
  const total = moveStats.total;
  const bookPct = total > 0 ? (moveStats.bookMatch / total) * 100 : 0;
  const countPct = total > 0 ? (moveStats.countMatch / total) * 100 : 0;

  if (bookAccuracyEl) {
    bookAccuracyEl.textContent = `${bookPct.toFixed(1)}%`;
    bookAccuracyEl.title = `${moveStats.bookMatch}/${total} decisions`;
  }

  if (countAccuracyEl) {
    countAccuracyEl.textContent = `${countPct.toFixed(1)}%`;
    countAccuracyEl.title = `${moveStats.countMatch}/${total} decisions`;
  }
}

function resetMoveStats() {
  moveStats.total = 0;
  moveStats.bookMatch = 0;
  moveStats.countMatch = 0;
  updateMoveAccuracyDisplay();
}

function recordPlayerAction(actionCode) {
  const activeHand = playerHands[activeHandIndex];
  if (!roundInProgress || !activeHand || activeHand.isCompleted) return;

  const upcardRank = getDealerUpcardRank();
  const canSplitNow = canSplit(activeHand);
  const trueCount = getTrueCount();
  const book = getBookMove(activeHand, upcardRank, canSplitNow);
  if (!book.action || book.action === "--") return;
  const countAware = getCountAwareMove(activeHand, upcardRank, book.action, trueCount, canSplitNow);

  moveStats.total += 1;
  if (actionCode === book.action) {
    moveStats.bookMatch += 1;
  }
  if (actionCode === countAware.action) {
    moveStats.countMatch += 1;
  }

  updateMoveAccuracyDisplay();
}

function updateRecommendedBetDisplay(trueCount) {
  if (!recommendedBetUnitsEl && !recommendedBetKellyEl) return;
  const { unit, multiplier, tcBet, edgePct, kellyBet } = calculateRecommendedBets(trueCount);

  if (recommendedBetUnitsEl) {
    recommendedBetUnitsEl.textContent = formatCurrency(tcBet);
    recommendedBetUnitsEl.title = `Unit = ${formatCurrency(unit)} (${(BET_UNIT_FRACTION * 100).toFixed(
      0
    )}% bankroll), multiplier ${multiplier}x`;
  }

  if (recommendedBetKellyEl) {
    recommendedBetKellyEl.textContent = formatCurrency(kellyBet);
    recommendedBetKellyEl.title = `Edge ≈ ${edgePct.toFixed(2)}%, Kelly factor ${FRACTIONAL_KELLY_FACTOR}`;
  }
}

function revealCard(card) {
  if (!card || card.isCounted) return;
  const tag = getCardTag(card.rank);
  runningCount += tag;
  card.isCounted = true;
  exposedCards.push({
    label: `${card.rank}${card.suit}`,
    tag,
    runningCount,
  });
  updateCountDisplay();
}

function updateCountDisplay() {
  if (runningCountEl) {
    runningCountEl.textContent = String(runningCount);
  }
  const trueCount = getTrueCount();
  lastTrueCount = trueCount;
  if (trueCountEl) {
    trueCountEl.textContent = trueCount.toFixed(1);
  }
  renderCountMath();
  updateRecommendedBetDisplay(trueCount);
}

function renderCountMath() {
  if (!countMathListEl) return;
  countMathListEl.innerHTML = "";
  exposedCards.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "count-row";
    row.innerHTML = `
      <span>${entry.label}</span>
      <span>${formatTag(entry.tag)}</span>
      <span>${entry.runningCount}</span>
    `;
    countMathListEl.appendChild(row);
  });
}

function getHandValue(hand) {
  let total = 0;
  let aces = 0;

  for (const card of hand) {
    if (card.rank === "A") {
      aces += 1;
      total += 11;
    } else if (["K", "Q", "J"].includes(card.rank)) {
      total += 10;
    } else {
      total += Number(card.rank);
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  const isSoft = aces > 0;
  return { total, isSoft };
}

function normalizeUpcardRank(rank) {
  if (!rank) return null;
  if (rank === "10" || ["J", "Q", "K"].includes(rank)) return "T";
  return rank;
}

function getDealerUpcardRank() {
  if (dealerHand.length < 2) return null;
  return normalizeUpcardRank(dealerHand[1].rank);
}

function formatAction(action) {
  if (!action || action === "--") return "--";
  return action;
}

function getHardAction(total, upcard) {
  if (total <= 8) return "H";
  if (total === 9) return ["3", "4", "5", "6"].includes(upcard) ? "D" : "H";
  if (total === 10) return ["2", "3", "4", "5", "6", "7", "8", "9"].includes(upcard)
    ? "D"
    : "H";
  if (total === 11) return ["2", "3", "4", "5", "6", "7", "8", "9", "T"].includes(upcard)
    ? "D"
    : "H";
  if (total === 12) return ["4", "5", "6"].includes(upcard) ? "S" : "H";
  if (total >= 13 && total <= 16) return ["2", "3", "4", "5", "6"].includes(upcard) ? "S" : "H";
  return "S";
}

function getSoftAction(total, upcard) {
  if (total === 13) return ["5", "6"].includes(upcard) ? "D" : "H";
  if (total === 14) return ["5", "6"].includes(upcard) ? "D" : "H";
  if (total === 15) return ["4", "5", "6"].includes(upcard) ? "D" : "H";
  if (total === 16) return ["4", "5", "6"].includes(upcard) ? "D" : "H";
  if (total === 17) return ["3", "4", "5", "6"].includes(upcard) ? "D" : "H";
  if (total === 18) {
    if (upcard === "2") return "S";
    if (["3", "4", "5", "6"].includes(upcard)) return "D";
    if (["7", "8"].includes(upcard)) return "S";
    return "H";
  }
  if (total === 19) return "S";
  if (total === 20) return "S";
  return getHardAction(total, upcard);
}

function getPairAction(pairRank, upcard) {
  if (pairRank === "A") return "P";
  if (pairRank === "T") return "S";
  if (pairRank === "9") {
    if (["2", "3", "4", "5", "6", "8", "9"].includes(upcard)) return "P";
    return "S";
  }
  if (pairRank === "8") return "P";
  if (pairRank === "7") return ["2", "3", "4", "5", "6", "7"].includes(upcard) ? "P" : "H";
  if (pairRank === "6") return ["2", "3", "4", "5", "6"].includes(upcard) ? "P" : "H";
  if (pairRank === "5") return getHardAction(10, upcard);
  if (pairRank === "4") return ["5", "6"].includes(upcard) ? "P" : "H";
  if (pairRank === "3") return ["2", "3", "4", "5", "6", "7"].includes(upcard) ? "P" : "H";
  if (pairRank === "2") return ["2", "3", "4", "5", "6", "7"].includes(upcard) ? "P" : "H";
  return getHardAction(0, upcard);
}

function getBookMove(hand, upcardRank, canSplitNow) {
  if (!hand || !upcardRank) return { action: "--", reason: "" };
  const { total, isSoft } = getHandValue(hand.cards);
  const isPair =
    hand.cards.length === 2 &&
    normalizeUpcardRank(hand.cards[0].rank) === normalizeUpcardRank(hand.cards[1].rank);

  if (isPair && canSplitNow) {
    const pairRank = normalizeUpcardRank(hand.cards[0].rank);
    const action = getPairAction(pairRank, upcardRank);
    return {
      action,
      reason: `Book: pair ${formatUpcardRank(pairRank)},${formatUpcardRank(pairRank)} vs ${formatUpcardRank(
        upcardRank
      )} => ${ACTION_LABELS[action]}`,
    };
  }

  if (isSoft && total >= 13 && total <= 20) {
    const action = getSoftAction(total, upcardRank);
    return {
      action,
      reason: `Book: soft ${total} vs ${formatUpcardRank(upcardRank)} => ${ACTION_LABELS[action]}`,
    };
  }

  const action = getHardAction(total, upcardRank);
  return {
    action,
    reason: `Book: hard ${total} vs ${formatUpcardRank(upcardRank)} => ${ACTION_LABELS[action]}`,
  };
}

function formatTcForReason(tc) {
  const rounded = tc >= 0 ? `+${tc.toFixed(1)}` : tc.toFixed(1);
  return rounded;
}

function getCountAwareMove(hand, upcardRank, bookAction, tc, canSplitNow) {
  if (!hand || !upcardRank) return { action: "--", reason: "" };
  const { total, isSoft } = getHandValue(hand.cards);
  const isPair =
    hand.cards.length === 2 &&
    normalizeUpcardRank(hand.cards[0].rank) === normalizeUpcardRank(hand.cards[1].rank);
  const pairRank = isPair ? normalizeUpcardRank(hand.cards[0].rank) : null;
  const tcDisplay = formatTcForReason(tc);

  if (!isSoft && !isPair) {
    if (total === 16 && upcardRank === "T" && tc >= 0)
      return { action: "S", reason: `Count deviation: stand at TC >= 0 (current TC = ${tcDisplay})` };
    if (total === 16 && upcardRank === "9" && tc >= 5)
      return { action: "S", reason: `Count deviation: stand at TC >= +5 (current TC = ${tcDisplay})` };
    if (total === 15 && upcardRank === "T" && tc >= 4)
      return { action: "S", reason: `Count deviation: stand at TC >= +4 (current TC = ${tcDisplay})` };
    if (total === 15 && upcardRank === "9" && tc >= 5)
      return { action: "S", reason: `Count deviation: stand at TC >= +5 (current TC = ${tcDisplay})` };
    if (total === 13 && upcardRank === "2" && tc <= -1)
      return { action: "H", reason: `Count deviation: hit at TC <= -1 (current TC = ${tcDisplay})` };
    if (total === 12 && upcardRank === "3" && tc >= 2)
      return { action: "S", reason: `Count deviation: stand at TC >= +2 (current TC = ${tcDisplay})` };
    if (total === 12 && upcardRank === "2" && tc >= 3)
      return { action: "S", reason: `Count deviation: stand at TC >= +3 (current TC = ${tcDisplay})` };
    if (total === 11 && upcardRank === "A" && tc >= 1)
      return { action: "D", reason: `Count deviation: double at TC >= +1 (current TC = ${tcDisplay})` };
    if (total === 10 && upcardRank === "T" && tc >= 4)
      return { action: "D", reason: `Count deviation: double at TC >= +4 (current TC = ${tcDisplay})` };
    if (total === 10 && upcardRank === "A" && tc >= 4)
      return { action: "D", reason: `Count deviation: double at TC >= +4 (current TC = ${tcDisplay})` };
    if (total === 9 && upcardRank === "2" && tc >= 1)
      return { action: "D", reason: `Count deviation: double at TC >= +1 (current TC = ${tcDisplay})` };
    if (total === 9 && upcardRank === "7" && tc >= 3)
      return { action: "D", reason: `Count deviation: double at TC >= +3 (current TC = ${tcDisplay})` };
  }

  if (isSoft) {
    if (total === 19 && upcardRank === "6" && tc >= 1)
      return { action: "D", reason: `Count deviation: double at TC >= +1 (current TC = ${tcDisplay})` };
    if (total === 18 && upcardRank === "2" && tc >= 1)
      return { action: "D", reason: `Count deviation: double at TC >= +1 (current TC = ${tcDisplay})` };
    if (total === 18 && upcardRank === "7" && tc >= 3)
      return { action: "D", reason: `Count deviation: double at TC >= +3 (current TC = ${tcDisplay})` };
  }

  if (isPair && canSplitNow) {
    if (pairRank === "T" && upcardRank === "5" && tc >= 5)
      return { action: "P", reason: `Count deviation: split at TC >= +5 (current TC = ${tcDisplay})` };
    if (pairRank === "T" && upcardRank === "6" && tc >= 4)
      return { action: "P", reason: `Count deviation: split at TC >= +4 (current TC = ${tcDisplay})` };
    if (pairRank === "9" && upcardRank === "7" && tc >= 3)
      return { action: "P", reason: `Count deviation: split at TC >= +3 (current TC = ${tcDisplay})` };
  }

  return { action: bookAction, reason: "" };
}

function updateStrategyDisplay() {
  const activeHand = playerHands[activeHandIndex];
  if (!roundInProgress || !activeHand || activeHand.isCompleted) {
    bookMoveEl.textContent = "--";
    countMoveEl.textContent = "--";
    return;
  }

  const upcardRank = getDealerUpcardRank();
  const trueCount = getTrueCount();
  const canSplitNow = canSplit(activeHand);
  const book = getBookMove(activeHand, upcardRank, canSplitNow);
  const countAware = getCountAwareMove(activeHand, upcardRank, book.action, trueCount, canSplitNow);

  bookMoveEl.textContent = formatAction(book.action);
  bookMoveEl.title = ACTION_LABELS[book.action] || "";
  countMoveEl.textContent = formatAction(countAware.action);
  countMoveEl.title = ACTION_LABELS[countAware.action] || "";
}

function renderHand(hand, container, hideFirstCard) {
  container.innerHTML = "";
  hand.forEach((card, index) => {
    const cardEl = document.createElement("div");
    if (hideFirstCard && index === 0) {
      cardEl.className = "card back";
      cardEl.textContent = "Hidden";
    } else {
      cardEl.className = "card";
      cardEl.classList.add(`suit-${getSuitClass(card.suit)}`);
      cardEl.textContent = `${card.rank}${card.suit}`;
    }
    container.appendChild(cardEl);
  });
}

function renderPlayerHands() {
  playerHandsEl.innerHTML = "";
  playerHands.forEach((hand, index) => {
    const handBlock = document.createElement("div");
    handBlock.className = "hand-block";
    if (roundInProgress && index === activeHandIndex && !hand.isCompleted) {
      handBlock.classList.add("active");
    }

    const header = document.createElement("div");
    header.className = "hand-header";
    const value = getHandValue(hand.cards).total;
    const handLabel = `Hand ${index + 1}${hand.isSplitHand ? " (Split)" : ""}`;
    header.innerHTML = `<span>${handLabel}</span><span>Bet: $${hand.bet} • Total: ${value}</span>`;

    const cards = document.createElement("div");
    cards.className = "cards";
    renderHand(hand.cards, cards, false);

    handBlock.appendChild(header);
    handBlock.appendChild(cards);
    playerHandsEl.appendChild(handBlock);
  });
}

function updateStatus() {
  if (roundInProgress) {
    const visibleCards = dealerHand.slice(1);
    const visibleValue = getHandValue(visibleCards).total;
    dealerStatusEl.textContent = `Showing: ${visibleCards.length > 0 ? visibleValue : 0}`;
    if (dealerTotalEl) {
      dealerTotalEl.textContent = "Total: --";
    }
    if (dealerUpcardEl) {
      const upcard = dealerHand[1];
      dealerUpcardEl.textContent = `Upcard: ${upcard ? `${upcard.rank}${upcard.suit}` : "--"}`;
    }
  } else {
    const dealerValue = getHandValue(dealerHand);
    dealerStatusEl.textContent = `Total: ${dealerValue.total}`;
    if (dealerTotalEl) {
      dealerTotalEl.textContent = `Total: ${dealerValue.total}`;
    }
    if (dealerUpcardEl) {
      const upcard = dealerHand[1];
      dealerUpcardEl.textContent = `Upcard: ${upcard ? `${upcard.rank}${upcard.suit}` : "--"}`;
    }
  }
}

function setButtons() {
  const activeHand = playerHands[activeHandIndex];
  const canPlay = roundInProgress && activeHand && !activeHand.isCompleted;
  hitBtn.disabled = !canPlay;
  standBtn.disabled = !canPlay;
  doubleBtn.disabled = !canDouble(activeHand);
  splitBtn.disabled = !canSplit(activeHand);
  dealBtn.disabled = roundInProgress;
  betInputEl.disabled = roundInProgress;
  if (rebetBtn) rebetBtn.disabled = roundInProgress;
  updateActionHint(activeHand);
}

function updateActionHint(activeHand) {
  if (!actionHintEl) return;
  if (!roundInProgress) {
    actionHintEl.textContent = "Press D to deal. Use chips or type a bet to start.";
    return;
  }
  if (!activeHand || activeHand.isCompleted) {
    actionHintEl.textContent = "Resolving hands...";
    return;
  }
  const hints = [];
  hints.push("H: Hit");
  hints.push("S: Stay");
  if (canDouble(activeHand)) {
    hints.push("B: Double");
  } else if (activeHand.cards.length !== 2) {
    hints.push("Double: only on 2 cards");
  } else if (bankroll < activeHand.bet) {
    hints.push("Double: need more bankroll");
  }
  if (canSplit(activeHand)) {
    hints.push("X: Split");
  } else if (activeHand.cards.length !== 2) {
    hints.push("Split: only on 2 cards");
  } else if (playerHands.length !== 1) {
    hints.push("Split: only first hand");
  } else if (activeHand.cards[0].rank !== activeHand.cards[1].rank) {
    hints.push("Split: matching ranks only");
  }
  actionHintEl.textContent = hints.join(" • ");
}

function resetRound() {
  dealerHand = [];
  playerHands = [];
  activeHandIndex = 0;
  roundInProgress = false;
  resultEl.textContent = "";
  dealerStatusEl.textContent = "";
  clearAutoDealTimer();
  if (winLossFloatEl) {
    winLossFloatEl.textContent = "";
    winLossFloatEl.className = "winloss-float";
  }
  clearBetChips();
  renderPlayerHands();
  renderHand(dealerHand, dealerHandEl, false);
  setButtons();
  updateBankroll();
  updateStrategyDisplay();
  updateMoveAccuracyDisplay();
  updateStatus();
}

function startRound() {
  const baseBet = Number(betInputEl.value);
  if (!Number.isFinite(baseBet) || baseBet <= 0) {
    resultEl.textContent = "Enter a valid bet.";
    return;
  }
  if (baseBet > bankroll) {
    resultEl.textContent = "Not enough bankroll for that bet.";
    return;
  }
  lastBet = baseBet;
  roundStartBankroll = bankroll;

  roundCount += 1;
  roundCountEl.textContent = String(roundCount);
  roundInProgress = true;
  resultEl.textContent = "";
  bankroll -= baseBet;
  renderBetChips(baseBet);
  animateBetChips("place");
  playerHands = [
    {
      cards: [drawCard(), drawCard()],
      bet: baseBet,
      isSplitHand: false,
      isCompleted: false,
    },
  ];
  activeHandIndex = 0;
  dealerHand = [drawCard(), drawCard()];
  playerHands[0].cards.forEach((card) => revealCard(card));
  revealCard(dealerHand[1]);
  renderPlayerHands();
  renderHand(dealerHand, dealerHandEl, true);
  updateStatus();
  updateBankroll();
  setButtons();
  updateStrategyDisplay();

  const playerValue = getHandValue(playerHands[0].cards).total;
  const dealerValue = getHandValue(dealerHand).total;
  if (playerValue === 21 || dealerValue === 21) {
    finishRound();
  }
}

function hitPlayer() {
  if (!roundInProgress) return;
  recordPlayerAction("H");
  const activeHand = playerHands[activeHandIndex];
  activeHand.cards.push(drawCard());
  revealCard(activeHand.cards[activeHand.cards.length - 1]);
  renderPlayerHands();
  updateStatus();
  const playerValue = getHandValue(activeHand.cards).total;
  if (playerValue >= 21) {
    activeHand.isCompleted = true;
    advanceHandOrDealer();
  }
  setButtons();
  updateStrategyDisplay();
}

function standPlayer() {
  if (!roundInProgress) return;
  recordPlayerAction("S");
  const activeHand = playerHands[activeHandIndex];
  activeHand.isCompleted = true;
  advanceHandOrDealer();
  setButtons();
  updateStrategyDisplay();
}

function dealerPlay() {
  let dealerValue = getHandValue(dealerHand);
  while (
    dealerValue.total < 17 ||
    (dealerValue.total === 17 && dealerValue.isSoft && DEALER_HITS_SOFT_17)
  ) {
    dealerHand.push(drawCard());
    revealCard(dealerHand[dealerHand.length - 1]);
    dealerValue = getHandValue(dealerHand);
  }
}

function isBlackjack(hand) {
  return hand.cards.length === 2 && getHandValue(hand.cards).total === 21 && !hand.isSplitHand;
}

function resolveHandOutcome(hand, dealerValue, dealerBlackjack) {
  const playerValue = getHandValue(hand.cards).total;

  if (playerValue > 21) return { text: "Bust", payout: 0 };
  if (dealerBlackjack && !isBlackjack(hand)) return { text: "Dealer blackjack", payout: 0 };
  if (isBlackjack(hand) && dealerBlackjack) return { text: "Push (blackjack)", payout: hand.bet };
  if (isBlackjack(hand)) return { text: "Blackjack", payout: hand.bet * 2.5 };
  if (dealerValue > 21) return { text: "Win", payout: hand.bet * 2 };
  if (playerValue > dealerValue) return { text: "Win", payout: hand.bet * 2 };
  if (dealerValue > playerValue) return { text: "Lose", payout: 0 };
  return { text: "Push", payout: hand.bet };
}

function finishRound() {
  roundInProgress = false;
  const dealerValueInitial = getHandValue(dealerHand).total;
  const dealerBlackjack = dealerValueInitial === 21 && dealerHand.length === 2;
  const hasLiveHand = playerHands.some((hand) => getHandValue(hand.cards).total <= 21);
  if (hasLiveHand && !dealerBlackjack) {
    dealerPlay();
  }

  revealCard(dealerHand[0]);
  renderHand(dealerHand, dealerHandEl, false);
  updateStatus();

  const dealerValue = getHandValue(dealerHand).total;
  const results = [];
  playerHands.forEach((hand, index) => {
    const outcome = resolveHandOutcome(hand, dealerValue, dealerBlackjack);
    bankroll += outcome.payout;
    results.push(`Hand ${index + 1}: ${outcome.text}`);
  });
  resultEl.textContent = results.join(" | ");
  const roundDelta = bankroll - roundStartBankroll;
  showWinLoss(roundDelta);
  if (roundDelta > 0) {
    animateBetChips("win");
  } else if (roundDelta < 0) {
    animateBetChips("lose");
  }
  updateBankroll();
  setButtons();
  updateStrategyDisplay();
  maybeAutoDeal();
}

function updateCardsLeft() {
  cardsLeftEl.textContent = String(shoe.length);
}

function updateBankroll() {
  bankrollEl.textContent = `$${bankroll}`;
  updateRecommendedBetDisplay(lastTrueCount);
  updateProfitLoss();
}

function getTrainerSpeedMs() {
  const speed = trainerSpeedEl?.value || "medium";
  if (speed === "slow") return 700;
  if (speed === "fast") return 250;
  return 450;
}

function getRandomRank() {
  return ranks[Math.floor(Math.random() * ranks.length)];
}

function resetTrainerRound() {
  if (trainerCardsEl) trainerCardsEl.innerHTML = "";
  if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Tracking... enter your running count.";
  if (trainerActualEl) trainerActualEl.textContent = String(trainerState.runningCount);
  if (trainerGuessInputEl) trainerGuessInputEl.value = "";
  if (trainerSubmitBtn) trainerSubmitBtn.disabled = true;
  trainerState.awaitingGuess = false;
  updatePracticeTimeDisplay(0);
}

function clearTrainerCountdown() {
  if (survivalCountdownId) {
    clearInterval(survivalCountdownId);
    survivalCountdownId = null;
  }
}

function clearPracticeResetTimer() {
  if (practiceResetTimeoutId) {
    clearTimeout(practiceResetTimeoutId);
    practiceResetTimeoutId = null;
  }
}

function clearTrainerTimers() {
  if (trainerRevealTimeoutId) {
    clearTimeout(trainerRevealTimeoutId);
    trainerRevealTimeoutId = null;
  }
  clearTrainerCountdown();
  clearPracticeResetTimer();
}

function updateSurvivalDisplay() {
  if (trainerScoreEl) trainerScoreEl.textContent = String(survivalState.score);
  if (trainerRoundEl) trainerRoundEl.textContent = String(survivalState.round);
}

function updateSurvivalTimeDisplay(msRemaining) {
  if (!trainerTimeEl) return;
  const seconds = Math.max(0, msRemaining) / 1000;
  trainerTimeEl.textContent = `${seconds.toFixed(1)}s`;
}

function updatePracticeTimeDisplay(msRemaining) {
  if (!trainerPracticeTimeEl) return;
  const seconds = Math.max(0, msRemaining) / 1000;
  trainerPracticeTimeEl.textContent = `${seconds.toFixed(1)}s`;
}

function startAnswerCountdown(durationMs, updateFn, expireFn) {
  const endAt = Date.now() + durationMs;
  updateFn(durationMs);
  clearTrainerCountdown();
  survivalCountdownId = setInterval(() => {
    const remaining = endAt - Date.now();
    updateFn(remaining);
    if (remaining <= 0) {
      clearTrainerCountdown();
      expireFn();
    }
  }, 100);
}

function updateTrainerAccuracy() {
  if (!trainerAccuracyEl) return;
  const pct =
    trainerState.totalRounds > 0
      ? (trainerState.correctRounds / trainerState.totalRounds) * 100
      : 0;
  trainerAccuracyEl.textContent = `${pct.toFixed(1)}%`;
}

function startTrainerRound() {
  if (survivalState.active) return;
  if (trainerState.inProgress) return;
  trainerState.inProgress = true;
  resetTrainerRound();

  const batchSize =
    Math.floor(Math.random() * (TRAINER_MAX_BATCH - TRAINER_MIN_BATCH + 1)) + TRAINER_MIN_BATCH;
  if (trainerBatchEl) trainerBatchEl.textContent = String(batchSize);

  const speedMs = getTrainerSpeedMs();
  let revealed = 0;

  const revealNext = () => {
    if (revealed >= batchSize) {
      trainerState.inProgress = false;
      trainerState.awaitingGuess = true;
      if (trainerFeedbackEl)
        trainerFeedbackEl.textContent = "Enter your running count and submit.";
      if (trainerSubmitBtn) trainerSubmitBtn.disabled = false;
      if (trainerGuessInputEl) trainerGuessInputEl.focus();
      startAnswerCountdown(
        PRACTICE_TIME_MS,
        updatePracticeTimeDisplay,
        () => {
          trainerState.awaitingGuess = false;
          trainerState.totalRounds += 1;
          updateTrainerAccuracy();
          if (trainerSubmitBtn) trainerSubmitBtn.disabled = true;
          if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Time's up.";
          if (trainerActualEl) trainerActualEl.textContent = String(trainerState.runningCount);
          clearPracticeResetTimer();
          practiceResetTimeoutId = setTimeout(() => {
            if (!survivalState.active) startTrainerRound();
          }, 1200);
        }
      );
      return;
    }

    const rank = getRandomRank();
    const tag = getCardTag(rank);
    trainerState.runningCount += tag;

    if (trainerCardsEl) {
      const cardEl = document.createElement("div");
      cardEl.className = "trainer-card";
      cardEl.textContent = rank;
      trainerCardsEl.appendChild(cardEl);
    }

    revealed += 1;
    trainerRevealTimeoutId = setTimeout(revealNext, speedMs);
  };

  revealNext();
}

function startSurvivalCountdown() {
  survivalState.roundEndAt = Date.now() + survivalState.timeLimitMs;
  updateSurvivalTimeDisplay(survivalState.timeLimitMs);
  startAnswerCountdown(survivalState.timeLimitMs, updateSurvivalTimeDisplay, () => {
    endSurvivalRun("Time's up. Run over.");
  });
}

function startSurvivalRound() {
  if (!survivalState.active || trainerState.inProgress) return;
  trainerState.inProgress = true;
  resetTrainerRound();
  if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Tracking... stay on the running count.";
  if (trainerBatchEl) trainerBatchEl.textContent = String(survivalState.cardsPerRound);

  const speedMs = getTrainerSpeedMs();
  let revealed = 0;

  const revealNext = () => {
    if (!survivalState.active) return;
    if (revealed >= survivalState.cardsPerRound) {
      trainerState.inProgress = false;
      trainerState.awaitingGuess = true;
      if (trainerFeedbackEl)
        trainerFeedbackEl.textContent = "Enter your running count and submit.";
      if (trainerSubmitBtn) trainerSubmitBtn.disabled = false;
      if (trainerGuessInputEl) trainerGuessInputEl.focus();
      startSurvivalCountdown();
      return;
    }

    const rank = getRandomRank();
    const tag = getCardTag(rank);
    trainerState.runningCount += tag;

    if (trainerCardsEl) {
      const cardEl = document.createElement("div");
      cardEl.className = "trainer-card";
      cardEl.textContent = rank;
      trainerCardsEl.appendChild(cardEl);
    }

    revealed += 1;
    trainerRevealTimeoutId = setTimeout(revealNext, speedMs);
  };

  revealNext();
}

function startSurvivalRun() {
  clearTrainerTimers();
  trainerState.inProgress = false;
  trainerState.awaitingGuess = false;
  trainerState.runningCount = 0;
  survivalState.active = true;
  survivalState.score = 0;
  survivalState.round = 0;
  survivalState.timeLimitMs = SURVIVAL_START_TIME_MS;
  survivalState.cardsPerRound = TRAINER_MIN_BATCH;
  updateSurvivalDisplay();
  updateSurvivalTimeDisplay(survivalState.timeLimitMs);
  if (trainerStartBtn) trainerStartBtn.disabled = true;
  survivalState.round += 1;
  updateSurvivalDisplay();
  startSurvivalRound();
}

function endSurvivalRun(message) {
  if (!survivalState.active) return;
  survivalState.active = false;
  clearTrainerTimers();
  trainerState.inProgress = false;
  trainerState.awaitingGuess = false;
  if (trainerSubmitBtn) trainerSubmitBtn.disabled = true;
  if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Game Over";
  updateSurvivalTimeDisplay(0);
  if (trainerStartBtn) trainerStartBtn.disabled = false;
}

function submitTrainerGuess() {
  if (!trainerState.awaitingGuess) return;
  const guess = Number(trainerGuessInputEl?.value);
  if (!Number.isFinite(guess)) {
    if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Enter a valid number.";
    return;
  }

  const correct = guess === trainerState.runningCount;
  trainerState.totalRounds += 1;
  if (correct) trainerState.correctRounds += 1;

  if (trainerActualEl) {
    trainerActualEl.textContent = String(trainerState.runningCount);
  }

  if (survivalState.active) {
    clearTrainerTimers();
    trainerState.awaitingGuess = false;
    if (trainerSubmitBtn) trainerSubmitBtn.disabled = true;
    if (correct) {
      survivalState.score += 1;
      survivalState.timeLimitMs = Math.max(
        SURVIVAL_MIN_TIME_MS,
        survivalState.timeLimitMs - SURVIVAL_TIME_DECAY_MS
      );
      survivalState.cardsPerRound += SURVIVAL_CARDS_INCREMENT;
      survivalState.round += 1;
      updateSurvivalDisplay();
      if (trainerFeedbackEl) trainerFeedbackEl.textContent = "Correct. Next round...";
      updateTrainerAccuracy();
      setTimeout(() => startSurvivalRound(), 600);
      return;
    }

    survivalState.score -= 1;
    updateSurvivalDisplay();
    updateTrainerAccuracy();
    endSurvivalRun("Incorrect. Run over.");
    return;
  }

  clearTrainerCountdown();
  if (trainerFeedbackEl) trainerFeedbackEl.textContent = correct ? "Correct." : "Incorrect.";

  updateTrainerAccuracy();
  trainerState.awaitingGuess = false;
  if (trainerSubmitBtn) trainerSubmitBtn.disabled = true;

  if (!correct) {
    clearPracticeResetTimer();
    practiceResetTimeoutId = setTimeout(() => {
      if (!survivalState.active) startTrainerRound();
    }, 1200);
    return;
  }
}

function canDouble(hand) {
  if (!roundInProgress || !hand || hand.isCompleted) return false;
  return hand.cards.length === 2 && bankroll >= hand.bet;
}

function canSplit(hand) {
  if (!roundInProgress || !hand || hand.isCompleted) return false;
  if (playerHands.length !== 1) return false;
  if (hand.cards.length !== 2) return false;
  if (bankroll < hand.bet) return false;
  return hand.cards[0].rank === hand.cards[1].rank;
}

function doubleDown() {
  const activeHand = playerHands[activeHandIndex];
  if (!canDouble(activeHand)) return;
  recordPlayerAction("D");
  bankroll -= activeHand.bet;
  activeHand.bet *= 2;
  activeHand.cards.push(drawCard());
  revealCard(activeHand.cards[activeHand.cards.length - 1]);
  activeHand.isCompleted = true;
  renderPlayerHands();
  updateBankroll();
  advanceHandOrDealer();
  setButtons();
  updateStrategyDisplay();
}

function splitHand() {
  const activeHand = playerHands[activeHandIndex];
  if (!canSplit(activeHand)) return;
  recordPlayerAction("P");
  const [firstCard, secondCard] = activeHand.cards;
  bankroll -= activeHand.bet;
  const leftHand = {
    cards: [firstCard, drawCard()],
    bet: activeHand.bet,
    isSplitHand: true,
    isCompleted: false,
  };
  const rightHand = {
    cards: [secondCard, drawCard()],
    bet: activeHand.bet,
    isSplitHand: true,
    isCompleted: false,
  };
  revealCard(leftHand.cards[1]);
  revealCard(rightHand.cards[1]);
  playerHands = [leftHand, rightHand];
  activeHandIndex = 0;
  renderPlayerHands();
  updateBankroll();
  setButtons();
  updateStrategyDisplay();
}

function advanceHandOrDealer() {
  const nextIndex = playerHands.findIndex(
    (hand, index) => index > activeHandIndex && !hand.isCompleted
  );
  if (nextIndex !== -1) {
    activeHandIndex = nextIndex;
    renderPlayerHands();
    updateStrategyDisplay();
    return;
  }
  const remainingIndex = playerHands.findIndex((hand) => !hand.isCompleted);
  if (remainingIndex !== -1) {
    activeHandIndex = remainingIndex;
    renderPlayerHands();
    updateStrategyDisplay();
    return;
  }
  finishRound();
}

dealBtn.addEventListener("click", startRound);
hitBtn.addEventListener("click", hitPlayer);
standBtn.addEventListener("click", standPlayer);
doubleBtn.addEventListener("click", doubleDown);
splitBtn.addEventListener("click", splitHand);
resetShoeBtn.addEventListener("click", () => {
  buildShoe();
  resetMoveStats();
  resetRound();
});

function setBetAmount(amount) {
  if (!betInputEl) return;
  const clamped = clampBet(amount);
  betInputEl.value = String(clamped);
}

function getAutoBetAmount() {
  const fallback = Number(betInputEl?.value) || 0;
  return lastBet > 0 ? lastBet : fallback;
}

function clearAutoDealTimer() {
  if (autoDealTimeoutId) {
    clearTimeout(autoDealTimeoutId);
    autoDealTimeoutId = null;
  }
}

function maybeAutoDeal() {
  clearAutoDealTimer();
  if (!autoDealToggle || !autoDealToggle.checked) return;
  const amount = getAutoBetAmount();
  if (amount <= 0 || amount > bankroll) return;
  autoDealTimeoutId = setTimeout(() => {
    setBetAmount(amount);
    startRound();
  }, 1800);
}

function showWinLoss(delta) {
  if (!winLossFloatEl) return;
  winLossFloatEl.className = "winloss-float";
  if (!delta) {
    winLossFloatEl.textContent = "";
    return;
  }
  const sign = delta > 0 ? "+" : "-";
  winLossFloatEl.textContent = `${sign}$${Math.abs(Math.round(delta))}`;
  winLossFloatEl.classList.add(delta > 0 ? "win" : "loss", "show");
  setTimeout(() => {
    if (winLossFloatEl) winLossFloatEl.classList.remove("show");
  }, 1200);
}

function clearBetChips() {
  if (!betChipsEl) return;
  betChipsEl.className = "bet-chips";
  betChipsEl.innerHTML = "";
}

function renderBetChips(amount) {
  if (!betChipsEl) return;
  betChipsEl.className = "bet-chips";
  betChipsEl.innerHTML = "";
  const chipValues = [100, 50, 25, 10, 5];
  let remaining = amount;
  chipValues.forEach((value) => {
    const count = Math.floor(remaining / value);
    remaining -= count * value;
    for (let i = 0; i < count; i += 1) {
      const chip = document.createElement("div");
      chip.className = "chip-token";
      chip.dataset.value = String(value);
      chip.setAttribute("aria-label", `$${value} chip`);
      chip.textContent = `$${value}`;
      betChipsEl.appendChild(chip);
    }
  });
  if (betChipsEl.children.length === 0) {
    const chip = document.createElement("div");
    chip.className = "chip-token";
    chip.dataset.value = String(amount);
    chip.setAttribute("aria-label", `$${amount} chip`);
    chip.textContent = `$${amount}`;
    betChipsEl.appendChild(chip);
  }
}

function animateBetChips(state) {
  if (!betChipsEl) return;
  betChipsEl.classList.remove("place", "win", "lose");
  void betChipsEl.offsetWidth;
  betChipsEl.classList.add(state);
  if (state !== "place") {
    setTimeout(() => {
      if (betChipsEl) betChipsEl.classList.remove(state);
    }, 1200);
  }
}

if (quickBetChips.length > 0) {
  quickBetChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const value = Number(chip.dataset.bet);
      if (Number.isFinite(value)) {
        setBetAmount(value);
      }
    });
  });
}

if (rebetBtn) {
  rebetBtn.addEventListener("click", () => {
    if (roundInProgress) return;
    const amount = getAutoBetAmount();
    setBetAmount(amount);
    startRound();
  });
}

if (bankrollSetBtn) {
  bankrollSetBtn.addEventListener("click", () => {
    setBankroll(bankrollInputEl?.value);
  });
}

if (trainerStartBtn) {
  trainerStartBtn.addEventListener("click", () => {
    const mode = trainerModeEl?.value || "practice";
    if (mode === "survival") {
      startSurvivalRun();
    } else {
      startTrainerRound();
    }
  });
}

function updateTrainerModeDisplay() {
  const mode = trainerModeEl?.value || "practice";
  if (trainerPracticeStatsEl) {
    trainerPracticeStatsEl.style.display = mode === "practice" ? "inline-flex" : "none";
  }
  if (trainerSurvivalPanelEl) {
    trainerSurvivalPanelEl.style.display = mode === "survival" ? "grid" : "none";
  }
}

if (trainerModeEl) {
  trainerModeEl.addEventListener("change", updateTrainerModeDisplay);
}

if (trainerSubmitBtn) {
  trainerSubmitBtn.addEventListener("click", submitTrainerGuess);
}

if (screenBlackjackBtn && screenTrainerBtn && blackjackScreenEl && trainerScreenEl) {
  const setActiveScreen = (screen) => {
    const isBlackjack = screen === "blackjack";
    blackjackScreenEl.classList.toggle("active", isBlackjack);
    trainerScreenEl.classList.toggle("active", !isBlackjack);
    screenBlackjackBtn.classList.toggle("active", isBlackjack);
    screenTrainerBtn.classList.toggle("active", !isBlackjack);
  };

  screenBlackjackBtn.addEventListener("click", () => setActiveScreen("blackjack"));
  screenTrainerBtn.addEventListener("click", () => setActiveScreen("trainer"));
}

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
  const key = event.key.toLowerCase();
  if (key === "d") {
    if (!roundInProgress) startRound();
  } else if (key === "h") {
    hitPlayer();
  } else if (key === "s") {
    standPlayer();
  } else if (key === "b") {
    doubleDown();
  } else if (key === "x") {
    splitHand();
  } else if (key === "r") {
    buildShoe();
    resetMoveStats();
    resetRound();
  } else if (key === "e") {
    if (rebetBtn) rebetBtn.click();
  }
});

resetMoveStats();
buildShoe();
resetRound();
updateTrainerAccuracy();
updateTrainerModeDisplay();
