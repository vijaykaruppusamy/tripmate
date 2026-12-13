import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bot,
  Loader2,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { aiApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useVoiceAssistant } from '../../hooks/useVoiceAssistant';

const LANGUAGES = [
  { code: 'en-IN', label: 'English', short: 'EN', welcome: 'Ask me to search places, compare sample fares, or build a budget itinerary.' },
  {
    code: 'ta-IN',
    label: 'தமிழ் (Tamil)',
    short: 'TA',
    welcome: 'தமிழில் பேசுங்கள் அல்லது type பண்ணுங்கள் — பட்ஜெட் டிரிப் & இடங்களை DB-லிருந்து தேடித்தருவேன்.',
  },
  {
    code: 'hi-IN',
    label: 'हिन्दी (Hindi)',
    short: 'HI',
    welcome: 'हिंदी में बोलें या लिखें — मैं डेटाबेस से सही कीमतें और बजट यात्रा योजना बनाऊंगा।',
  },
];

const QUICK_PROMPTS = {
  'en-IN': [
    'Plan a 3-day Munnar trip from Chennai under ₹15,000 for 2',
    'Compare bus, train and flight sample prices to Goa',
    'Show budget stays in Pondicherry',
  ],
  'ta-IN': [
    'சென்னையிலிருந்து மூணாறு 3 நாள் trip ₹15,000 budget-ல plan பண்ணுங்க',
    'மதுரைக்கு bus மற்றும் train sample price சொல்லுங்க',
  ],
  'hi-IN': [
    'दिल्ली से जयपुर 3 दिन की यात्रा ₹18,000 बजट में प्लान करें',
    'गोवा के बजट होटल और सैंपल किराया दिखाएं',
  ],
};

