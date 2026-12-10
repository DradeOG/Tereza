document.addEventListener("DOMContentLoaded", () => {
    const ambientLayer = document.getElementById("ambient-layer");
    const gameScreen = document.getElementById("game-screen");
    const heartScreen = document.getElementById("heart-screen");
    const letterOverlay = document.getElementById("letter-overlay");

    const memoryGrid = document.getElementById("memory-grid");
    const pairsCountEl = document.getElementById("pairs-count");
    const movesCountEl = document.getElementById("moves-count");

    const heartTrigger = document.getElementById("heart-trigger");
    const replayGameBtn = document.getElementById("replay-game-btn");
    const closeLetterBtn = document.getElementById("close-letter-btn");
    const hugBtn = document.getElementById("hug-btn");
    const hugCounterEl = document.getElementById("hug-counter");
    const cornerFlowers = document.querySelectorAll(".corner-flower");

    const SYMBOLS = ["🌻", "💙", "🦋", "🌙", "✨", "💌"];

    let flippedCards = [];
    let matchedPairs = 0;
    let moves = 0;
    let lockBoard = false;
    let hugCount = 0;

    // 1. Cria estrelas e pétalas no fundo
    function initAmbientBackground() {
        for (let i = 0; i < 32; i++) {
            const star = document.createElement("span");
            star.className = "star-particle";
            const size = Math.random() * 3 + 1.5;
            star.style.width = `${size}px`;
            star.style.height = `${size}px`;
            star.style.left = `${Math.random() * 100}%`;
            star.style.top = `${Math.random() * 100}%`;
            star.style.setProperty("--dur", `${2 + Math.random() * 3}s`);
            ambientLayer.appendChild(star);
        }

        const petals = ["🌻", "✨", "💙"];
        for (let i = 0; i < 12; i++) {
            const petal = document.createElement("span");
            petal.className = "petal-particle";
            petal.textContent = petals[i % petals.length];
            petal.style.left = `${Math.random() * 96}%`;
            petal.style.setProperty("--fall-dur", `${8 + Math.random() * 7}s`);
            petal.style.animationDelay = `${Math.random() * 8}s`;
            ambientLayer.appendChild(petal);
        }
    }

    // 2. Efeito de chuva de corações e girassóis
    function spawnCelebration(count = 14) {
        const icons = ["💙", "🌻", "✨", "💛", "🦋"];
        for (let i = 0; i < count; i++) {
            const item = document.createElement("span");
            item.className = "floating-burst";
            item.textContent = icons[Math.floor(Math.random() * icons.length)];
            item.style.left = `${5 + Math.random() * 90}vw`;
            item.style.animationDuration = `${1.9 + Math.random() * 1.1}s`;
            item.style.animationDelay = `${Math.random() * 0.35}s`;
            document.body.appendChild(item);

            item.addEventListener("animationend", () => item.remove());
        }
    }

    // 3. Embaralhamento Fisher-Yates
    function shuffle(array) {
        const copy = [...array];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    // 4. Monta e reinicia o Jogo da Memória
    function setupMemoryGame() {
        memoryGrid.innerHTML = "";
        flippedCards = [];
        matchedPairs = 0;
        moves = 0;
        lockBoard = false;

        pairsCountEl.textContent = "0";
        movesCountEl.textContent = "0";

        const deck = shuffle([...SYMBOLS, ...SYMBOLS]);

        deck.forEach((symbol) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "memory-card";
            card.dataset.symbol = symbol;
            card.setAttribute("aria-label", "Carta virada para baixo");

            card.innerHTML = `
                <span class="card-face card-back">✦</span>
                <span class="card-face card-front">${symbol}</span>
            `;

            card.addEventListener("click", () => handleCardFlip(card));
            memoryGrid.appendChild(card);
        });
    }

    function handleCardFlip(card) {
        if (lockBoard) return;
        if (card.classList.contains("flipped") || card.classList.contains("matched")) return;

        card.classList.add("flipped");
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            moves++;
            movesCountEl.textContent = String(moves);
            checkForMatch();
        }
    }

    function checkForMatch() {
        const [first, second] = flippedCards;
        const isMatch = first.dataset.symbol === second.dataset.symbol;

        if (isMatch) {
            first.classList.add("matched");
            second.classList.add("matched");
            flippedCards = [];
            matchedPairs++;
            pairsCountEl.textContent = String(matchedPairs);

            if (matchedPairs === SYMBOLS.length) {
                setTimeout(unlockHeartStage, 650);
            }
        } else {
            lockBoard = true;
            setTimeout(() => {
                first.classList.remove("flipped");
                second.classList.remove("flipped");
                flippedCards = [];
                lockBoard = false;
            }, 780);
        }
    }

    function unlockHeartStage() {
        spawnCelebration(22);
        gameScreen.classList.add("hidden");
        heartScreen.classList.remove("hidden");
    }

    // 5. Interações do Coração e da Carta
    heartTrigger.addEventListener("click", () => {
        letterOverlay.classList.remove("hidden");
        spawnCelebration(14);
    });

    closeLetterBtn.addEventListener("click", () => {
        letterOverlay.classList.add("hidden");
    });

    letterOverlay.addEventListener("click", (event) => {
        if (event.target === letterOverlay) {
            letterOverlay.classList.add("hidden");
        }
    });

    hugBtn.addEventListener("click", () => {
        hugCount++;
        hugCounterEl.textContent = String(hugCount);
        spawnCelebration(12);
    });

    cornerFlowers.forEach((flower) => {
        flower.addEventListener("click", () => {
            flower.classList.remove("spin");
            void flower.offsetWidth; // Reinicia animação
            flower.classList.add("spin");
            spawnCelebration(6);
        });
    });

    replayGameBtn.addEventListener("click", () => {
        heartScreen.classList.add("hidden");
        gameScreen.classList.remove("hidden");
        setupMemoryGame();
    });

    // Inicialização
    initAmbientBackground();
    setupMemoryGame();
});