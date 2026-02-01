document.addEventListener('DOMContentLoaded', () => {
    const attachBtn = document.querySelector('[data-mode="attach"]');
    const comboBtn = document.querySelector('[data-mode="combo"]');
    const comboSettings = document.getElementById('combo-settings');
    const promptArea = document.getElementById('prompt-area');
    const saveBtn = document.getElementById('save-btn');
    const statusMsg = document.getElementById('status-msg');

    let currentMode = 'attach';

    // Load Settings
    chrome.storage.local.get(['mode', 'prompt'], (result) => {
        if (result.mode) {
            setMode(result.mode);
        }
        if (result.prompt) {
            promptArea.value = result.prompt;
        }
    });

    // UI Logic
    attachBtn.addEventListener('click', () => setMode('attach'));
    comboBtn.addEventListener('click', () => setMode('combo'));

    function setMode(mode) {
        currentMode = mode;
        if (mode === 'attach') {
            attachBtn.classList.add('active');
            comboBtn.classList.remove('active');
            comboSettings.style.display = 'none';
        } else {
            attachBtn.classList.remove('active');
            comboBtn.classList.add('active');
            comboSettings.style.display = 'block';
        }
    }

    // Save Logic
    saveBtn.addEventListener('click', () => {
        const prompt = promptArea.value;
        chrome.storage.local.set({
            mode: currentMode,
            prompt: prompt
        }, () => {
            statusMsg.innerText = 'Settings Saved!';
            setTimeout(() => statusMsg.innerText = '', 2000);
        });
    });
});
