
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // AUDIO SETTINGS
    // =====================================

    let audioContext;
    let soundEnabled = true;
    let musicWanted = true;
    let welcomePlayed = false;

    const soundButton = document.getElementById("sound-toggle");
    const musicButton = document.getElementById("music-toggle");
    const music = document.getElementById("background-music");

    // Initialize sound effects
    function initializeAudio() {
        if (!audioContext) {
            const AudioContext =
                window.AudioContext || window.webkitAudioContext;

            if (!AudioContext) return;

            audioContext = new AudioContext();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }
    }

    // Play individual sound effects
    function playTone(frequency, duration, volume = 0.04) {
        if (!soundEnabled) return;

        initializeAudio();

        if (!audioContext) return;

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    }

    // Welcome sound
    function welcomeSound() {
        if (welcomePlayed || !soundEnabled) return;

        welcomePlayed = true;

        playTone(523, 0.15);

        setTimeout(() => {
            playTone(659, 0.15);
        }, 160);
    }

    // Other sound effects
    function clickSound() {
        playTone(620, 0.10, 0.07);

        setTimeout(() => {
            playTone(820, 0.09, 0.05);
        }, 45);
    }

    function closeSound() {
        playTone(500, 0.14, 0.06);
    }

    function hoverSound() {
        playTone(900, 0.05, 0.025);
    }

    // =====================================
    // BUTTON UPDATES
    // =====================================

    function updateSoundButton() {
        if (!soundButton) return;

        soundButton.textContent = soundEnabled
            ? "🔊 Sound On"
            : "🔇 Sound Off";

        soundButton.setAttribute("aria-pressed", String(soundEnabled));
    }

    function updateMusicButton() {
        if (!musicButton) return;

        musicButton.textContent = musicWanted
            ? "🎵 Music On"
            : "🎵 Music Off";

        musicButton.setAttribute("aria-pressed", String(musicWanted));
    }

    // =====================================
    // BACKGROUND MUSIC
    // =====================================

    async function startMusic() {
        if (!music || !musicWanted || !soundEnabled) return;

        try {
            await music.play();
        } catch (error) {
            console.log("Browser waiting for music permission:", error);
        }
    }

    if (music) {
        music.volume = 0.50;
        music.loop = true;

        // Try autoplay when the website loads
        startMusic();

        // Browser may block autoplay.
        // Retry on the visitor's first interaction.
        const enableFirstInteraction = () => {
            initializeAudio();

            if (musicWanted && soundEnabled && music.paused) {
                startMusic();
            }

            welcomeSound();
        };

        document.addEventListener(
            "pointerdown",
            enableFirstInteraction,
            { once: true }
        );

        document.addEventListener(
            "keydown",
            enableFirstInteraction,
            { once: true }
        );
    }

    // =====================================
    // SOUND ON / OFF
    // =====================================

    if (soundButton) {
        soundButton.addEventListener("click", () => {

            soundEnabled = !soundEnabled;

            if (!soundEnabled) {
                if (music) music.pause();
            } else {
                initializeAudio();

                // Resume music if it was wanted
                startMusic();
                welcomeSound();
            }

            updateSoundButton();
            updateMusicButton();
        });
    }

    // =====================================
    // MUSIC ON / OFF
    // =====================================

    if (musicButton && music) {
        musicButton.addEventListener("click", async () => {

            if (!musicWanted) {

                musicWanted = true;
                soundEnabled = true;

                updateSoundButton();
                updateMusicButton();

                await startMusic();

            } else {

                musicWanted = false;
                music.pause();

                updateMusicButton();
            }
        });
    }

    updateSoundButton();
    updateMusicButton();

    // =====================================
    // PORTFOLIO DASHBOARD
    // =====================================

    const cards = [
        ...document.querySelectorAll(".explore-card")
    ];

    const panels = [
        ...document.querySelectorAll(".panel")
    ];

    const closeButtons =
        document.querySelectorAll(".close-panel");

    const dashboard = document.querySelector(".dashboard");
    const header = document.querySelector(".game-header");
    const footer = document.querySelector(".game-footer");

    let selectedIndex = 0;

    // Open panel
    function openPanel(panelId) {

        const panel = document.getElementById(panelId);

        if (!panel) return;

        clickSound();

        panels.forEach(p => {
            p.classList.remove("active");
            p.setAttribute("aria-hidden", "true");
        });

        panel.classList.add("active");
        panel.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";

        if (dashboard) {
            dashboard.setAttribute("aria-hidden", "true");
        }

        if (header) {
            header.setAttribute("aria-hidden", "true");
        }

        if (footer) {
            footer.setAttribute("aria-hidden", "true");
        }

        panel.querySelector(".close-panel")?.focus();
    }

    // Close panel
    function closePanel() {

        closeSound();

        panels.forEach(p => {
            p.classList.remove("active");
            p.setAttribute("aria-hidden", "true");
        });

        document.body.style.overflow = "";

        if (dashboard) {
            dashboard.setAttribute("aria-hidden", "false");
        }

        if (header) {
            header.setAttribute("aria-hidden", "false");
        }

        if (footer) {
            footer.setAttribute("aria-hidden", "false");
        }

        cards[selectedIndex]?.focus();
    }

    // Dashboard card interactions
    cards.forEach((card, index) => {

        card.addEventListener("click", () => {
            selectedIndex = index;
            openPanel(card.dataset.panel);
        });

        card.addEventListener("mouseenter", hoverSound);
    });

    // Close buttons
    closeButtons.forEach(button => {
        button.addEventListener("click", closePanel);
    });

    // =====================================
    // KEYBOARD NAVIGATION
    // =====================================

    document.addEventListener("keydown", event => {

        const activePanel = document.querySelector(".panel.active");

        if (event.key === "Escape" && activePanel) {
            closePanel();
            return;
        }

        if (activePanel || cards.length === 0) return;

        if (event.key === "ArrowRight") {
            event.preventDefault();

            selectedIndex =
                (selectedIndex + 1) % cards.length;

            cards[selectedIndex].focus();
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();

            selectedIndex =
                (selectedIndex - 1 + cards.length) % cards.length;

            cards[selectedIndex].focus();
        }
    });

});
