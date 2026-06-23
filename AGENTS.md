# 单词拔河游戏协作说明

## 项目目标

做一个面向中小学生和触摸大屏的英语单词拔河 PK PWA。左右两队同时答题，答对给本队加分并拉动绳子，答错冷却 1 秒。目标是把背单词变成课堂可互动、可复玩的 PK 赛。

## 技术栈

- Vite + React + TypeScript。
- 浏览器端 PWA，优先支持桌面、手机和触摸大屏。
- 资产脚本使用 Node ESM，`fetch` 走 Node 内置实现。
- 角色图像通过 RunningHub 生成，密钥只从 `RUNNINGHUB_API_KEY` 环境变量读取。

## 角色分工

- 游戏逻辑：负责回合、拉力、胜负、题目判定和难度曲线。
- UI/交互：负责主界面、答题控件、反馈动效、响应式布局。
- 题库：负责单词、释义、干扰项、分级和本地数据结构。
- 资产管线：负责角色 prompt、RunningHub 调用说明、生成结果下载和角色 manifest。
- 部署：负责构建、PWA 配置、静态托管和环境变量说明。

## 玩法约定

- 单局围绕一根拔河绳展开，双方角色站在绳子两端。
- 左右双方各有独立题流和独立答题区。
- 题型固定为英文单词选择正确中文释义。
- 答对：本队得 1 分，并把绳子向本队方向拉动。
- 答错：本队进入 1 秒冷却，冷却结束后才能继续答题。
- 胜利阈值按比赛时间压缩：0 秒领先 5 题，20 秒领先 4 题，40 秒领先 3 题，60 秒领先 2 题。
- 60 秒后进入白热化，启用速度线、爆发状态和紧张反馈。

## 题库约定

- 题库数据应结构化，至少包含单词、中文释义、四个选项、难度。
- CSV 模板字段固定为 `word,correct,optionA,optionB,optionC,optionD,difficulty`。
- 干扰项应来自同级词库，避免明显不相关选项。
- 后续可扩展例句、发音、错题记录和复习权重。
- 不在题库中写入用户隐私信息。

## 资产约定

- 角色固定为 6 个真实 IP 自用角色 manifest，定义在 `src/assets/characters.ts`。
- 角色 ID：`sun-wukong`、`ultraman`、`superman`、`kfc-grandpa`、`mcdonald-clown`、`sumo`。
- 按用户要求使用真实 IP 角色，公开部署风险由用户自行接受。
- prompt 由 `scripts/make-character-prompts.mjs` 输出到 `generated/prompts/`。
- RunningHub 调用脚本为 `scripts/runninghub-image.mjs`。
- 生成图片结果先进入 `generated/`，人工确认后再接入正式资源路径。
- 生成图经人工确认后裁切为 `public/characters/<character-id>-sheet.webp`。

## 部署约定

- 本项目按静态前端部署，构建命令为 `npm run build`。
- 本地开发命令为 `npm run dev`。
- RunningHub API Key 不属于前端运行时配置，不应暴露给浏览器包。
- 任何需要调用 RunningHub 的操作都应在本地脚本或服务端环境执行。

## 敏感信息规则

- 严禁写入真实 API Key、Cookie、Token、私钥或带签名的长期凭证。
- RunningHub 密钥统一引用 `RUNNINGHUB_API_KEY`。
- 示例中只能使用占位符，不能使用个人 RTF、聊天记录或终端输出里的真实密钥。
- 如果发现敏感信息已进入源码或文档，应停止扩散并通知负责人轮换密钥。
