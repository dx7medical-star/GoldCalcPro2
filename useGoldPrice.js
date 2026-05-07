import { useState, useCallback } from 'react';
import { base44 } from '@/api/base44Client';

export function useGoldPrice() {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPrice = useCallback(async () => {
    setLoading(true);
    setError(null);
    const res = await base44.integrations.Core.InvokeLLM({
      prompt: 'What is the current live spot price of gold (XAUUSD) in USD per troy ounce right now? Return only the numeric price, nothing else.',
      add_context_from_internet: true,
      response_json_schema: {
        type: 'object',
        properties: {
          price: { type: 'number' }
        }
      }
    });
    if (res && res.price) {
      setPrice(res.price);
      setLoading(false);
      return res.price;
    }
    setError('Failed to fetch');
    setLoading(false);
    return null;
  }, []);

  return { price, loading, error, fetchPrice };
}