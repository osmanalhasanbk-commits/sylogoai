export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { brand, style } = req.body;
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'NO_KEY - المفتاح مش موجود في Vercel' });
  const prompt = `Create a professional logo for a company named "${brand}". Style: ${style}. The logo must show the text "${brand}" clearly, centered, on a clean white background, vector logo, no photo, no watermark.`;
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } })
    });
    const data = await r.json();
    const img = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData?.data;
    if (!img) return res.status(500).json({ error: 'GEMINI_ERROR', details: data });
    res.status(200).json({ image: 'data:image/png;base64,' + img });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
