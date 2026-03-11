/**
 * המרגל (Spyfall) — Main game logic
 * 
 * Flow: Title → Setup → Card Reveal → Game Start → Results
 */

(() => {
    'use strict';

    // ===== Game State =====
    const state = {
        playerCount: 4,
        playerNames: [],
        secretLocation: null,
        spyIndex: -1,
        firstPlayerIndex: -1,
        currentRevealIndex: 0,
        hasRevealed: false,
        isTransitioning: false
    };

    // ===== DOM Elements =====
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    // Screens
    const screens = {
        title: $('#screen-title'),
        setup: $('#screen-setup'),
        reveal: $('#screen-reveal'),
        gamestart: $('#screen-gamestart'),
        results: $('#screen-results')
    };

    // ===== Screen Management =====
    function showScreen(name) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[name].classList.add('active');
        window.scrollTo(0, 0);
    }


    // ===== Setup Screen =====
    function renderSetup() {
        renderPlayerCount();
        renderPlayerNames();
    }

    function renderPlayerCount() {
        $('#player-count').textContent = state.playerCount;
    }

    function renderPlayerNames() {
        const container = $('#player-names-container');
        container.innerHTML = '';
        for (let i = 0; i < state.playerCount; i++) {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'player-name-input';
            input.placeholder = `שחקן ${i + 1}`;
            input.value = state.playerNames[i] || '';
            input.dataset.index = i;
            input.addEventListener('input', (e) => {
                state.playerNames[parseInt(e.target.dataset.index)] = e.target.value.trim();
            });
            container.appendChild(input);
        }
    }

    // Player count controls
    $('#btn-increase').addEventListener('click', () => {
        if (state.playerCount < 20) {
            state.playerCount++;
            renderPlayerCount();
            renderPlayerNames();
        }
    });

    $('#btn-decrease').addEventListener('click', () => {
        if (state.playerCount > 3) {
            state.playerCount--;
            state.playerNames = state.playerNames.slice(0, state.playerCount);
            renderPlayerCount();
            renderPlayerNames();
        }
    });

    // Begin game
    $('#btn-begin').addEventListener('click', () => {
        startGame();
    });

    // ===== Game Initialization =====
    function startGame() {
        // Fill in default names for empty slots
        for (let i = 0; i < state.playerCount; i++) {
            if (!state.playerNames[i]) {
                state.playerNames[i] = `שחקן ${i + 1}`;
            }
        }

        // Pick random location
        state.secretLocation = LocationsManager.getRandomLocation();
        if (!state.secretLocation) {
            alert('לא נמצאו מקומות');
            return;
        }

        // Pick random spy
        state.spyIndex = Math.floor(Math.random() * state.playerCount);

        // Pick random first player
        state.firstPlayerIndex = Math.floor(Math.random() * state.playerCount);

        // Start reveal phase
        state.currentRevealIndex = 0;
        state.hasRevealed = false;
        state.isTransitioning = false;
        showScreen('reveal');
        renderReveal();
    }

    // ===== Card Reveal Phase =====
    function renderReveal() {
        const card = $('#reveal-card');
        const playerName = state.playerNames[state.currentRevealIndex];
        const nextBtn = $('#btn-next-player');

        // Reset card to front (not flipped)
        card.classList.remove('flipped');
        state.hasRevealed = false;
        nextBtn.classList.add('hidden');

        // Player name on front
        $('#reveal-player-name').textContent = playerName;

        // Progress
        $('#reveal-progress-text').textContent = `${state.currentRevealIndex + 1} מתוך ${state.playerCount}`;
        $('#reveal-progress-bar').style.width = `${((state.currentRevealIndex + 1) / state.playerCount) * 100}%`;

        // Prepare back content
        const contentDiv = $('#reveal-content');
        if (state.currentRevealIndex === state.spyIndex) {
            // Spy sees only that they are the spy
            contentDiv.innerHTML = `
                <div class="reveal-spy-icon">🕵️</div>
                <div class="reveal-spy-label">אתה המרגל!</div>
            `;
        } else {
            // Regular player sees the location
            contentDiv.innerHTML = `
                <div class="reveal-role">המקום:</div>
                <div class="reveal-location">${state.secretLocation}</div>
            `;
        }

        // Remove transitioning state after brief delay
        if (state.isTransitioning) {
            setTimeout(() => {
                state.isTransitioning = false;
            }, 100);
        }
    }

    // Press-and-hold to reveal: flip on press, unflip on release
    const revealCard = $('#reveal-card');
    let revealTimer = null;

    function flipCard() {
        if (state.isTransitioning) return;
        revealCard.classList.add('flipped');
        state.hasRevealed = true;
        
        if (!revealTimer) {
            revealTimer = setTimeout(() => {
                if (revealCard.classList.contains('flipped')) {
                    $('#btn-next-player').classList.remove('hidden');
                }
                revealTimer = null;
            }, 500);
        }
    }

    function unflipCard() {
        revealCard.classList.remove('flipped');
        if (revealTimer) {
            clearTimeout(revealTimer);
            revealTimer = null;
        }
    }

    // Mouse events
    revealCard.addEventListener('mousedown', () => {
        flipCard();
    });
    revealCard.addEventListener('mouseup', unflipCard);
    revealCard.addEventListener('mouseleave', unflipCard);

    // Touch events
    revealCard.addEventListener('touchstart', (e) => {
        e.preventDefault();
        flipCard();
    });
    revealCard.addEventListener('touchend', (e) => {
        e.preventDefault();
        unflipCard();
    });
    revealCard.addEventListener('touchcancel', unflipCard);

    // "Next player" button
    $('#btn-next-player').addEventListener('click', (e) => {
        e.stopPropagation();
        state.currentRevealIndex++;
        state.isTransitioning = true;

        if (state.currentRevealIndex >= state.playerCount) {
            // All players have seen — go to game start
            showScreen('gamestart');
            renderGameStart();
        } else {
            // Brief blank transition to prevent content flash
            const contentDiv = $('#reveal-content');
            contentDiv.innerHTML = '';
            revealCard.classList.remove('flipped');

            setTimeout(() => {
                renderReveal();
            }, 50);
        }
    });

    // ===== Game Start Screen =====
    function renderGameStart() {
        $('#first-player-name').textContent = state.playerNames[state.firstPlayerIndex];
        $('#info-players').textContent = `${state.playerCount} שחקנים`;
    }

    // Reveal spy button
    $('#btn-reveal-spy').addEventListener('click', () => {
        showScreen('results');
        renderResults();
    });

    // ===== Results Screen =====
    function renderResults() {
        $('#results-spy').textContent = state.playerNames[state.spyIndex];
        $('#results-location').textContent = state.secretLocation;
    }

    // Play again (same settings, new location)
    $('#btn-play-again').addEventListener('click', () => {
        startGame();
    });

    // New game (back to setup)
    $('#btn-new-game').addEventListener('click', () => {
        state.secretLocation = null;
        state.spyIndex = -1;
        state.firstPlayerIndex = -1;
        state.currentRevealIndex = 0;
        state.hasRevealed = false;
        state.isTransitioning = false;
        showScreen('setup');
        renderSetup();
    });

    // ===== Initialization =====
    async function init() {
        await LocationsManager.loadLocations();
        console.log(`Loaded ${LocationsManager.getLocations().length} locations`);

        setTimeout(() => {
            const titleScreen = $('#screen-title');
            titleScreen.style.transition = 'opacity 0.8s ease';
            titleScreen.style.opacity = '0';
            setTimeout(() => {
                showScreen('setup');
                renderSetup();
                titleScreen.style.opacity = '1';
                titleScreen.style.transition = '';
            }, 800);
        }, 2500);
    }

    init();
})();
