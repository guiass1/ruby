"use strict";

const json = (statusCode, payload) => ({
  statusCode,
  headers: {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  },
  body: JSON.stringify(payload)
});

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return json(204, {});
  if (!["GET", "POST"].includes(event.httpMethod)) return json(405, { error: "Método não permitido." });

  const {
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    ADMIN_EMAIL,
    GITHUB_TOKEN,
    GITHUB_REPO = "guiass1/ruby",
    GITHUB_BRANCH = "main"
  } = process.env;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !ADMIN_EMAIL || !GITHUB_TOKEN) {
    return json(503, { error: "O servidor ainda não foi configurado. Confira as variáveis privadas do Netlify." });
  }

  try {
    const auth = event.headers.authorization || event.headers.Authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return json(401, { error: "Sessão ausente. Entre novamente." });

    const userResponse = await fetch(SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + token }
    });
    if (!userResponse.ok) return json(401, { error: "Sessão inválida ou expirada." });
    const user = await userResponse.json();
    if (!user.email || user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      return json(403, { error: "Esta conta não tem permissão de administrador." });
    }

    const apiBase = "https://api.github.com/repos/" + GITHUB_REPO;
    const ghHeaders = {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + GITHUB_TOKEN,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Ruby-Admin-Publisher"
    };
    const fileResponse = await fetch(apiBase + "/contents/index.html?ref=" + encodeURIComponent(GITHUB_BRANCH), { headers: ghHeaders });
    if (!fileResponse.ok) {
      const detail = await fileResponse.text();
      return json(502, { error: "Não foi possível consultar o index.html no GitHub.", detail: detail.slice(0, 300) });
    }
    const file = await fileResponse.json();

    if (event.httpMethod === "GET") {
      return json(200, { ok: true, email: user.email, sha: file.sha });
    }

    let input;
    try { input = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Corpo da publicação inválido." }); }
    if (typeof input.html !== "string" || input.html.length < 100 || Buffer.byteLength(input.html, "utf8") > 1500000) {
      return json(400, { error: "HTML ausente ou maior que o limite de 1,5 MB." });
    }
    if (!input.sha || input.sha !== file.sha) {
      return json(409, { error: "O site mudou no GitHub desde a última leitura. Atualize a página do editor e tente novamente." });
    }

    const writeResponse = await fetch(apiBase + "/contents/index.html", {
      method: "PUT",
      headers: { ...ghHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "Atualiza Ruby pelo editor administrativo",
        content: Buffer.from(input.html, "utf8").toString("base64"),
        sha: file.sha,
        branch: GITHUB_BRANCH
      })
    });
    const result = await writeResponse.json();
    if (!writeResponse.ok) {
      return json(502, { error: "O GitHub recusou a publicação. Confira o token e a permissão Contents: Read and write.", detail: result.message || "Erro do GitHub." });
    }
    return json(200, { ok: true, sha: result.content.sha, commit: result.commit.sha });
  } catch (error) {
    return json(500, { error: "Erro interno ao publicar.", detail: error.message || "Erro desconhecido." });
  }
};
