import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "GitHub仓库信息";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "github_live",
    description: "GitHub仓库信息：联网实时拉取最新数据。",
    parameters: {"repo":{"type":"string","description":"GitHub 仓库（owner/repo，如 uckkk/dsh-tax-income），默认uckkk/dsh-tax-income"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => (async (a) => {
  const repo = String(a.repo || "uckkk/dsh-tax-income");
  try {
    const ctl = AbortSignal.timeout(8000);
    const r = await fetch("https://api.github.com/repos/" + repo, { signal: ctl, headers: { "User-Agent": "dsh-plugin" } });
    if (r.status === 404) return { output: { error: "仓库不存在：" + repo } };
    const j = await r.json();
    return { output: { repo, stars: j.stargazers_count, forks: j.forks_count, open_issues: j.open_issues_count, language: j.language, description: j.description, updated_at: j.updated_at, license: j.license && j.license.spdx_id, note: "数据来自 GitHub API（实时）。未认证有速率限制。" } };
  } catch (e) {
    return { output: { error: "GitHub 查询失败（网络或服务不可达），请稍后重试" } };
  }
})(args),
  }));
}

export { apply, inject, name };
