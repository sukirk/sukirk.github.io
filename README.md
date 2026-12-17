# gonotex GitHub Pages 博客模板（Astro 7）

这是 `dsh-gonotex` 博客发布功能的配套 Astro 模板：笔记留在 gonote vault 的 `blogs/` 里，右键发布时由 gonotex 写入本仓库的 `src/content/blog/` 与 `public/blog-assets/`，GitHub Actions 再构建并部署到 GitHub Pages。

## 模板里有什么

- `astro.config.mjs`：显式切换 `unified()` 处理器 + `remark-math` + `rehype-katex`，并内置小 rehype 插件给表格加 `.table-scroll` 横向滚动容器。
- `src/content.config.ts`：博客内容集合，要求 `title`、`pubDate`；支持 `description`、`tags`、`draft`。
- `src/pages/index.astro`、`src/pages/blog/index.astro`：文章列表。
- `src/pages/blog/[...slug].astro`：支持 `blogs/` 内任意层级的文章路由 `blog/<路径>/`。
- `src/layouts/BaseLayout.astro`：KaTeX CSS、原生 `<dialog>` 图片 lightbox、点击/键盘放大。
- `src/styles/global.css`：GFM 排版、宽表横向滚动、KaTeX 公式横向滚动、明暗配色。
- `.github/workflows/deploy.yml`：`withastro/action@v6` + `actions/deploy-pages@v5`。
- 已提交 `package-lock.json`（`withastro/action` 需要 lockfile）。

`site` 在 Actions 里由 `GITHUB_REPOSITORY_OWNER` 自动推导为 `https://<owner>.github.io`；本地构建可用 `BLOG_SITE=https://<user>.github.io npm run build` 覆盖。默认按 `<user>.github.io` 用户站点、`base: "/"` 配置；若改用项目站点，需要取消 `astro.config.mjs` 的 `base: '/<repo>'` 并把 `base` 同步到 gonotex 的 `gonote-blog.json`。

> GitHub Free 只能为 **public** 仓库发布 Pages。GitHub Pages 站点本身始终公开；不要把私密内容放进 `blogs/`。

## 一次性设置

以下命令以 `<user>` 为 GitHub 用户名、`<user>.github.io` 为仓库名。

### 1. 创建并推送博客仓库

1. GitHub 右上角 **New repository**：Repository name 填 `<user>.github.io`，选 **Public**，不要勾选 Add a README（保持空仓库）。
2. 在本机把模板复制进克隆目录并推送首个 commit：

```bash
git clone git@github.com:<user>/<user>.github.io.git
# 模板在 dsh-gonotex 插件包的 examples/github-pages-blog/
cp -R /path/to/dsh-gonotex/examples/github-pages-blog/. <user>.github.io/
cd <user>.github.io
# 模板里可能带了本地 node_modules/dist，复制后先清理：
rm -rf node_modules dist .astro
npm ci
BLOG_SITE=https://<user>.github.io npm run build   # 可选：本地确认能构建
git add .
git commit -m "init Astro blog"
git push -u origin main
```

> 必须是**有首个 commit 的非空仓库**。gonotex 只通过 Git Data API 追加/删除文件，不会替空仓库创建初始 commit。

### 2. 开启 Pages Source = GitHub Actions

1. 打开仓库 **Settings → Pages**（左侧菜单 Pages）。
2. 在 **Build and deployment → Source** 下拉框选 **GitHub Actions**（不要选 Deploy from a branch）。
3. 打开仓库 **Actions** 标签，等待 `Deploy to GitHub Pages` 工作流出现并跑完 build + deploy 两个 job；如果没自动触发，点 **Run workflow** 或再 push 一个 commit。
4. 成功后 Pages 页面会显示站点地址；访问 `https://<user>.github.io/`。部署初期可能需要几十秒到几分钟。

工作流权限已写好：`contents: read`、`pages: write`、`id-token: write`，并使用 `github-pages` environment；不要改成用分支部署。

### 3. 创建 fine-grained PAT

1. 右上角头像 → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**。
2. **Token name**：`gonotex-blog`；**Expiration**：建议 90 天或 1 年。
3. **Resource owner**：你的账号；**Repository access** → **Only select repositories** → 只选 `<user>.github.io`。
4. **Repository permissions**：
   - **Contents: Read and write**（必需，Git Data API 写入/删除文章和附件）
   - **Metadata: Read-only**（选中仓库后自动带）
   - **Actions: Read-only**（可选，用于部署状态查询）
   - **Pages: Read-only**（可选）
   - **不要**开 `Workflows`：gonotex 不写 `.github/workflows/`。
   - 不需要 `Administration` 权限。
