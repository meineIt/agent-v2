"use client";

import { useRef, useMemo } from "react";
import { useTranscript } from "@/app/contexts/TranscriptContext";
import { useEvent } from "@/app/contexts/EventContext";
import { TranscriptItem } from "@/app/types";

export function useHandleSessionHistory() {
  const { addTranscriptMessage, updateTranscriptMessage, updateTranscriptItem } = useTranscript();
  const { logClientEvent, logServerEvent } = useEvent();

  const handlers = useMemo(() => {
    const handleHistoryAdded = (event: any) => {
      const { itemId, type, role, status, content } = event;
      
      if (type === "message" && (role === "user" || role === "assistant")) {
        const text = content?.[0]?.text || "";
        addTranscriptMessage(itemId, role, text);
      }
    };

    const handleHistoryUpdated = (event: any) => {
      const { itemId, content } = event;
      
      if (content?.[0]?.text) {
        // Use append = true to add new content instead of replacing
        updateTranscriptMessage(itemId, content[0].text, true);
      }
    };

    const handleGuardrailTripped = (event: any) => {
      const { itemId, outputInfo } = event;
      
      if (outputInfo?.moderationCategory && outputInfo?.moderationRationale) {
        updateTranscriptItem(itemId, {
          guardrailResult: {
            status: "DONE",
            category: outputInfo.moderationCategory,
            rationale: outputInfo.moderationRationale,
            testText: outputInfo.testText,
          },
        });
      }
    };

    const handleTranscriptionCompleted = (event: any) => {
      const itemId = event.item_id;
      const finalTranscript = !event.transcript || event.transcript === "\n" 
        ? "[inaudible]" 
        : event.transcript;
      
      if (itemId) {
        updateTranscriptMessage(itemId, finalTranscript, false);
        updateTranscriptItem(itemId, { status: 'DONE' });
      }
    };

    const handleTranscriptionDelta = (event: any) => {
      const itemId = event.item_id;
      const deltaText = event.delta || "";
      
      if (itemId) {
        updateTranscriptMessage(itemId, deltaText, true);
      }
    };

    return {
      handleHistoryAdded,
      handleHistoryUpdated,
      handleGuardrailTripped,
      handleTranscriptionCompleted,
      handleTranscriptionDelta,
    };
  }, [addTranscriptMessage, updateTranscriptMessage, updateTranscriptItem]);

  return handlers;
}