export const APPS_SCRIPT_URL = "";

export function isExamMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get("mode") === "exam";
}

export function getSessionParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    grade: params.get("grade") || "9",
    setKey: params.get("set") || "default",
    mode: params.get("mode") === "exam" ? "exam" : "practice"
  };
}

export async function submitIfExam({ topic, score, total, attempts, durationSec }) {
  const { grade, setKey, mode } = getSessionParams();

  if (mode !== "exam") {
    return { saved: false, status: "practice-only" };
  }

  const payload = {
    topic,
    grade,
    setKey,
    score,
    total,
    attempts,
    durationSec,
    pageUrl: window.location.href,
    submittedAt: new Date().toISOString()
  };

  if (!APPS_SCRIPT_URL.startsWith("http")) {
    console.warn("Режим зрізу (exam), але APPS_SCRIPT_URL ще не вказано:", payload);
    return { saved: false, status: "missing-endpoint", payload };
  }

  await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });

  return { saved: true, status: "submitted", payload };
}
