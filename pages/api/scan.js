export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { imageBase64 } = req.body;
  if (!imageBase64) return res.status(400).json({ error: "No image" });

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "image",
                source: { type: "base64", media_type: "image/jpeg", data: imageBase64 },
              },
              {
                type: "text",
                text: `このレシート画像を解析して、以下のJSON形式のみで返答してください。マークダウンや説明文は不要です。

{
  "store": "店名",
  "date": "YYYY-MM-DD形式の日付（不明なら今日）",
  "total": 合計金額（数値のみ）,
  "category": "食費・外食 / 光熱費・通信費 / 交通費 / 医療・美容 / 娯楽・趣味 / 日用品・衣類 / 教育・保険 のいずれか",
  "subcategory": "具体的なサブカテゴリ",
  "items": [{ "name": "商品名", "price": 価格 }],
  "memo": "特記事項"
}`,
              },
            ],
          },
        ],
      }),
    });

    const data = await response.json();
    const text = data.content?.find((b) => b.type === "text")?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    res.json({ ok: true, data: parsed });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "読み取り失敗: " + e.message });
  }
}
