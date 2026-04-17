import { useState } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Provides a streaming chat hook with SSE token streaming support
export function useStreamChat() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');

  // Send a message and stream tokens if supported. Returns the final assistant text.
  async function sendMessage({ message, language = 'en', mode, history = [] } = {}) {
    if (!message || !message.trim()) return '';
    setIsStreaming(true);
    setStreamingMessage('');

    const res = await fetch(`${API_BASE}/api/ai/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken') || ''}`
      },
      body: JSON.stringify({
        message,
        stream: true,
        targetLanguage: language,
        mode,
        history
      })
    });

    let finalText = '';

    // Handle SSE stream (OpenRouter/OpenAI JSON events)
    if (res.ok && res.headers.get('content-type')?.includes('text/event-stream')) {
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let acc = '';

      const appendContent = (str) => {
        if (!str) return;
        finalText += str;
        setStreamingMessage(prev => prev + str);
      };

      const extractFromData = (dataStr) => {
        const trimmed = dataStr.trim();
        if (trimmed === '' || trimmed === '[DONE]') return;
        // Some providers add PROCESSING text before JSON; strip it
        const clean = trimmed.startsWith('{') ? trimmed : trimmed.replace(/^OPENROUTER PROCESSING/i, '').trim();
        if (!clean.startsWith('{')) return; // Not JSON payload
        try {
          const obj = JSON.parse(clean);
          const choices = obj.choices || [];
          for (const ch of choices) {
            const d = ch.delta || ch.message || {};
            // OpenRouter (OpenAI-compatible): delta.content string
            if (typeof d.content === 'string') appendContent(d.content);
            // Some providers may chunk as array pieces {type:'text', text:'...'}
            if (Array.isArray(d.content)) {
              for (const piece of d.content) {
                if (typeof piece === 'string') appendContent(piece);
                else if (piece && typeof piece.text === 'string') appendContent(piece.text);
              }
            }
          }
        } catch (_) {
          // Ignore non-JSON lines
        }
      };

      if (reader) {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          acc += decoder.decode(value, { stream: true });
          const events = acc.split('\n\n'); // SSE events separated by blank line
          for (let i = 0; i < events.length - 1; i++) {
            const evt = events[i];
            // Each event may contain multiple lines (e.g., id:, event:, data:)
            const lines = evt.split('\n');
            for (const rawLine of lines) {
              const line = rawLine.trim();
              if (line === '' || line.startsWith('event:')) continue;
              if (line.startsWith('data:')) {
                const payload = line.slice(5).trim();
                if (payload === '[DONE]') {
                  // End signal; continue to finish
                } else if (payload.startsWith('{')) {
                  extractFromData(payload);
                } else {
                  // Plain text token already normalized by server
                  appendContent(payload);
                }
              } else {
                // Sometimes providers send raw JSON without data: prefix; try parse
                extractFromData(line);
              }
            }
          }
          acc = events[events.length - 1];
        }
      }
    } else {
      // Fallback JSON response
      const json = await res.json().catch(() => null);
      finalText = json?.data?.reply || json?.message || '';
      setStreamingMessage(finalText);
    }

    setIsStreaming(false);
    return finalText;
  }

  return { isStreaming, streamingMessage, sendMessage };
}
