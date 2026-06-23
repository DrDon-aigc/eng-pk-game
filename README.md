# 单词拔河 PK

面向中小学生和触摸大屏的英语单词拔河 PK PWA。当前上传版是纯绳子模式：进入游戏后倒计时 3 秒，左右两队答题拉动同一根绳子。

## 本地运行

```bash
npm install
npm run dev
```

## 测试与构建

```bash
npm test
npm run build
```

## 部署到 GitHub + Cloudflare Pages

本项目是 Vite + React 静态 PWA，推荐把代码推到 GitHub 后，用 Cloudflare Pages 连接 GitHub 仓库自动构建。

Cloudflare Pages 构建配置：

- Framework preset: `React (Vite)`，如果界面没有这个选项，选 `None` 也可以。
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: 留空，除非以后把项目放进 monorepo 子目录。
- Node.js version: 仓库已通过 `.nvmrc` 固定为 `22.16.0`。

首次上传到 GitHub：

```bash
git status
git add .
git commit -m "chore: switch deployment docs to cloudflare pages"
git push -u origin HEAD
```

如果这是一个全新的 GitHub 仓库，先在 GitHub 创建空仓库，再把远程地址换成你的仓库地址：

```bash
git remote set-url origin https://github.com/<your-name>/<repo-name>.git
git push -u origin HEAD
```

Cloudflare 操作路径：

1. 打开 Cloudflare Dashboard，进入当前账户。
2. 进入 `Workers & Pages`。
3. 选择 `Create application` -> `Pages` -> `Import from an existing Git repository`。
4. 连接 GitHub，并选择这个仓库。
5. 按上面的构建配置填写，保存并部署。
6. 部署成功后，Cloudflare 会给一个 `*.pages.dev` 访问地址。

本项目不需要在 Cloudflare Pages 里配置 `RUNNINGHUB_API_KEY`。RunningHub 只用于本地资产生成脚本，不能暴露到前端部署环境。

## 题库 CSV

在网页设置页下载模板，字段固定为：

```csv
word,correct,optionA,optionB,optionC,optionD,difficulty
```

`difficulty` 可填 `easy`、`medium`、`hard`。上传 CSV 后，同难度题库会被替换，并保存在本机 IndexedDB。
