import asyncio
import tempfile
import time
from pathlib import Path

import sounddevice as sd
import numpy as np
import pygame
import edge_tts
from faster_whisper import WhisperModel

SAMPLE_RATE = 16000
RECORD_SECONDS = 6
VOICE_TAMIL = "ta-IN-PallaviNeural"
VOICE_ENGLISH = "en-US-JennyNeural"

def create_whisper_model():
    # First run downloads the model. "base" is a reasonable CPU starting point.
    return WhisperModel("base", device="cpu", compute_type="int8")

def listen(model):
    print(f"\\nListening for {RECORD_SECONDS} seconds... Speak now.")
    try:
        audio = sd.rec(
            int(RECORD_SECONDS * SAMPLE_RATE),
            samplerate=SAMPLE_RATE,
            channels=1,
            dtype="float32"
        )
        sd.wait()
    except Exception as exc:
        print("Microphone error:", exc)
        print("Check Windows microphone permission and input device.")
        return ""

    audio = np.squeeze(audio)
    if audio.size == 0 or float(np.max(np.abs(audio))) < 0.005:
        print("No clear audio detected.")
        return ""

    try:
        segments, info = model.transcribe(
            audio,
            language=None,
            beam_size=5,
            vad_filter=True
        )
        text = " ".join(segment.text.strip() for segment in segments).strip()
        print("Recognized:", text if text else "(nothing recognized)")
        return text
    except Exception as exc:
        print("Speech recognition error:", exc)
        return ""

async def _speak_async(text, voice):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
        audio_path = Path(tmp.name)
    try:
        communicate = edge_tts.Communicate(text, voice)
        await communicate.save(str(audio_path))

        if not pygame.mixer.get_init():
            pygame.mixer.init()
        pygame.mixer.music.load(str(audio_path))
        pygame.mixer.music.play()
        while pygame.mixer.music.get_busy():
            await asyncio.sleep(0.1)
        pygame.mixer.music.unload()
    finally:
        try:
            audio_path.unlink(missing_ok=True)
        except OSError:
            pass

def speak(text):
    print("Assistant:", text)
    # Tamil voice handles Tamil-script replies. English voice handles English text.
    voice = VOICE_TAMIL if any("\u0B80" <= ch <= "\u0BFF" for ch in text) else VOICE_ENGLISH
    try:
        asyncio.run(_speak_async(text, voice))
    except Exception as exc:
        print("Voice output unavailable; text response is shown above.")
        print("TTS detail:", exc)
