 

  const DEFAULT_TIMEOUT_MS = 45_000;

function corsHeaders(origin, env) {
  const allowedOrigin = env.CORS_ORIGIN || origin || "*";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Vary": "Origin"
  };
}

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers }
  });
}

async function readJsonBody(request) {
  try {
    return await request.json();
  } catch {
    const err = new Error("รูปแบบข้อมูล JSON ไม่ถูกต้อง");
    err.status = 400;
    throw err;
  }
}

async function fetchWithTimeout(url, init = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal