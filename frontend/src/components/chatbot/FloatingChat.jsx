import { Bot, MessageCircle, Send, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";

import { getAIErrorMessage, sendChatMessage } from "../../services/aiService";
import ChatMessage from "./ChatMessage.jsx";
import ConversationPanel from "./ConversationPanel.jsx";
import TypingIndicator from "./TypingIndicator.jsx";

const STORAGE_KEY = "star_english_ai_chat_messages";

function readStoredMessages() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }

  return [
    {
      role: "assistant",
      content: "Hi, I am STAR ENGLISH AI. Ask me about grammar, vocabulary, or your lessons.",
      timestamp: Date.now()
    }
  ];
}

function FloatingChat() {
  const chatBottomRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("chat");
  const [messages, setMessages] = useState(readStoredMessages);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const apiHistory = useMemo(
    () => messages.filter((item) => ["user", "assistant"].includes(item.role)).map(({ role, content }) => ({ role, content })),
    [messages]
  );

  useEffect(() => {
    if (activeTab === "chat") {
      chatBottomRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
    }
  }, [activeTab, messages, isSending, isOpen]);

  const persistMessages = (nextMessages) => {
    setMessages(nextMessages);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMessages.slice(-30)));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      return;
    }

    const nextMessages = [...messages, { role: "user", content: trimmedMessage, timestamp: Date.now() }];
    persistMessages(nextMessages);
    setMessage("");
    setIsSending(true);

    try {
      const data = await sendChatMessage({
        message: trimmedMessage,
        history: apiHistory.slice(-8)
      });
      persistMessages([...nextMessages, { role: "assistant", content: data.message, timestamp: Date.now() }]);
    } catch (error) {
      persistMessages([
        ...nextMessages,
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
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {isOpen ? (
          <motion.section
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-3 flex h-[min(720px,calc(100vh-90px))] w-[min(440px,calc(100vw-32px))] flex-col overflow-hidden rounded-[28px] border border-line bg-white shadow-2xl"
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <header className="border-b border-line bg-sidebar px-4 py-4 text-white">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/15 text-primary">
                    <Bot size={21} />
                  </div>
                  <div>
                    <h2 className="font-black">STAR AI Assistant</h2>
                    <p className="text-xs text-slate-400">Chatbot & roleplay practice</p>
                  </div>
                </div>
                <button className="grid h-9 w-9 place-items-center rounded-xl bg-white/10" onClick={() => setIsOpen(false)} type="button">
                  <X size={18} />
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 rounded-2xl bg-white/10 p-1">
                {[
                  ["chat", "AI Chat"],
                  ["roleplay", "Roleplay"]
                ].map(([id, label]) => (
                  <button
                    className={`rounded-xl px-3 py-2 text-sm font-bold transition ${
                      activeTab === id ? "bg-white text-sidebar" : "text-slate-300"
                    }`}
                    key={id}
                    onClick={() => setActiveTab(id)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </header>

            {activeTab === "chat" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain bg-surface p-4">
                  {messages.map((item, index) => (
                    <ChatMessage key={`${item.role}-${index}`} message={item} />
                  ))}
                  {isSending ? <TypingIndicator /> : null}
                  <div ref={chatBottomRef} />
                </div>

                <form className="shrink-0 flex gap-2 border-t border-line bg-white p-3" onSubmit={handleSubmit}>
                  <input
                    className="min-w-0 flex-1 rounded-2xl border border-line px-4 py-3 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Ask about grammar, vocabulary, lessons..."
                    value={message}
                  />
                  <button
                    className="grid h-12 w-12 place-items-center rounded-2xl bg-sidebar text-white disabled:opacity-60"
                    disabled={isSending}
                    type="submit"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </div>
            ) : (
              <ConversationPanel />
            )}
          </motion.section>
        ) : null}
      </AnimatePresence>

      <motion.button
        className="flex items-center gap-2 rounded-full bg-sidebar px-5 py-4 font-black text-white shadow-2xl"
        onClick={() => setIsOpen((current) => !current)}
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
      >
        <MessageCircle size={20} />
        AI Chat
      </motion.button>
    </div>
  );
}

export default FloatingChat;
