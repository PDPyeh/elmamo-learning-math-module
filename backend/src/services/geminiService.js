const HttpError = require('../utils/httpError');

async function generateSummaryText(moduleItem) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const sourceText = [moduleItem.judul, moduleItem.deskripsi]
    .filter(Boolean)
    .join('\n\n');

  if (!apiKey) {
    return `Ringkasan modul "${moduleItem.judul}": ${moduleItem.deskripsi || 'Materi belum diisi lengkap.'}`;
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Buat ringkasan singkat, jelas, dan mudah dipahami untuk siswa dari materi berikut:\n\n${sourceText}`,
              },
            ],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    throw new HttpError(502, 'Gagal generate ringkasan dari Gemini');
  }

  const payload = await response.json();
  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!text) {
    throw new HttpError(502, 'Response Gemini tidak valid');
  }

  return text.trim();
}

module.exports = {
  generateSummaryText,
};
