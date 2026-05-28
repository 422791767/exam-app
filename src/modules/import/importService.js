// 文件解析服务：将 Excel/CSV 文件转为题目对象数组
import * as XLSX from "xlsx";

export function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);
        const questions = rows
          .map((row) => normalizeQuestion(row))
          .filter((q) => q);
        resolve(questions);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsArrayBuffer(file);
  });
}

function normalizeQuestion(row) {
  const type = (row["题型"] || row["type"] || "").trim();
  const title = (row["题目"] || row["title"] || "").trim();
  if (!title || !type) return null;
  let optA, optB, optC, optD;
  if (type === "判断" || type === "judge") {
    optA = "对";
    optB = "错";
  } else {
    optA = (row["选项A"] || row["optA"] || "").trim();
    optB = (row["选项B"] || row["optB"] || "").trim();
    optC = (row["选项C"] || row["optC"] || "").trim();
    optD = (row["选项D"] || row["optD"] || "").trim();
  }
  const ans = (row["正确答案"] || row["ans"] || "").trim();
  const analy = (row["解析"] || row["analy"] || "").trim();
  return {
    id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5), // 临时ID
    type: type === "判断" ? "判断" : type === "多选" ? "多选" : "单选",
    title,
    optA,
    optB,
    optC,
    optD,
    ans,
    analy,
  };
}
// 与现有题库合并，自动跳过重复（基于 title + ans）
export function mergeQuestions(existingList, newList) {
  const seen = new Set(existingList.map(q => q.title + '|||' + q.ans));
  const added = [];
  const skipped = [];
  newList.forEach(q => {
    const key = q.title + '|||' + q.ans;
    if (seen.has(key)) {
      skipped.push(q);
    } else {
      seen.add(key);
      added.push(q);
    }
  });
  return { merged: [...existingList, ...added], addedCount: added.length, skippedCount: skipped.length };
}