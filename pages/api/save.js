import { getSheets, SPREADSHEET_ID, sheetName } from "../../lib/sheets";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { user, entry } = req.body;
  if (!user || !entry) return res.status(400).json({ error: "Missing data" });

  try {
    const sheets = getSheets();
    const sheet = sheetName(user, entry.date);

    // シートが存在するか確認、なければ作成
    const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const exists = meta.data.sheets.some((s) => s.properties.title === sheet);

    if (!exists) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: sheet,
                },
              },
            },
          ],
        },
      });

      // ヘッダー行を追加
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${sheet}!A1:H1`,
        valueInputOption: "RAW",
        requestBody: {
          values: [["日付", "店名", "カテゴリ", "サブカテゴリ", "金額", "品目数", "メモ", "入力者"]],
        },
      });
    }

    // データ行を追記
    const row = [
      entry.date,
      entry.store || "",
      entry.category || "",
      entry.subcategory || "",
      entry.total || 0,
      entry.items?.length || 0,
      entry.memo || "",
      user,
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${sheet}!A:H`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: [row] },
    });

    res.json({ ok: true, sheet });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "保存失敗: " + e.message });
  }
}
