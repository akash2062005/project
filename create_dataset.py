from pathlib import Path
import csv
import random

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dataset" / "voice_commands.csv"

examples = {
    "greeting": [
        "hi", "hello assistant", "hey assistant", "vanakkam", "வணக்கம்",
        "hi assistant epdi irukka", "hello epdi irukkinga", "good morning",
        "good evening", "how are you", "assistant hello"
    ],
    "get_time": [
        "what is the time", "time please", "tell me the time", "time enna",
        "ippo mani enna", "current time sollu", "time sollunga"
    ],
    "get_date": [
        "what is today's date", "tell me the date", "date enna",
        "innaiku enna date", "today date sollu", "current date"
    ],
    "open_google": [
        "open google", "google open pannu", "google open please",
        "launch google", "browser la google open pannu"
    ],
    "open_youtube": [
        "open youtube", "youtube open pannu", "launch youtube",
        "youtube please open", "youtube thira"
    ],
    "open_notepad": [
        "open notepad", "notepad open pannu", "launch notepad",
        "please open notepad"
    ],
    "search_web": [
        "search python tutorials", "google la machine learning search pannu",
        "search for artificial intelligence", "web la django tutorial search",
        "find information about data science", "search latest technology"
    ],
    "help": [
        "what can you do", "help me", "show commands", "unakku enna theriyum",
        "nee enna pannuva", "help"
    ],
    "identity": [
        "who are you", "what is your name", "un peru enna",
        "nee yaaru", "tell me about yourself"
    ],
    "goodbye": [
        "bye", "goodbye", "stop assistant", "exit", "close assistant",
        "poitu varen", "assistant stop pannu"
    ],
}

# Add safe wording variations to make a larger training set.
prefixes = ["", "please ", "hey ", "assistant "]
suffixes = ["", " please", " now", " pannu", " sollu"]

rows = []
for intent, phrases in examples.items():
    for phrase in phrases:
        rows.append((phrase, intent))
        # Variations improve robustness; duplicate-like variants are intentional.
        if intent not in {"search_web", "goodbye"}:
            for prefix in prefixes:
                for suffix in suffixes:
                    candidate = (prefix + phrase + suffix).strip()
                    if candidate and candidate != phrase:
                        rows.append((candidate, intent))

# Remove exact duplicates while preserving order.
seen = set()
unique_rows = []
for row in rows:
    key = (row[0].lower(), row[1])
    if key not in seen:
        seen.add(key)
        unique_rows.append(row)

random.Random(42).shuffle(unique_rows)
OUT.parent.mkdir(parents=True, exist_ok=True)
with OUT.open("w", newline="", encoding="utf-8-sig") as f:
    writer = csv.writer(f)
    writer.writerow(["text", "intent"])
    writer.writerows(unique_rows)

print(f"Dataset created: {OUT}")
print(f"Training examples: {len(unique_rows)}")
