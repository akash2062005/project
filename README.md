# AI Voice-Based Personal Assistant

A Windows-first Python prototype with:
- Voice input using Faster-Whisper (multilingual speech recognition)
- Tamil and English voice output using Edge TTS
- ML intent classification using TF-IDF + LinearSVC
- Google, YouTube, Notepad, date, time and web-search commands

## Requirements
- Windows 10/11
- Python 3.11 (64-bit recommended)
- Microphone and speakers/headphones
- Internet for first model download, Edge TTS, and online speech synthesis

## Setup (VS Code Terminal)

1. Install Python 3.11 and select it as the VS Code interpreter.
2. Open this project folder in VS Code.
3. Create a virtual environment:

   `py -3.11 -m venv .venv`

4. Activate it in PowerShell:

   `.\.venv\Scripts\Activate.ps1`

   If PowerShell blocks activation, run this once in that terminal:

   `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass`

   Then activate again.

5. Upgrade pip:

   `python -m pip install --upgrade pip`

6. Install dependencies:

   `pip install -r requirements.txt`

7. Create the training dataset:

   `python create_dataset.py`

8. Train the intent model:

   `python train_model.py`

9. Run:

   `python main.py`

## How to speak
The microphone records a six-second clip each time. Speak one command after the "Listening..." message.

Try:
- "Vanakkam"
- "time enna"
- "innaiku date enna"
- "Google open pannu"
- "YouTube open pannu"
- "Google la Python tutorial search pannu"
- "Notepad open pannu"
- "nee yaaru"
- "help"
- "stop assistant"

## Notes
- First run downloads the Whisper `base` model and can take time.
- Whisper understands Tamil/English speech, but Tanglish (Tamil spoken with English words) recognition varies by accent and microphone. Add your real spoken phrases to `create_dataset.py` to improve command classification.
- The ML dataset trains the command-intent classifier. It is not a dataset of audio recordings.
- General open-ended questions are not yet answered by an LLM. This version handles the listed commands. An LLM API can be added as a separate module.
- Do not add unrestricted shutdown, file deletion, payments, or messaging automation. Require confirmation before sensitive actions.
- If the microphone is not detected, check Windows Settings > Privacy & security > Microphone and allow desktop apps.
