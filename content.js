/* content.js - Universal AI Voice Bridge v2.12 (Robust Error Handling) */
// Universal AI Voice Bridge Loaded

let mediaRecorder;
let audioChunks = [];
let isRecording = false;
let autoStopTimer = null;
const MAX_RECORDING_TIME_MS = 10 * 60 * 1000; // 10 minutes safety limit

// --- Platform Detection ---
const getPlatform = (targetHost = window.location.hostname) => {
    if (targetHost.includes('gemini.google.com')) return 'gemini';
    if (targetHost.includes('chatgpt.com')) return 'chatgpt';
    if (targetHost.includes('claude.ai')) return 'claude';
    return 'unknown';
};

const platform = getPlatform();

// --- UI Injection ---
function init() {
    if (document.getElementById('uavb-floating-btn')) return;

    const btn = document.createElement('div');
    btn.id = 'uavb-floating-btn';
    btn.innerHTML = `
        <div id="uavb-icon">
            <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
        </div>
        <div id="uavb-status-text">Click to Record</div>
    `;
    document.body.appendChild(btn);

    btn.addEventListener('click', toggleRecording);
    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.code === 'KeyV') toggleRecording();
    });
}

// --- Logic ---

async function toggleRecording() {
    if (!isRecording) await startRecording();
    else await stopRecording();
}

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const track = stream.getAudioTracks()[0];
        const micLabel = track.label || "Default Mic";

        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };

        mediaRecorder.onstop = async () => {
            track.stop();
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            await processRecording(audioBlob);
        };

        // Error handling for OS level interruptions
        mediaRecorder.onerror = (e) => {
            console.error("MediaRecorder Error:", e);
            showError("Recording Failed");
            stopRecording(true); // force stop
        };

        mediaRecorder.start();
        isRecording = true;
        updateUI(true, micLabel);

        // Safety Watchdog
        autoStopTimer = setTimeout(() => {
            if (isRecording) {
                stopRecording();
                showError("Time Limit Reached");
            }
        }, MAX_RECORDING_TIME_MS);

    } catch (err) {
        console.error("Mic error:", err);
        showError("Mic Access Denied");
    }
}

function stopRecording(force = false) {
    if (autoStopTimer) clearTimeout(autoStopTimer);

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
    }

    isRecording = false;
    updateUI(false);
}

function updateUI(recording, micLabel = "") {
    const iconContainer = document.getElementById('uavb-icon');
    const text = document.getElementById('uavb-status-text');
    const container = document.getElementById('uavb-floating-btn');

    if (!container) return;

    if (recording) {
        container.classList.add('recording');
        container.classList.remove('error'); // Clear error state
        iconContainer.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M6 6h12v12H6z"/>
            </svg>
        `;
        text.innerText = `On Air: ${micLabel}`;
    } else {
        container.classList.remove('recording');
        iconContainer.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24" fill="currentColor">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z"/>
                <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z"/>
            </svg>
        `;
        text.innerText = 'Processing...';
    }
}

async function processRecording(blob) {
    if (blob.size < 1000) {
        showError('Audio too short');
        return;
    }

    let audioFile;
    if (platform === 'chatgpt') {
        const filename = `voice_note_${Date.now()}.webm`;
        audioFile = new File([blob], filename, { type: 'audio/webm' });
    } else {
        const filename = `voice_note_${Date.now()}.wav`;
        audioFile = new File([blob], filename, { type: 'audio/wav' });
    }

    const attached = await attachFileToEditor(audioFile);

    if (typeof chrome !== 'undefined' && chrome.storage) {
        const settings = await chrome.storage.local.get(['mode', 'prompt']);
        const mode = settings.mode || 'attach';
        const promptText = settings.prompt || '';

        if (attached) {
            showStatus('Attached!');
            if (mode === 'combo' && promptText) {
                setTimeout(() => {
                    injectTextToEditor(promptText);
                    showStatus('Attached + Prompt');
                }, 500);
            } else {
                setTimeout(() => showStatus('Click to Record'), 3000);
            }
        } else {
            showError('Editor Not Found');
        }
    } else {
        if (attached) showStatus('Attached!');
    }
}

function getTargetEditor() {
    if (platform === 'chatgpt') return document.querySelector('#prompt-textarea');
    return document.querySelector('div[contenteditable="true"]');
}

async function attachFileToEditor(file) {
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);

    if (platform === 'chatgpt') {
        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) {
            fileInput.files = dataTransfer.files;
            fileInput.dispatchEvent(new Event('change', { bubbles: true }));
            fileInput.dispatchEvent(new Event('input', { bubbles: true }));
            return true;
        } else {
            return false;
        }

    } else {
        const editor = getTargetEditor();
        if (!editor) return false;

        editor.focus();
        const pasteEvent = new ClipboardEvent('paste', {
            bubbles: true,
            cancelable: true,
            clipboardData: dataTransfer
        });
        editor.dispatchEvent(pasteEvent);
        return true;
    }
}

function injectTextToEditor(text) {
    const editor = getTargetEditor();
    if (!editor) return;

    if (platform === 'chatgpt') editor.innerHTML = `<p>${text}</p>`;
    else editor.innerText += `\n${text}`;

    editor.dispatchEvent(new Event('input', { bubbles: true }));
}

function showStatus(msg) {
    const text = document.getElementById('uavb-status-text');
    const container = document.getElementById('uavb-floating-btn');
    if (text) text.innerText = msg;
    if (container) container.classList.remove('error');
}

function showError(msg) {
    const text = document.getElementById('uavb-status-text');
    const container = document.getElementById('uavb-floating-btn');
    if (text) text.innerText = msg;
    if (container) container.classList.add('error');

    // Auto reset after 3s
    setTimeout(() => {
        if (!isRecording) showStatus('Click to Record');
    }, 3000);
}

// === Export for Testing ===
if (typeof module !== 'undefined') {
    module.exports = { init, getPlatform, updateUI, processRecording };
} else {
    init();
}
