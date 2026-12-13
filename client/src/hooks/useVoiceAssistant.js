import { useCallback, useEffect, useRef, useState } from 'react';

function stripMarkdownForSpeech(text = '') {
  return String(text)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_#`~>]/g, ' ')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function useVoiceAssistant() {
  const RecognitionCtor =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const sttSupported = Boolean(RecognitionCtor);
  const ttsSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceError, setVoiceError] = useState('');

  const recognitionRef = useRef(null);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors on already stopped recognizer
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const stopSpeaking = useCallback(() => {
    if (ttsSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [ttsSupported]);

  const startListening = useCallback(
    ({ lang = 'en-IN', onFinalTranscript }) => {
      setVoiceError('');
      if (!RecognitionCtor) {
        setVoiceError('Speech recognition is unavailable in this browser. Please type your message below.');
        return;
      }

      stopSpeaking();
      stopListening();

      try {
        const recognition = new RecognitionCtor();
        recognition.lang = lang;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.continuous = false;

        recognition.onstart = () => {
          setIsListening(true);
          setInterimTranscript('');
        };

        recognition.onresult = (event) => {
          let interim = '';
          let finalText = '';
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const chunk = event.results[i][0]?.transcript || '';
            if (event.results[i].isFinal) {
              finalText += chunk;
            } else {
              interim += chunk;
            }
          }
          setInterimTranscript(interim);
          if (finalText.trim()) {
            setInterimTranscript('');
            onFinalTranscript?.(finalText.trim());
          }
        };

        recognition.onerror = (event) => {
          const code = event.error;
          if (code === 'not-allowed' || code === 'service-not-allowed') {
            setVoiceError('Microphone permission was denied. Please allow mic access or type instead.');
          } else if (code === 'no-speech') {
            setVoiceError('No speech detected. Try speaking closer to the mic or type below.');
          } else if (code !== 'aborted') {
            setVoiceError('Voice recognition hit an issue. You can continue using text chat.');
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
          recognitionRef.current = null;
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch {
        setVoiceError('Could not start voice input. Please use text chat.');
        setIsListening(false);
      }
    },
    [RecognitionCtor, stopListening, stopSpeaking]
  );

  const speak = useCallback(
    (text, lang = 'en-IN') => {
      if (!ttsSupported) return;
      const clean = stripMarkdownForSpeech(text);
      if (!clean) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = lang;
      utterance.rate = 1;

      const voices = window.speechSynthesis.getVoices();
      const langPrefix = lang.split('-')[0].toLowerCase();
      const matchedVoice =
        voices.find((v) => v.lang.toLowerCase() === lang.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [ttsSupported]
  );

  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    voiceError,
    clearVoiceError: () => setVoiceError(''),
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
