"use client";

import { chat } from "@/lib/geminiConfig";
import {
  faBars,
  faPaperPlane,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ChatBotMsgEl from "./ChatBotMsgEl";

export const AIAvatar = () => {
  return (
    <span className="relative flex shrink-0 overflow-hidden rounded-full w-8 h-8">
      <div className="rounded-full bg-[#E8001D]/15 border border-[#E8001D]/30 p-1 flex items-center justify-center w-full h-full">
        <svg
          stroke="none"
          fill="#E8001D"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
          aria-hidden="true"
          height="18"
          width="18"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
          ></path>
        </svg>
      </div>
    </span>
  );
};

export const UserAvatar = () => {
  return (
    <span className="relative flex shrink-0 overflow-hidden rounded-full w-8 h-8">
      <div className="rounded-full bg-[var(--bg-elevated)] border border-[var(--border-color)] p-1 flex items-center justify-center w-full h-full">
        <svg
          stroke="none"
          fill="currentColor"
          className="text-[var(--text-secondary)]"
          strokeWidth="0"
          viewBox="0 0 16 16"
          height="16"
          width="16"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4Zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10Z"></path>
        </svg>
      </div>
    </span>
  );
};

const ChatLoaderComp = ({ color }) => {
  return (
    <span className="flex gap-1 items-center py-1" suppressHydrationWarning>
      <span
        className={`h-2 w-2 ${color} rounded-full animate-bounce [animation-delay:-0.3s]`}
      ></span>
      <span
        className={`h-2 w-2 ${color} rounded-full animate-bounce [animation-delay:-0.15s]`}
      ></span>
      <span className={`h-2 w-2 ${color} rounded-full animate-bounce`}></span>
    </span>
  );
};

const uiTooltips = [
  {
    title: "Find Teams",
    link: "/teams",
  },
  {
    title: "Find Teammates",
    link: "/teamMates",
  },
  {
    title: "Create Team",
    link: "/createTeam",
  },
  {
    title: "View Profile",
    link: "/profile",
  },
];

const ChatBot = () => {
  const [open, setOpen] = useState(false);
  const [hide, setHide] = useState(false);
  const [botMsg, setBotMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [botNotifHide, setBotNotifHide] = useState(false);
  const endRef = useRef(null);
  const [botMessages, setBotMessages] = useState([
    {
      sender: "AI",
      message: "Hi I'm DevBot, how can I help you today?",
    },
  ]);

  const sendMsg = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const message = formData.get("botMsg");

    if (!message || message.trim() === "") return;

    const msgObj = {
      sender: "You",
      message: message,
    };

    const loadingObj = {
      sender: "AI",
      message: <ChatLoaderComp color={"bg-[#E8001D]"} />,
    };
    setBotMessages((prev) => [...prev, msgObj]);
    setTimeout(() => {
      setBotMessages((prev) => [...prev, loadingObj]);
    }, 400);
    setBotMsg("");
    setHide(true);

    try {
      const result = await chat.sendMessage(message);
      const text = result.response.text();
      const botMsgLines = text.split("\n");

      setBotMessages((prevMessages) => {
        const withoutLoading = prevMessages.filter(
          (m) => !(m.sender === loadingObj.sender && m.message === loadingObj.message)
        );
        const newBotMsgs = botMsgLines
          .filter((line) => line.trim() !== "")
          .map((line) => ({ sender: "AI", message: line }));
        return [...withoutLoading, ...newBotMsgs];
      });
    } catch (err) {
      setBotMessages((prevMessages) => {
        const withoutLoading = prevMessages.filter(
          (m) => !(m.sender === loadingObj.sender && m.message === loadingObj.message)
        );
        return [
          ...withoutLoading,
          {
            sender: "AI",
            message:
              "I'm ready to help! You can browse teams on /teams, find teammates on /teamMates, or use the AI Team Builder on /createTeam.",
          },
        ];
      });
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        if (endRef.current) {
          endRef.current.scrollIntoView({ behavior: "smooth", block: "end" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [botMessages, open]);

  return (
    <>
      {/* Floating launcher button */}
      <div className="fixed bottom-4 right-4 z-[9999990]">
        {!botNotifHide && !open && (
          <div className="absolute -top-12 right-0 mb-2 pointer-events-none">
            <div className="relative bg-[#E8001D] text-white text-xs font-medium px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap animate-bounce">
              {loading ? (
                <ChatLoaderComp color={"bg-white"} />
              ) : (
                botMessages[0]?.message || "Hi I'm DevBot!"
              )}
              <div className="absolute -bottom-1 right-6 w-2 h-2 bg-[#E8001D] rotate-45" />
            </div>
          </div>
        )}

        <button
          className="inline-flex items-center justify-center text-sm font-medium rounded-full w-14 h-14 text-white shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer border border-white/10"
          style={{ background: "linear-gradient(135deg, #E8001D 0%, #FF4444 100%)" }}
          type="button"
          onClick={() => {
            setOpen(!open);
            setBotNotifHide(true);
          }}
          aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        >
          {open ? (
            <FontAwesomeIcon icon={faXmark} className="text-xl text-white" />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white"
            >
              <path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"></path>
            </svg>
          )}
        </button>
      </div>

      {/* Chat dialog window - responsive, never crosses mobile screen boundaries */}
      {open && (
        <div
          className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-4 sm:w-[380px] max-w-[calc(100vw-1.5rem)] h-[520px] max-h-[calc(100dvh-6.5rem)] bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl shadow-2xl flex flex-col overflow-hidden z-[9999995] animate-fade-in"
          style={{
            boxShadow:
              "0 20px 40px -15px rgba(0,0,0,0.6), 0 0 0 1px rgba(232,0,29,0.15)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)] shrink-0">
            <div className="flex items-center gap-2.5">
              <AIAvatar />
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-[var(--text-primary)] leading-tight flex items-center gap-1.5">
                  DevBot
                  <span className="text-xs">🛠️</span>
                </span>
                <span className="text-[10px] text-emerald-500 font-medium leading-none">
                  Online • AI Concierge
                </span>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-[var(--text-secondary)] hover:text-[#E8001D] p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <FontAwesomeIcon icon={faXmark} className="text-base" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0 bg-[var(--bg-secondary)]">
            {botMessages.map((e, index) => (
              <ChatBotMsgEl
                index={index}
                key={index}
                botMessages={botMessages}
                message={e.message}
                sender={e.sender}
              />
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Action Chips */}
          {!hide && (
            <div className="px-3 py-2 bg-[var(--bg-primary)] border-t border-[var(--border-color)] flex gap-1.5 flex-wrap shrink-0">
              {uiTooltips.map((e, index) => (
                <Link
                  className="text-[11px] font-medium py-1 px-3 rounded-full bg-[#E8001D]/10 text-[#E8001D] hover:bg-[#E8001D] hover:text-white border border-[#E8001D]/25 transition-all"
                  key={index}
                  href={e.link}
                  onClick={() => setOpen(false)}
                >
                  {e.title}
                </Link>
              ))}
            </div>
          )}

          {/* Input Footer */}
          <div className="p-3 bg-[var(--bg-primary)] border-t border-[var(--border-color)] shrink-0">
            <form
              className="flex items-center gap-2 w-full"
              onSubmit={(e) => sendMsg(e)}
            >
              <button
                type="button"
                onClick={() => setHide(!hide)}
                className="text-[var(--text-secondary)] hover:text-[#E8001D] p-2 rounded-lg transition-colors cursor-pointer shrink-0"
                title={hide ? "Show quick links" : "Hide quick links"}
              >
                <FontAwesomeIcon icon={hide ? faBars : faXmark} className="text-sm" />
              </button>
              <input
                className="flex-1 min-w-0 bg-[var(--bg-elevated)] rounded-lg border border-[var(--border-color)] px-3 py-2 text-xs sm:text-sm placeholder:text-[var(--text-muted)] text-[var(--text-primary)] outline-none focus:border-[#E8001D] transition-colors"
                placeholder="Ask me anything..."
                id="botMsg"
                name="botMsg"
                value={botMsg}
                onChange={(e) => setBotMsg(e.target.value)}
              />
              <button
                type="submit"
                className="w-9 h-9 rounded-lg bg-[#E8001D] hover:bg-[#B5001A] text-white flex items-center justify-center shrink-0 transition-colors shadow-sm cursor-pointer"
                aria-label="Send message"
              >
                <FontAwesomeIcon icon={faPaperPlane} className="text-xs" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatBot;
