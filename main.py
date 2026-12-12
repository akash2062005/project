from assistant import load_model, respond
from voice import create_whisper_model, listen, speak

def main():
    print("=" * 55)
    print(" AI VOICE-BASED PERSONAL ASSISTANT")
    print(" Tamil + English + Tanglish voice prototype")
    print("=" * 55)

    print("\\nLoading intent classifier...")
    intent_model = load_model()

    print("Loading speech recognition model...")
    whisper_model = create_whisper_model()

    speak("வணக்கம்! நான் உங்கள் voice assistant. பேசத் தொடங்குங்கள்.")

    while True:
        command = listen(whisper_model)
        if not command:
            print("Try again.")
            continue

        answer, should_exit = respond(command, intent_model)
        speak(answer)

        if should_exit:
            break

if __name__ == "__main__":
    main()
