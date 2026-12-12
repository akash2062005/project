from pathlib import Path
from datetime import datetime
import re
import webbrowser
import subprocess
import sys
import joblib

ROOT = Path(__file__).resolve().parent
MODEL_PATH = ROOT / "models" / "intent_model.joblib"

def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            "Model not found. Run: python create_dataset.py "
            "then python train_model.py"
        )
    return joblib.load(MODEL_PATH)

def respond(text, model):
    clean = text.lower().strip()
    if not clean:
        return "மன்னிக்கவும், உங்கள் குரல் தெளிவாக கேட்கவில்லை.", False

    intent = model.predict([clean])[0]

    if intent == "greeting":
        return "வணக்கம்! நான் உங்கள் voice assistant. எப்படி உதவ வேண்டும்?", False

    if intent == "get_time":
        return "இப்போது நேரம் " + datetime.now().strftime("%I:%M %p"), False

    if intent == "get_date":
        return "இன்றைய தேதி " + datetime.now().strftime("%d-%m-%Y"), False

    if intent == "open_google":
        webbrowser.open("https://www.google.com")
        return "Google திறக்கிறேன்.", False

    if intent == "open_youtube":
        webbrowser.open("https://www.youtube.com")
        return "YouTube திறக்கிறேன்.", False

    if intent == "open_notepad":
        if sys.platform == "win32":
            subprocess.Popen(["notepad.exe"])
            return "Notepad திறக்கிறேன்.", False
        return "Notepad command இந்த project-ல் Windows-க்கு மட்டும் கிடைக்கும்.", False

    if intent == "search_web":
        query = re.sub(
            r"^(please |hey |assistant )?(search for|search|find information about)\s*",
            "", clean
        ).strip()
        query = re.sub(r"^(google la|web la)\s*", "", query).strip()
        query = re.sub(r"\s*(search pannu|search|thedu)$", "", query).strip()
        if not query:
            query = clean
        webbrowser.open("https://www.google.com/search?q=" + query.replace(" ", "+"))
        return "Google-ல் தேடுகிறேன்: " + query, False

    if intent == "help":
        return ("நான் time, date சொல்லலாம்; Google, YouTube, Notepad திறக்கலாம்; "
                "Google-ல் search செய்யலாம். Exit சொல்லி என்னை நிறுத்தலாம்."), False

    if intent == "identity":
        return "நான் Python மூலம் உருவாக்கப்பட்ட உங்கள் AI voice assistant.", False

    if intent == "goodbye":
        return "சரி! மீண்டும் சந்திப்போம். Bye!", True

    return ("இந்த command-ஐ இன்னும் கற்றுக்கொள்ளவில்லை. "
            "Please வேறு விதமாகச் சொல்லுங்கள்."), False
