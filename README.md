# Universal AI Voice Bridge 🎙️

**Universal AI Voice Bridge** is a powerful Chrome Extension that adds seamless voice input capabilities to the world's leading AI platforms: **ChatGPT**, **Claude**, and **Google Gemini**.

Instead of relying on unstable dictation APIs, this extension records your voice locally and attaches the audio file directly to the chat input, ensuring high-quality recognition and compatibility.

## 🚀 Features

- **Multi-Platform Support**: Works instantly on:
    - [ChatGPT](https://chatgpt.com/)
    - [Claude](https://claude.ai/)
    - [Google Gemini](https://gemini.google.com/)
- **Smart Upload Strategy**: Automatically switches between file input, drop events, and clipboard pasting to ensure compatibility with each platform.
- **Combo Injection**: Optionally inject a pre-defined text prompt (e.g., "Summarize this audio") along with your voice note.
- **Premium UI**: Minimalist floating button that expands on hover. Includes status indicators and error feedback.
- **Robust & Safe**:
    - Automatic stop after 10 minutes to prevent memory leaks.
    - Local processing only – your voice data never leaves your browser.

## 📦 Installation

### From Chrome Web Store
*(Link coming soon after review)*

### Manual Installation (Developer Mode)
1. Clone this repository or download the ZIP.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top right corner.
4. Click **Load unpacked**.
5. Select the folder containing `manifest.json` from this project.

## 🛠️ Usage

1. Open any supported AI chat page (Gemini, ChatGPT, or Claude).
2. Look for the **Floating Microphone Icon** on the bottom right.
3. **Click to Record**. The button will turn red.
4. **Click again to Stop**. The extension will automatically process the audio and attach it to the chat input.
5. (Optional) Configure "Combo Mode" in the extension popup to auto-insert a text prompt.

## 🧪 Development

This project includes a test suite using Jest and JSDOM to ensure logic stability.

```bash
# Install dependencies
npm install

# Run tests
npm test
```

## ⚠️ Disclaimer

This is an unofficial extension. It is not affiliated with, endorsed by, or sponsored by Google, OpenAI, or Anthropic. All trademarks belong to their respective owners.

## 📄 License

[MIT License](LICENSE)
