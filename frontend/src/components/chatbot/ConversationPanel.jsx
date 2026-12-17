import { MessageCircle, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { getAIErrorMessage, sendConversationMessage } from "../../services/aiService";
import ChatMessage from "./ChatMessage.jsx";
import TypingIndicator from "./TypingIndicator.jsx";
import { cleanAIText } from "./textFormat.js";

const scenarios = [
  "Ordering coffee at a cafe",
  "Job interview introduction",
  "Asking for directions",
  "Business meeting small talk"
];

function splitRoleplayMessage(message) {
  const lines = cleanAIText(message).split("\n");
  const conversation = [];
  const grammar = [];
  const vocabulary = [];
  let section = "conversation";

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return;
    }

    const [rawLabel, ...rest] = trimmed.split(":");
    const label = rawLabel.trim().toLowerCase();
    const inlineValue = rest.join(":").trim();

    if (["grammar", "grammar correction", "correction", "corrected sentence"].includes(label)) {
      section = "grammar";
      if (inlineValue) {
        grammar.push(inlineValue);
      }
      return;
    }

    if (["vocabulary", "vocabulary suggestions", "suggestions", "useful vocabulary"].includes(label)) {
      section = "vocabulary";
      if (inlineValue) {
        vocabulary.push(...inlineValue.split(/[,;|]/).map((item) => item.trim()).filter(Boolean));
      }
      return;
    }

    if (section === "grammar") {
      grammar.push(trimmed);
      return;
    }

    if (section === "vocabulary" || /^\d+[.)]\s+/.test(trimmed)) {
      vocabulary.push(trimmed.replace(/^\d+[.)]\s+/, ""));
      return;
    }

    conversation.push(trimmed);
  });

  return {
    message: conversation.join("\n").trim() || "Let's continue. Please answer with one clear sentence.",
    grammarCorrection: grammar.join("\n").trim(),
    vocabularySuggestions: [...new Set(vocabulary.map((item) => cleanAIText(item)).filter(Boolean))]
  };
}

function ConversationPanel() {
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);
  const [scenario, setScenario] = useState(scenarios[0]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Choose a scenario and send your first sentence. I will roleplay with you and correct your English.",
      timestamp: Date.now()
    }
  ]);
  const [coach, setCoach] = useState({
    vocabularySuggestions: ["Could I have...", "I am looking for...", "Would you mind...?"],
    grammarCorrection: "Your corrections will appear here after each turn."
  });

  const apiHistory = useMemo(
    () => messages.filter((item) => ["user", "assistant"].includes(item.role)).map(({ role, content }) => ({ role, content })),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages, isSending, coach]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    const nextMessages = [...messages, { role: "user", content: trimmed, timestamp: Date.now() }];
    setMessages(nextMessages);
    setInput("");
    setIsSending(true);

    try {
      const data = await sendConversationMessage({
        scenario,
        message: trimmed,
        history: apiHistory.slice(-8),
        level: "A2-B1"
      });
      const parsedResponse = splitRoleplayMessage(data.message);
      setMessages((current) => [...current, { role: "assistant", content: parsedResponse.message, timestamp: Date.now() }]);
      setCoach({
        vocabularySuggestions: data.vocabularySuggestions?.length ? data.vocabularySuggestions : parsedResponse.vocabularySuggestions,
        grammarCorrection: data.grammarCorrection || parsedResponse.grammarCorrection || "No grammar correction needed."
      });
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: getAIErrorMessage(error),
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)_auto]">
      <div className="shrink-0 border-b border-line p-4">
        <label className="text-xs font-bold uppercase tracking-wide text-muted">Roleplay scenario</label>
        <select
          className="mt-2 w-full rounded-2xl border border-line bg-white px-3 py-2 text-sm font-semibold text-ink outline-none focus:border-primary"
          onChange={(event) => setScenario(event.target.value)}
          value={scenario}
        >
          {scenarios.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="min-h-0 overflow-y-auto overscroll-contain bg-surface p-4" ref={scrollRef}>
        <div className="space-y-3">
          {messages.map((item, index) => (
            <ChatMessage key={`${item.role}-${index}`} message={item} />
          ))}
          {isSending ? <TypingIndicator /> : null}
        </div>

        <aside className="mt-4 rounded-2xl border border-line bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-black text-ink">
            <Sparkles size={16} />
            AI Coach
          </div>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Grammar correction</p>
          <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-ink">{cleanAIText(coach.grammarCorrection)}</p>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-muted">Vocabulary suggestions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {coach.vocabularySuggestions.map((item) => (
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-sidebar" key={item}>
                {cleanAIText(item)}
              </span>
            ))}
          </div>
        </aside>
        <div ref={bottomRef} />
      </div>

      <form className="shrink-0 flex gap-2 border-t border-line bg-white p-3" onSubmit={handleSubmit}>
        <input
          className="min-w-0 flex-1 rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
          onChange={(event) => setInput(event.target.value)}
          placeholder="Type your roleplay reply..."
          value={input}
        />
        <button className="grid h-12 w-12 place-items-center rounded-2xl bg-sidebar text-white" disabled={isSending} type="submit">
          <MessageCircle size={18} />
        </button>
      </form>
    </div>
  );
}

export default ConversationPanel;
