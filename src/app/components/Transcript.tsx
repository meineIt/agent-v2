"use-client";

import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { TranscriptItem } from "@/app/types";
import Image from "next/image";
import { useTranscript } from "@/app/contexts/TranscriptContext";
import { SessionStatus } from "@/app/types";

import { GuardrailChip } from "./GuardrailChip";

export interface TranscriptProps {
  userText: string;
  setUserText: (val: string) => void;
  onSendMessage: () => void;
  canSend: boolean;
  sessionStatus: SessionStatus;
  onToggleConnection: () => void;
  onDisconnect: () => void;
}

function Transcript({
  userText,
  setUserText,
  onSendMessage,
  canSend,
  sessionStatus,
  onToggleConnection,
  onDisconnect,
}: TranscriptProps) {
  const { transcriptItems } = useTranscript();
  const transcriptRef = useRef<HTMLDivElement | null>(null);
  const [prevLogs, setPrevLogs] = useState<TranscriptItem[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  function scrollToBottom() {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }

  useEffect(() => {
    const hasNewMessage = transcriptItems.length > prevLogs.length;
    const hasUpdatedMessage = transcriptItems.some((newItem, index) => {
      const oldItem = prevLogs[index];
      return (
        oldItem &&
        (newItem.title !== oldItem.title || newItem.data !== oldItem.data)
      );
    });

    if (hasNewMessage || hasUpdatedMessage) {
      scrollToBottom();
    }

    setPrevLogs(transcriptItems);
  }, [transcriptItems]);

  // Autofocus on text box input on load
  useEffect(() => {
    if (canSend && inputRef.current) {
      inputRef.current.focus();
    }
  }, [canSend]);

  // Funkcje dla przycisku Connect
  const isConnected = sessionStatus === "CONNECTED";
  const isConnecting = sessionStatus === "CONNECTING";

  function getConnectButtonLabel() {
    if (isConnected) return "Disconnect";
    if (isConnecting) return "Connecting...";
    return "Connect";
  }

  function getConnectButtonClasses() {
    const baseClasses = "text-white text-base px-4 py-2 rounded-md font-montserrat font-bold";
    const cursorClass = isConnecting ? "cursor-not-allowed" : "cursor-pointer";

    if (isConnected) {
      return `bg-red-600 hover:bg-red-700 ${cursorClass} ${baseClasses}`;
    }
    return `bg-dark hover:bg-dark-hover ${cursorClass} ${baseClasses}`;
  }

  function handleConnectButtonClick() {
    if (isConnected) {
      // Disconnect when connected
      onDisconnect();
    } else {
      // Connect when disconnected
      onToggleConnection();
    }
  }

  return (
    <div className="flex flex-col flex-1 bg-background min-h-0 rounded-xl border border-border-light">
      <div className="flex flex-col flex-1 min-h-0">
        {/* Transcript Content */}
        <div
          ref={transcriptRef}
          className="overflow-auto p-4 flex flex-col h-full"
        >
          {[...transcriptItems]
            .sort((a, b) => a.createdAtMs - b.createdAtMs)
            .map((item) => {
              const {
                itemId,
                type,
                role,
                timestamp,
                title = "",
                isHidden,
                guardrailResult,
              } = item;

            if (isHidden) {
              return null;
            }

            if (type === "MESSAGE") {
              const isUser = role === "user";
              const containerClasses = `flex justify-end flex-col ${
                isUser ? "items-end" : "items-start"
              }`;
              const bubbleBase = `max-w-lg p-3 ${
                isUser ? "bg-user-bubble text-foreground border border-border-light" : "bg-bot-bubble text-white border border-bot-bubble"
              }`;
              const isBracketedMessage =
                title.startsWith("[") && title.endsWith("]");
              const messageStyle = isBracketedMessage
                ? 'italic text-text-light'
                : '';
              const displayTitle = isBracketedMessage
                ? title.slice(1, -1)
                : title;

              return (
                <div key={itemId} className={`${containerClasses} mb-3`}>
                  <div className="max-w-lg relative">
                    <div
                      className={`${bubbleBase} ${
                        isUser 
                          ? "rounded-t-2xl rounded-bl-2xl after:content-[''] after:absolute after:bottom-0 after:right-0 after:w-3 after:h-3 after:bg-user-bubble after:border-r after:border-b after:border-border-light after:rounded-bl-full"
                          : "rounded-t-2xl rounded-br-2xl before:content-[''] before:absolute before:bottom-0 before:left-0 before:w-3 before:h-3 before:bg-bot-bubble before:border-l before:border-b before:border-bot-bubble before:rounded-br-full"
                      } relative`}
                    >
                      <div className={`whitespace-pre-wrap ${messageStyle}`}>
                        <ReactMarkdown>{displayTitle}</ReactMarkdown>
                      </div>
                    </div>
                    {guardrailResult && (
                      <div className="bg-border-light px-3 py-2 rounded-b-xl">
                        <GuardrailChip guardrailResult={guardrailResult} />
                      </div>
                    )}
                  </div>
                </div>
              );
            } else {
              // Fallback for unknown message types - log to console for debugging
              console.warn(`Unknown message type: ${type}`, item);
              return null;
            }
          })}
        </div>
      </div>

      <div className="p-4 flex items-center gap-x-2 flex-shrink-0 border-t border-border-light">
        {/* Przycisk Connect - po lewej stronie */}
        <button
          onClick={handleConnectButtonClick}
          className={getConnectButtonClasses()}
          disabled={isConnecting}
          title={getConnectButtonLabel()}
        >
          {getConnectButtonLabel()}
        </button>
        <input
          ref={inputRef}
          type="text"
          value={userText}
          onChange={(e) => setUserText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && canSend) {
              onSendMessage();
            }
          }}
          className="flex-1 px-4 py-2 focus:outline-none border border-border rounded-md bg-background text-foreground font-montserrat"
          placeholder="Napisz wiadomość..."
        />
        {/* Przycisk wysyłania wiadomości - po prawej stronie */}
        <button
          onClick={onSendMessage}
          disabled={!canSend || !userText.trim()}
          className={`ml-2 rounded-full p-2 border ${
            canSend && userText.trim()
              ? "bg-primary text-dark hover:bg-primary-hover font-bold"
              : "bg-primary text-dark cursor-not-allowed"
          }`}
          title="Send message"
        >
          <Image src="arrow.svg" alt="Send" width={24} height={24} />
        </button>
      </div>
    </div>
  );
}

export default Transcript;
