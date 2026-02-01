/**
 * @jest-environment jsdom
 */

// Simple mock for JSDOM location if needed, 
// but now we inject hostname directly into getPlatform.
if (!window.location) {
    window.location = { hostname: 'localhost' };
}

const { getPlatform, updateUI } = require('./content');

describe('Universal AI Voice Bridge - Content Script', () => {

    beforeEach(() => {
        // Reset DOM before each test
        document.body.innerHTML = `
            <div id="uavb-floating-btn">
                <div id="uavb-icon"></div>
                <div id="uavb-status-text"></div>
            </div>
        `;
    });

    test('getPlatform detects Gemini', () => {
        expect(getPlatform('gemini.google.com')).toBe('gemini');
    });

    test('getPlatform detects ChatGPT', () => {
        expect(getPlatform('chatgpt.com')).toBe('chatgpt');
    });

    test('getPlatform detects Claude', () => {
        expect(getPlatform('claude.ai')).toBe('claude');
    });

    test('getPlatform returns unknown for others', () => {
        expect(getPlatform('example.com')).toBe('unknown');
    });

    test('updateUI updates status to Recording', () => {
        // Simulate Recording Start
        updateUI(true, 'Test Mic');

        const btn = document.getElementById('uavb-floating-btn');
        const text = document.getElementById('uavb-status-text');

        expect(btn.classList.contains('recording')).toBe(true);
        expect(text.innerText).toBe('On Air: Test Mic');
    });

    test('updateUI updates status to Processing/Idle', () => {
        // Simulate Recording Stop
        updateUI(false);

        const btn = document.getElementById('uavb-floating-btn');
        const text = document.getElementById('uavb-status-text');

        expect(btn.classList.contains('recording')).toBe(false);
        expect(text.innerText).toBe('Processing...');
    });
});
