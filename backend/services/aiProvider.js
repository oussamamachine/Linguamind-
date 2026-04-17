const axios = require('axios');
const https = require('https');
const dns = require('dns');

const PROVIDERS = {
  openrouter: {
    baseUrl: 'https://openrouter.ai/api/v1',
    model: process.env.OPENROUTER_MODEL || 'anthropic/claude-3.5-sonnet',
    apiKey: process.env.OPENROUTER_API_KEY,
    headers: () => ({
      'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
      // OpenRouter recommends HTTP-Referer (site URL) and X-Title (app name)
      'HTTP-Referer': process.env.OPENROUTER_YOUR_SITE_URL || process.env.SITE_URL || 'http://localhost:3000',
      'X-Title': process.env.OPENROUTER_YOUR_APP_NAME || process.env.SITE_NAME || 'Linguamind'
    })
  },
  groq: {
    baseUrl: 'https://api.groq.com/openai/v1',
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile', // ✅ Updated model
    apiKey: process.env.GROQ_API_KEY,
    headers: () => ({ 'Authorization': `Bearer ${process.env.GROQ_API_KEY}` })
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    apiKey: process.env.OPENAI_API_KEY,
    headers: () => ({ 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` })
  }
};

function resolveProvider() {
  const forced = (process.env.AI_PROVIDER || '').toLowerCase();
  if (forced && PROVIDERS[forced] && process.env[`${forced.toUpperCase()}_API_KEY`]) {
    return forced;
  }
  if (process.env.GROQ_API_KEY) return 'groq';
  if (process.env.OPENROUTER_API_KEY) return 'openrouter';
  if (process.env.OPENAI_API_KEY) return 'openai';
  return null;
}

async function chatComplete({ system = '', messages = [], temperature = 0.7, stream = false, maxTokens }) {
  const providerKey = resolveProvider();
  if (process.env.NODE_ENV !== 'test') {
    console.log('[AI] provider:', providerKey || 'none', '| stream:', !!stream);
  }

  if (!providerKey) {
    return { text: '', error: { status: 503, message: 'AI provider unavailable. Set GROQ_API_KEY in backend/.env' } };
  }

  const cfg = PROVIDERS[providerKey];
  const url = `${cfg.baseUrl}/chat/completions`;
  const effectiveModel = cfg.model;

  console.log('[AI] model:', effectiveModel, '| baseUrl:', cfg.baseUrl);

  const payload = {
    model: effectiveModel,
    messages: [
      ...(system ? [{ role: 'system', content: system }] : []),
      ...messages
    ],
    stream: false,
    temperature,
    max_tokens: typeof maxTokens === 'number' && maxTokens > 0 ? maxTokens : Number(process.env.AI_MAX_TOKENS || 512)
  };

  try {
    // Prefer IPv4 to avoid certain Windows/IPv6 DNS issues
    const httpsAgent = new https.Agent({
      keepAlive: true,
      lookup: (hostname, options, cb) => dns.lookup(hostname, { family: 4 }, cb)
    });

    const axiosOpts = {
      headers: { 'Content-Type': 'application/json', ...cfg.headers() },
      timeout: 30000,
      httpsAgent
    };

    const response = await axiosPostWithRetry(url, payload, axiosOpts, 2);

    const choice = response.data?.choices?.[0] || {};
    let text = '';

    if (choice.message?.content) text = choice.message.content;
    else if (choice.delta?.content) text = choice.delta.content;
    else if (choice.text) text = choice.text;
    else if (choice.content) text = choice.content;

    if (!text.trim()) {
      console.warn('[AI] Empty content in provider response; returning fallback');
      text = 'I’m ready to help! Please try asking again.';
    }

    return { text, raw: response.data };

  } catch (err) {
    const status = err?.response?.status;
    const netCode = err?.code;
    console.error('⚠️ [AI ERROR]', status ?? netCode, err?.message);

    if (err?.response?.data) {
      try {
        console.error('AI provider error body:', JSON.stringify(err.response.data));
      } catch (_) {
        console.error('AI provider error raw:', err.response.data);
      }
    }

    // 🔁 Auto fallback: try OpenRouter if Groq fails
    if (providerKey === 'groq' && process.env.OPENROUTER_API_KEY) {
      console.log('🔁 Falling back to OpenRouter...');
      return await chatComplete({ system, messages, temperature, stream, maxTokens });
    }

    // Clearer message for DNS/network errors
    if (netCode === 'ENOTFOUND' || netCode === 'ECONNRESET' || netCode === 'ETIMEDOUT') {
      return { text: '', error: { status: 503, message: 'Cannot reach Groq API. Check internet/DNS or configure HTTPS_PROXY if behind a firewall.' } };
    }

    return { text: '', error: { status, message: err?.message || 'AI provider request failed' } };
  }
}

async function axiosPostWithRetry(url, data, opts, attempts = 2) {
  let lastErr;
  for (let i = 0; i < attempts; i++) {
    try {
      return await axios.post(url, data, opts);
    } catch (err) {
      lastErr = err;
      const code = err?.code || err?.response?.status;
      if (i < attempts - 1 && (code === 'ENOTFOUND' || code === 'ECONNRESET' || code === 'ETIMEDOUT')) {
        await new Promise(r => setTimeout(r, 300 * (i + 1)));
        continue;
      }
      throw err;
    }
  }
  throw lastErr;
}

module.exports = { chatComplete };
