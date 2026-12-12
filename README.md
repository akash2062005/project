# NOVA — Personal Assistant Web Edition

A responsive, dependency-free HTML/CSS/JavaScript upgrade inspired by the uploaded Python AI Voice Assistant project. The original Python prototype is preserved in `original_python_version/`.


## Features
- Dashboard with live clock/date and task/notes statistics
- Browser voice input (Web Speech API; available in supported browsers, typically Chrome)
- Speech output using browser speech synthesis
- Built-in command replies: greeting, time/date, open Google/YouTube, web search, help, joke, and simple arithmetic
- Tasks with completion and delete controls
- Notes saved in local browser storage
- Focus timer with 25-minute, 5-minute, and 15-minute presets
- Dark/light appearance toggle
- Responsive layout for mobile and desktop
- No external JavaScript libraries or API keys required

> This web edition is a local command-based assistant demo, not a generative AI chatbot. Browser voice recognition support can vary. Notes and tasks stay in the browser's local storage on that device/browser.


## Run (Windows, easiest)
1. Extract the `NOVA_AI_Assistant.zip` archive.
2. Open the extracted folder `NOVA_AI_Assistant` in VS Code.
3. Open the VS Code Terminal (`Terminal > New Terminal`).
4. Run:

   ```powershell
   python -m http.server 8000
   ```
5. In Chrome, visit:

   ```text
   http://localhost:8000
   ```
6. Allow microphone access if prompted. Click the microphone button to speak.
7. To stop the server, focus the terminal and press `Ctrl + C`.

If Python is installed via the Windows launcher, this alternative works too:

```powershell
py -m http.server 8000
```

## Try commands
- `hello` / `vanakkam`
- `what time is it?`
- `what is today's date?`
- `open Google`
- `open YouTube`
- `search Java tutorials`
- `calculate 45 * 2`
- `add task study Java`
- `add note project idea: make a portfolio`
- `help`

## Files
- `index.html` — page markup
- `style.css` — responsive dashboard styling
- `app.js` — navigation, command handling, browser speech, tasks, notes, and timer
- `original_python_version/` — original Python project files retained as uploaded

## Notes on browser voice
Voice recognition is best tried in Chrome and may require microphone permission. If it is unavailable, typed commands and other dashboard features remain usable. Speech output relies on the browser's available voice list; Tamil voices may not be installed on every device.
