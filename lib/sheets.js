import { google } from "googleapis";

export function getSheets() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}

export const SPREADSHEET_ID = process.env.SPREADSHEET_ID;

// シート名: "自分_2025-01" のような形式
export function sheetName(user, date) {
  const d = new Date(date);
  const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  return `${user}_${ym}`;
}

const CATEGORY_ORDER = [
  "食費・外食",
  "光熱費・通信費",
  "交通費",
  "医療・美容",
  "娯楽・趣味",
  "日用品・衣類",
  "教育・保険",
];

export { CATEGORY_ORDER };
