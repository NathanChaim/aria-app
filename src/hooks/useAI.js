import { useState } from 'react';
import { buildSystemPrompt } from '../utils/systemPrompt';

export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const call = async (appState, messages) => {
    setLoading(true);
    setError(null);
    try {
      const system = buildSystemPrompt(appState);
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2048,
          system,
          messages,
        }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      return data.content?.find(b => b.type === 'text')?.text || 'Erro ao gerar resposta.';
    } catch (e) {
      setError(e.message);
      return `Erro: ${e.message}`;
    } finally {
      setLoading(false);
    }
  };

  return { call, loading, error };
}