5. 生成后立即复制 token（`github_pat_...`）；离开页面后不会再显示完整值。

### 4. 配置 gonotex 插件

**配置文件**：`$DSH_HOME/gonote-blog.json`（本环境是 `/home/drlong/dsh-v0.3/.dsh/gonote-blog.json`；未设置 `DSH_HOME` 时为 `~/.dsh/gonote-blog.json`）。

```json
{
  "version": 1,
  "owner": "<user>",
  "repo": "<user>.github.io",
  "branch": "main",
  "siteUrl": "https://<user>.github.io",
  "base": "/"
}
```

保存后无需重启；每个发布/删除请求都会重新读取配置。也可以用 `POST /api/gonote/blog/config`（需 DSH 登录态；body 传上述字段，可选 `token`）让 Host 校验并写入。

**PAT 存放**：写进 DSH 凭据库 `$DSH_HOME/.credentials.yaml` 的 `refs`（文件权限保持 `600`）：

```yaml
version: 1

refs:
  GONOTE_BLOG_GITHUB_TOKEN: github_pat_你的token
```

- 只替换/追加 `GONOTE_BLOG_GITHUB_TOKEN` 这一行，保留文件里原有的其他 `refs` 与 `records`。
- 不要写进 `gonote-blog.json`、vault、Markdown 或 git 仓库。
- DSH 的凭据存储会监听文件变更并热加载；重启 DSH 也会重新加载。
- 也可通过 `POST /api/gonote/blog/config` 传 `{ "token": "github_pat_..." }`，Host 会调用 `credentials.set('GONOTE_BLOG_GITHUB_TOKEN', token)` 保存且永不回显 token；未挂载可写凭据服务时返回 501，此时用上面的文件方式。
- 环境变量 `GONOTE_BLOG_GITHUB_TOKEN` 仅作为凭据库中没有值时的回退。

### 5. 在 gonotex 中发布

1. 确保 gonote vault 有 `blogs/` 目录，把文章写成 `blogs/*.md` 或 `blogs/子目录/*.md`（`blogs/attachments/` 下的文件不会被当成文章）。
2. 在 gonotex 文件树里右键博文：
   - **发布/更新到博客**：首次写入远端并创建 commit；再次点击更新同一路径（未变化不会产生空 commit）。
   - **从博客删除**：删除远端文章及不再被引用的附件；**本地笔记保留**。
3. 在博客笔记编辑器中粘贴/拖入图片时，gonotex 会把图片存到 `blogs/attachments/` 并插入相对路径；发布时只上传这篇文章实际引用的附件。
4. 远端映射固定为：
   - `blogs/<rel>.md` → `src/content/blog/<rel>.md` → `https://<user>.github.io/blog/<rel>/`
   - `blogs/attachments/<file>` → `public/blog-assets/<file>` → `https://<user>.github.io/blog-assets/<file>`
5. 发布只改远端副本：自动补 `title`/`pubDate`、把附件链接改写为绝对博客 URL；vault 原文和相对链接不变。公式 `$...$` / `$$...$$` 由 KaTeX 渲染，GFM、宽表滚动和图片 lightbox 已包含在模板中，不实现 microtask 块。

## 常见问题

- **发布报 `not-found` / 403**：确认仓库非空、分支名与 `gonote-blog.json` 一致、PAT 未过期且对 **该仓库** 有 `Contents: Read and write`；首次使用需先按上面步骤推送模板。
- **发布成功但页面 404**：看 Actions 是否成功、Pages Source 是否为 GitHub Actions、`siteUrl`/仓库名是否匹配；部署有延迟。
- **修复或轮换 PAT**：重新生成后替换 `$DSH_HOME/.credentials.yaml` 中的 `GONOTE_BLOG_GITHUB_TOKEN` 即可，无需改代码或重启。
- **公式显示为源码**：不要删除 `@astrojs/markdown-remark` 的 `unified(...)` 配置；Astro 7 默认的 Sätteri 不会执行 remark/rehype 插件。
- **附件太大**：GitHub 单文件硬限 100 MiB；gonotex 上传上限 25 MiB。站点总大小建议控制在 1 GB 内，大文件请用外链。
