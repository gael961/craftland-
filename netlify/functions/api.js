
const API_BASE = (process.env.FREEFIRE_API_BASE || "https://free-ff-api-src-5plp.onrender.com").replace(/\/+$/, "");
const ALLOWED = new Set(["account", "playerstats", "craftlandProfile", "craftlandInfo", "wishlistitems", "guildInfo"]);
const REGIONS = new Set(["IND","BR","SG","RU","ID","TW","US","VN","TH","ME","PK","CIS","BD"]);

exports.handler = async (event) => {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Cache-Control": "no-store"
  };

  const respond = (statusCode, body) => ({
    statusCode,
    headers,
    body: JSON.stringify(body)
  });

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers, body: "" };
  }

  if (event.httpMethod !== "GET") {
    return respond(405, {
      success: false,
      error: "METHOD_NOT_ALLOWED",
      message: "Use GET."
    });
  }

  const endpoint = (event.path.split("/").filter(Boolean).pop() || "").trim();

  if (!ALLOWED.has(endpoint)) {
    return respond(404, {
      success: false,
      error: "ENDPOINT_NOT_FOUND",
      message: "Endpoint não habilitado."
    });
  }

  const q = event.queryStringParameters || {};
  const region = String(q.region || "BR").toUpperCase();

  if (!REGIONS.has(region)) {
    return respond(400, {
      success: false,
      error: "INVALID_REGION",
      message: "Região inválida."
    });
  }

  const params = new URLSearchParams({ region });

  if (endpoint === "craftlandInfo") {
    const map_code = String(q.map_code || "").trim();

    if (!map_code) {
      return respond(400, {
        success: false,
        error: "MISSING_MAP_CODE",
        message: "Informe o código do mapa."
      });
    }

    params.set("map_code", map_code);

  } else if (endpoint === "guildInfo") {
    const guildID = String(q.guildID || "").trim();

    if (!guildID) {
      return respond(400, {
        success: false,
        error: "MISSING_GUILD_ID",
        message: "Informe o ID da guilda."
      });
    }

    params.set("guildID", guildID);

  } else {
    const uid = String(q.uid || "").trim();

    if (!uid) {
      return respond(400, {
        success: false,
        error: "MISSING_UID",
        message: "Informe o ID do jogador."
      });
    }

    params.set("uid", uid);
  }

  const url = `${API_BASE}/api/v1/${endpoint}?${params.toString()}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 18000);

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers: {
        "Accept": "application/json",
        "User-Agent": "Noxen-Craftland/1.0"
      },
      signal: controller.signal
    });

    const raw = await upstream.text();

    let data;

    try {
      data = JSON.parse(raw);
    } catch {
      data = { raw: raw.slice(0, 2000) };
    }

    if (!upstream.ok) {
      return respond(upstream.status, {
        success: false,
        error: "UPSTREAM_ERROR",
        message: data?.message || data?.error || `A API respondeu HTTP ${upstream.status}.`,
        upstreamStatus: upstream.status,
        details: data
      });
    }

    if (data && (data.error || data.success === false)) {
      return respond(422, {
        success: false,
        error: "API_REJECTED_REQUEST",
        message: data.message || data.error || "A API recusou a consulta.",
        details: data
      });
    }

    return respond(200, {
      success: true,
      endpoint,
      region,
      data,
      source: "Free Fire API (PHUCLOC83/api-ff)"
    });

  } catch (error) {
    const timedOut = error.name === "AbortError";

    return respond(502, {
      success: false,
      error: timedOut ? "UPSTREAM_TIMEOUT" : "UPSTREAM_UNAVAILABLE",
      message: timedOut
        ? "A API demorou demais para responder. Tente novamente."
        : "Não foi possível conectar à API externa. Ela pode estar fora do ar ou iniciando.",
      hint: "Verifique FREEFIRE_API_BASE e o status do provedor."
    });

  } finally {
    clearTimeout(timeout);
  }
};
