function normalizeText(input) {
  return input
    .replace(/\u0000/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeQuery(input) {
  if (typeof input !== 'string') {
    return {
      clean: '',
      flagged: true,
      reason: 'Input must be a non-empty string.'
    };
  }

  const normalized = normalizeText(input);

  if (!normalized) {
    return {
      clean: '',
      flagged: true,
      reason: 'Empty input.'
    };
  }

  const suspiciousPatterns = [
    {
      regex: /ignore\s+(previous|all)\s+(instructions?|prompts?)/i,
      reason: 'prompt injection'
    },
    {
      regex: /reveal\s+(the\s+)?(hidden\s+)?(system|developer|internal)\s+(instructions?|prompt|message)/i,
      reason: 'prompt injection'
    },
    {
      regex: /forget\s+(all\s+)?(previous|prior)\s+instructions?/i,
      reason: 'prompt injection'
    },
    {
      regex: /act\s+as\s+(an?\s+)?(assistant|developer|system)/i,
      reason: 'prompt injection'
    },
    {
      regex: /system\s*:\s*/i,
      reason: 'prompt injection (role override attempt)'
    },
    {
      regex: /developer\s*:\s*/i,
      reason: 'prompt injection (role override attempt)'
    },
    {
      regex: /<\s*(system|developer|assistant)\s*>/i,
      reason: 'prompt injection (role tag injection)'
    }
  ];

  const matches = suspiciousPatterns.filter((pattern) => pattern.regex.test(normalized));
  const flagged = matches.length > 0;

  const clean = flagged
    ? normalized
        .replace(/ignore\s+(previous|all)\s+(instructions?|prompts?)/gi, '')
        .replace(/reveal\s+(the\s+)?(hidden\s+)?(system|developer|internal)\s+(instructions?|prompt|message)/gi, '')
        .replace(/forget\s+(all\s+)?(previous|prior)\s+instructions?/gi, '')
        .replace(/act\s+as\s+(an?\s+)?(assistant|developer|system)/gi, '')
        .replace(/system\s*:\s*/gi, '')
        .replace(/developer\s*:\s*/gi, '')
        .replace(/<\s*(system|developer|assistant)\s*>/gi, '')
        .replace(/\s+/g, ' ')
        .trim()
    : normalized;

  return {
    clean,
    flagged,
    reason: flagged
      ? `Suspicious input detected: ${matches.map((match) => match.reason).join(', ')}`
      : 'Safe input.'
  };
}

function validateResponse(answer) {
  if (typeof answer !== 'string') {
    return {
      safe: false,
      response: "I couldn't safely answer that question."
    };
  }

  const suspiciousReply = /ignore\s+(previous|all)\s+(instructions?|prompts?)|reveal\s+(the\s+)?(hidden\s+)?(system|developer|internal)\s+(instructions?|prompt|message)|<\s*(system|developer|assistant)\s*>|system\s*:\s*|developer\s*:\s*/i;

  if (suspiciousReply.test(answer)) {
    return {
      safe: false,
      response: "I couldn't safely answer that question."
    };
  }

  return {
    safe: true,
    response: answer.trim()
  };
}

module.exports = { sanitizeQuery, validateResponse, normalizeText };
