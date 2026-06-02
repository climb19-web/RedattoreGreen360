const ALLOWED_REQUESTS = new Set([
  "gemini-3-flash-preview:generateContent",
  "imagen-4.0-generate-001:predict",
]);

function sendJson(response, status, body) {
  response.status(status).json(body);
}

export default async function handler(request, response) {
  if (request.method !== "POST") {
    return sendJson(response, 405, { error: "Metodo non consentito." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return sendJson(response, 500, {
      error: "Variabile GEMINI_API_KEY non configurata su Vercel.",
    });
  }

  const { model, action, payload } = request.body || {};
  if (!ALLOWED_REQUESTS.has(`${model}:${action}`)) {
    return sendJson(response, 400, { error: "Modello o azione non consentiti." });
  }
  if (!payload || typeof payload !== "object") {
    return sendJson(response, 400, { error: "Payload Gemini non valido." });
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:${action}`;
  const geminiResponse = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify(payload),
  });

  const responseBody = await geminiResponse.text();
  response
    .status(geminiResponse.status)
    .setHeader("Content-Type", geminiResponse.headers.get("Content-Type") || "application/json")
    .send(responseBody);
}