export function FloatingAIAssistant() {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [language, setLanguage] = useState(user?.preferredLanguage || 'en-IN');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState({ checked: false, configured: true });
  const [messages, setMessages] = useState([]);
  const [errorBanner, setErrorBanner] = useState('');

  const listEndRef = useRef(null);

  const {
    sttSupported,
    ttsSupported,
    isListening,
    isSpeaking,
    interimTranscript,
    voiceError,
    clearVoiceError,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  } = useVoiceAssistant();

  useEffect(() => {
    if (user?.preferredLanguage) {
      setLanguage(user.preferredLanguage);
    }
  }, [user?.preferredLanguage]);

  useEffect(() => {
    if (!open || aiStatus.checked) return;
    aiApi
      .status()
      .then((res) => setAiStatus({ checked: true, configured: Boolean(res.configured) }))
      .catch(() => setAiStatus({ checked: true, configured: false }));
  }, [open, aiStatus.checked]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, interimTranscript]);

  const currentLangMeta = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];

  function extractContextFromUrl() {
    const qs = new URLSearchParams(location.search);
    return {
      fromCity: qs.get('from') || undefined,
      destination: qs.get('destination') || qs.get('to') || undefined,
      totalBudget: qs.get('budget') ? Number(qs.get('budget')) : undefined,
      travellers: qs.get('travellers') ? Number(qs.get('travellers')) : undefined,
    };
  }

  async function sendMessage(rawText, viaVoice = false) {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setErrorBanner('');
    clearVoiceError();

    const userMsg = { id: Date.now().toString(), role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg].slice(-10).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await aiApi.chat(
        {
          message: trimmed,
          language,
          history: nextHistory.slice(0, -1),
          context: extractContextFromUrl(),
        },
        token
      );

      const assistantMsg = {
        id: `${Date.now()}-ai`,
        role: 'assistant',
        text: res.reply,
        toolsUsed: res.toolsUsed || [],
        itinerary: res.itinerary || null,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if ((viaVoice || autoSpeak) && ttsSupported) {
        speak(res.reply, language);
      }
    } catch (err) {
      const msg = err.message || 'Unable to get a response from TripMate AI.';
      setErrorBanner(msg);
    } finally {
      setSending(false);
    }
  }

  function handleMicToggle() {
    if (isListening) {
      stopListening();
      return;
    }
    startListening({
      lang: language,
      onFinalTranscript: (spokenText) => {
        sendMessage(spokenText, true);
      },
    });
  }

  function handleOpenGeneratedItinerary(itinerary) {
    if (!itinerary?.destination?.slug) return;
    const params = new URLSearchParams({
      destination: itinerary.destination.slug,
      from: itinerary.fromCity || 'Chennai',
      startDate: itinerary.startDate,
      endDate: itinerary.endDate,
      travellers: String(itinerary.travellers || 2),
      budget: String(itinerary.totalBudget || 15000),
      pace: itinerary.pace || 'balanced',
      ...(itinerary.selectedTransport?._id
        ? { transportId: itinerary.selectedTransport._id }
        : {}),
      ...(itinerary.selectedStay?._id ? { stayId: itinerary.selectedStay._id } : {}),
    });
    setOpen(false);
    navigate(`/itinerary?${params.toString()}`);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {/* Assistant Drawer */}
      {open ? (
        <section
          role="dialog"
          aria-label="TripMate AI Voice & Chat Assistant"
          className="flex h-[520px] w-[min(92vw,400px)] flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-warm dark:border-obsidian-800 dark:bg-obsidian-900 dark:shadow-warm-dark"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-sand-200 bg-sand-100/80 px-4 py-3 dark:border-obsidian-800 dark:bg-obsidian-950">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-terracotta-600 text-white dark:bg-terracotta-500 dark:text-obsidian-950">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-ink-900 dark:text-sand-100">
                  TripMate AI
                </h2>
                <p className="text-[11px] text-ink-500 dark:text-sand-300">
                  {isListening
                    ? 'Listening to your voice...'
                    : isSpeaking
                      ? 'Speaking response...'
                      : 'DB-grounded · Zero invented prices'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <select
                aria-label="Assistant voice and chat language"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  stopSpeaking();
                }}
                className="rounded-lg border border-sand-200 bg-white px-2 py-1 text-xs font-semibold text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-100"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>

              {ttsSupported ? (
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) stopSpeaking();
                    else setAutoSpeak((prev) => !prev);
                  }}
                  aria-label={isSpeaking ? 'Stop speaking' : autoSpeak ? 'Mute auto speech' : 'Enable auto speech'}
                  title={isSpeaking ? 'Stop speaking' : autoSpeak ? 'Auto-speak ON' : 'Auto-speak OFF'}
                  className="rounded-lg border border-sand-200 bg-white p-1.5 text-ink-700 hover:bg-sand-100 dark:border-obsidian-800 dark:bg-obsidian-900 dark:text-sand-200"
                >
                  {autoSpeak || isSpeaking ? (
                    <Volume2 className={`h-4 w-4 ${isSpeaking ? 'animate-pulse text-terracotta-600' : ''}`} />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  setOpen(false);
                }}
                aria-label="Close AI assistant"
                className="rounded-lg p-1.5 text-ink-500 hover:bg-sand-200/70 dark:text-sand-300 dark:hover:bg-obsidian-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Live Voice State Bar */}
          {(isListening || isSpeaking) && (
            <div
              role="status"
              className="flex items-center justify-between border-b border-terracotta-600/20 bg-terracotta-600/10 px-4 py-2 text-xs font-semibold text-terracotta-700 dark:text-terracotta-500"
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-terracotta-600 dark:bg-terracotta-500" />
                {isListening
                  ? `Listening (${currentLangMeta.short})${interimTranscript ? `: "${interimTranscript}"` : '...'}`
                  : `Speaking (${currentLangMeta.short})...`}
              </span>
              <button
                type="button"
                onClick={isListening ? stopListening : stopSpeaking}
                className="underline"
              >
                Stop
              </button>
            </div>
          )}

          {/* Setup / Browser Fallback Notices */}
          {!aiStatus.configured ? (
            <div
              role="status"
              className="border-b border-saffron-500/30 bg-saffron-500/10 px-4 py-2 text-[11px] text-ink-900 dark:text-saffron-400"
            >
              Server <code>GEMINI_API_KEY</code> is not set in <code>server/.env</code> yet. Add your Gemini API key to enable live AI replies.
            </div>
          ) : null}

          {!sttSupported ? (
            <div className="border-b border-sand-200 bg-sand-50 px-4 py-1.5 text-[11px] text-ink-500 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-300">
              Voice microphone input is unavailable in this browser — text chat works normally.
            </div>
          ) : null}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="rounded-2xl bg-sand-100/80 p-3.5 text-xs leading-relaxed text-ink-800 dark:bg-obsidian-850 dark:text-sand-200">
                  {currentLangMeta.welcome}
                </p>
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-500 dark:text-sand-300">
                    Try asking:
                  </p>
                  {(QUICK_PROMPTS[language] || QUICK_PROMPTS['en-IN']).map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt, false)}
                      className="block w-full rounded-xl border border-sand-200 bg-sand-50/70 px-3 py-2 text-left text-xs text-ink-800 transition hover:border-terracotta-600/40 hover:bg-terracotta-600/5 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-200"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-terracotta-600 text-white dark:bg-terracotta-500 dark:text-obsidian-950'
                        : 'border border-sand-200 bg-sand-50 text-ink-900 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {msg.toolsUsed?.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-1 border-t border-sand-200/70 pt-1.5 dark:border-obsidian-800">
                        {msg.toolsUsed.map((tool) => (
                          <span
                            key={tool}
                            className="rounded-md bg-coastal-600/10 px-1.5 py-0.5 text-[10px] font-semibold text-coastal-600 dark:bg-coastal-400/15 dark:text-coastal-400"
                          >
                            {tool.replaceAll('_', ' ')}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    {msg.itinerary ? (
                      <button
                        type="button"
                        onClick={() => handleOpenGeneratedItinerary(msg.itinerary)}
                        className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-coastal-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-coastal-700 dark:bg-coastal-400 dark:text-obsidian-950"
                      >
                        Open {msg.itinerary.title} →
                      </button>
                    ) : null}
                  </div>

                  {msg.role === 'assistant' && ttsSupported ? (
                    <button
                      type="button"
                      onClick={() => speak(msg.text, language)}
                      className="mt-1 inline-flex items-center gap-1 px-1 text-[10px] font-medium text-ink-500 hover:text-terracotta-600 dark:text-sand-300"
                    >
                      <Volume2 className="h-3 w-3" aria-hidden="true" />
                      Read aloud
                    </button>
                  ) : null}
                </div>
              ))
            )}

            {sending ? (
              <div className="flex items-center gap-2 text-xs text-ink-500 dark:text-sand-300">
                <Loader2 className="h-4 w-4 animate-spin text-terracotta-600" />
                Searching TripMate database &amp; calculating...
              </div>
            ) : null}

            <div ref={listEndRef} />
          </div>

          {(errorBanner || voiceError) && (
            <div
              role="alert"
              className="mx-3 mb-2 rounded-xl border border-terracotta-600/30 bg-terracotta-600/10 px-3 py-2 text-[11px] font-medium text-terracotta-700 dark:text-terracotta-500"
            >
              {errorBanner || voiceError}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input, false);
            }}
            className="flex items-center gap-2 border-t border-sand-200 bg-white p-3 dark:border-obsidian-800 dark:bg-obsidian-900"
          >
            <button
              type="button"
              onClick={handleMicToggle}
              disabled={!sttSupported || sending}
              aria-label={isListening ? 'Stop voice listening' : 'Start voice input'}
              title={
                sttSupported
                  ? isListening
                    ? 'Stop listening'
                    : `Speak in ${currentLangMeta.label}`
                  : 'Voice input unsupported in this browser'
              }
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                isListening
                  ? 'animate-pulse bg-terracotta-600 text-white ring-4 ring-terracotta-600/25 dark:bg-terracotta-500 dark:text-obsidian-950'
                  : 'border border-sand-200 bg-sand-50 text-ink-700 hover:bg-sand-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-200'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>

            <input
              type="text"
              value={isListening && interimTranscript ? interimTranscript : input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isListening
                  ? 'Listening...'
                  : 'Ask about destinations, fares, or itinerary...'
              }
              aria-label="Chat message to TripMate AI"
              className="flex-1 rounded-xl border border-sand-200 bg-sand-50 px-3 py-2 text-xs text-ink-900 focus:border-terracotta-600 focus:outline-none dark:border-obsidian-800 dark:bg-obsidian-950 dark:text-sand-100"
            />

            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-600 text-white transition hover:bg-terracotta-700 disabled:opacity-45 dark:bg-terracotta-500 dark:text-obsidian-950"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      ) : null}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Minimize TripMate AI assistant' : 'Open TripMate AI voice assistant'}
        className={`flex items-center gap-2 rounded-full bg-terracotta-600 px-4 py-3 text-sm font-semibold text-white shadow-warm transition hover:bg-terracotta-700 dark:bg-terracotta-500 dark:text-obsidian-950 ${
          isListening || isSpeaking ? 'ring-4 ring-terracotta-600/35' : ''
        }`}
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{open ? 'Hide AI' : 'TripMate AI'}</span>
      </button>
    </div>
  );
}
