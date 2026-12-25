**[在线体验公益编辑部 →](https://yuan1w.github.io/open-editorial-studio/)**　无需登录、下载或 API Key

# 公益编辑部 · Open Editorial Studio

面向公益团队的内容创作工作台。把活动记录、访谈和照片放在一起，**用同一组素材对比三种写法，改稿时随时回看出处**，最后整理成图文或口播短片。

[下载离线演示](https://github.com/Yuan1w/open-editorial-studio/raw/refs/heads/main/demo.html) · [用自己的素材创作](#用自己的素材创作) · [接入模型](#接入模型) · [开发与测试](#开发与测试)

[![在线演示中，同一份书箱活动记录分别以现场记录、提问切入和编辑手记呈现，每版都列出素材依据](docs/compare.png)](https://yuan1w.github.io/open-editorial-studio/)

## 从一只书箱试起

志愿者背着 **32 本绘本**，在三个村子的借阅点之间轮换。这条记录要发给第一次了解项目的读者，你会从书箱里的书写起，还是先问一句「这些书怎么到达下一个村子」？

在[在线演示](https://yuan1w.github.io/open-editorial-studio/)里，试着做一次编辑选择。

1. 打开 **创作空间 → 写图文**，选择「一只会旅行的书箱」。
2. 点击 **下一步 → 全选本组**，把一条活动记录和两张配图放进同一篇稿件。保留默认的短文案，进入创作方向页。
3. 点击 **生成三版对比**，并排查看「现场记录」「提问切入」「编辑手记」的开头和素材依据。
4. 点击 **选这版编辑**，调整标题、正文和图片顺序，展开「生成时的素材出处」核对原始记录。

<details>
<summary>查看创作空间和图文编辑器</summary>

![创作空间中的写图文和做口播入口](docs/studio.png)

![编辑器内可调整文案和配图，并查看生成时的素材出处](docs/editor.png)

</details>

## 两种使用方式

| | 公益编辑部 · 交互演示 | 山野编辑部 · 本地工具 |
| --- | --- | --- |
| 适合 | 体验从选材到审稿的流程 | 导入自己的资料、保存版本、导出作品 |
| 入口 | [在线打开](https://yuan1w.github.io/open-editorial-studio/) 或下载 [demo.html](https://github.com/Yuan1w/open-editorial-studio/raw/refs/heads/main/demo.html) | [下载仓库 ZIP](https://github.com/Yuan1w/open-editorial-studio/archive/refs/heads/main.zip)，解压后打开 `index.html` |
| 素材 | 虚构人物、活动档案和占位插画 | 自己的文字、文档和图片，也可使用虚构示例 |
| 生成方式 | 内置模拟响应，展示交互流程 | 默认离线模板，可选接入模型 |

两个界面独立运行，数据不互通。在线演示中的上传、平台连接和模型调用均未接入真实服务。

## 用自己的素材创作

用桌面版 Edge 或 Chrome 打开解压目录里的 `index.html`，保留同级的 `web/` 文件夹。基础编辑无需安装 Node.js。

| 工作环节 | 能做什么 |
| --- | --- |
| 整理素材 | 导入 TXT、Markdown、DOCX 正文和 PNG、JPEG、WebP 图片。按人物、标签或原文查找，标记使用许可与核实状态。 |
| 选择写法 | 跨记录选材，从六种写作方向中选择一种，生成长图文、短文案或口播脚本的三版草稿。 |
| 核对出处 | 展开来源卡查看原文。编辑器检查引用编号、使用权限和篇幅，并提示未核实的事实及原文中找不到的数字。 |
| 保留修改 | 保存多个版本，对照和恢复历史稿件，记录待核实的问题与编辑备注。 |
| 导出作品 | 下载 TXT 文稿，导出含 Markdown 与竖版 PNG 的图文包，或生成字幕短片。macOS 本地服务可另加系统配音。 |

### 试试把 32 本改成 99 本

在本地工具中找到「一只会旅行的书箱」，点击 **用它创作 → 生成三版草稿**，选用第一版。把正文里的 `32` 改为 `99`，右侧会显示「原文未找到的数字：99」。展开「来源核对」，就能对照原文修改。

![本地编辑器在右侧提示数字 99 未在来源中出现，下方展开的原文写着 32 本绘本](docs/check.png)

**引用完整不代表事实正确。** 例如把「32 本绘本」改成「32 位读者」，数字依然能在原文中找到。人物、单位、引语和因果关系仍需人工核对。来源卡更新后，旧稿展示的来源也会变化。

## 接入模型

默认模式按规则节选和排列素材。需要模型写作、定向改稿或图片描述时，使用 Node.js 22.9 及以上版本，推荐 Node.js 24。

1. 在仓库根目录将 [`.env.example`](.env.example) 复制为 `.env`，填写以下配置。密钥仅放在本地服务端。
2. 运行 `npm start`，打开 [本地工作台](http://127.0.0.1:8797/)。
3. 点击右上角的 **本地模式 → 启用模型生成**。修改配置后需重启服务。

| 环境变量 | 用途 |
| --- | --- |
| `LLM_BASE_URL` | 兼容 Chat Completions 的基础地址，通常以 `/v1` 结尾 |
| `LLM_MODEL` | 支持 JSON 对象输出的模型名。图片描述还需要视觉能力 |
| `LLM_API_KEY` | 模型服务密钥，请勿提交到 Git |

每次模型操作会先请求确认，再将相关文字或图片发给配置的服务。处理公益资料前，请核实授权范围，去除不必要的身份信息和联系方式。

<details>
<summary>浏览器存储、图片和短片导出限制</summary>

- 本地工具使用浏览器的 `localStorage`，空间有限。切换浏览器、移动文件或清理站点数据可能导致记录不可见。右上角可导出 JSON 存档，目前不支持自动导回。
- 每条素材关联一张封面。上传图片会压缩，默认插画仅供示意。图文卡片标题最多显示两行，导出前请检查裁切与分页。
- 录制短片时保持页面在前台，格式取决于浏览器。字幕按页平均分配时长。macOS 配音依赖 `say`、Tingting 语音和 `afconvert`。
- 当前工具面向个人本地使用，不提供多人同步、音视频转写或平台自动发布。服务仅监听本机，请勿直接暴露到公网。

</details>

## 开发与测试

仓库已包含浏览器端依赖，可直接运行以下命令。

```sh
git clone https://github.com/Yuan1w/open-editorial-studio.git
cd open-editorial-studio
npm test         # 检查来源、权限、数字和创作方向规则
npm run build    # 将本地工具打包为 dist/studio.html
npm start        # 启动本地工具和可选的模型、配音服务
```

| 想修改的部分 | 从这里开始 |
| --- | --- |
| 创作方向、篇幅与引用校验 | [web/editorial.js](web/editorial.js) · [测试用例](tests/editorial.test.js) |
| 模型指令 | [三版生成](skills/generate.md) · [定向改稿](skills/revise.md) · [图片描述](skills/describe.md) |
| 本地界面、存储与导出 | [web/app.js](web/app.js) · [样式](web/style.css) · [插画](web/art.js) |
| 模型代理、配音与单文件打包 | [server.mjs](server.mjs) · [build.mjs](build.mjs) |

GitHub Pages 使用 `gh-pages` 分支的 `index.html`，内容来自主分支的 [demo.html](demo.html)。更新在线演示时需单独同步该分支。`npm run build` 只打包山野编辑部。

## 许可

本仓库公开展示源代码。部分编辑逻辑改编自团队项目，项目级许可证待贡献者和权利人确认，目前未授予整体项目的再分发许可。第三方 JSZip 按 MIT 条款使用，详见[许可原文](web/vendor/LICENSE.markdown)。
