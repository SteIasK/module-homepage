# Module Homepage

[![GitHub release](https://img.shields.io/github/v/release/SteIasK/module-homepage?style=flat-square)](https://github.com/SteIasK/module-homepage/releases)
[![Minimum Obsidian version](https://img.shields.io/badge/Obsidian-%E2%89%A51.5.0-7c3aed?style=flat-square)](https://obsidian.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](./LICENSE)

简洁大方、可设为默认新标签页的模块化 Obsidian 主页。颜色全部来自主题 CSS 变量（任何主题 / 明暗模式自动适配），默认无边框扁平风格，响应式基于容器查询，缩放与窄分栏下不遮挡。

![alt text](image.png)

## ✨ 特性

- **接管新标签页**：新开标签页即是主页，也可作为独立视图固定到侧栏
- **模块化**：所有卡片可开关、拖拽排序、半宽/全宽两档宽度，点标题收缩/展开（收起时标题栏显示核心信息）
- **主题适配**：零硬编码颜色，强调色 / 卡片透明度 / 圆角 / 毛玻璃 / 整体缩放可调
- **数据归你所有**：备忘与待办写入普通 Markdown 笔记，可同步、可手动编辑，写前自动备份

## 🧩 模块

**固定区域（顶部）**

| 模块 | 说明 |
|---|---|
| 自定义格言 | 显示一句自己设置的格言/标语 |
| 时钟 | 大时钟、问候语、农历（系统内置中国历，无需联网） |
| 搜索栏 | 笔记模糊搜索 + 百度/必应/Google 网页搜索（下拉切换） |
| 快捷操作 | 命令 / 文件 / 网址 三类按钮，网格排列，页内即可增改 |

**卡片区域（可排序、可收缩）**

| 模块 | 说明 |
|---|---|
| 高效统计 | 笔记数 / 使用天数 / 仓库体积 / 本周待办 + 新增折线图 + 待办柱状图（手写 SVG，跟随主题） |
| 备忘录 | 回车即存，写入 `Dashboard/备忘录.md` |
| 待办事项 | `@2026-09-10` 语法设截止日，勾选完成、自动归档 |
| 日历 | 完整月历，标记今天与有笔记的日子，点击打开/创建日记 |
| 活跃热力图 | 按创建/修改时间日聚合，格子自适应卡片宽度 |
| 时间进度 | 年 / 月 / 周进度条 |
| 倒计时 | 纪念日与目标日剩余天数，卡片内直接添加 |
| 一言 | hitokoto 随机句子 |
| 番茄钟 | 专注/休息计时，完成次数按天记录 |
| 最近编辑 / 手气不错 / 历史上今天 | 最近动过的笔记、随机打开一篇、往年同日的笔记 |
| 微信读书 | 官方 Agent 网关（API Key），阅读时长统计 + 在读书目 |
| 天气 | Open-Meteo 免费接口，城市搜索定位，未来三天预报 |
| 外部数据 | 通用 JSON 接口卡片：任意接口 + 取值路径 + 模板，即可自定义数据源 |

## 📦 安装

### 方式一：BRAT（推荐，跟随更新）

1. 先安装并启用 [BRAT](https://github.com/TfTHacker/obsidian42-brat) 插件
2. 命令面板（Ctrl+P）→ 执行 **`Brat: Add a beta plugin for testing`**
3. 输入仓库地址：

   ```
   SteIasK/module-homepage
   ```
4. 回车确认，然后在设置 → 第三方插件中启用 **Module Homepage**

之后 BRAT 会自动检测更新；也可以在命令面板执行 `Brat: Update plugins` 手动更新。

### 方式二：手动安装

1. 下载 [latest release](https://github.com/SteIasK/module-homepage/releases) 中的 `main.js`、`styles.css`、`manifest.json`
2. 放到 `你的仓库/.obsidian/plugins/module-homepage/` 目录下
3. 设置 → 第三方插件 → 刷新并启用

## 🚀 使用

- **新标签页**：Ctrl+T 新建空标签页即为主页；或点击左侧栏 🏠 图标 / 命令「打开主页（新标签页）」
- **卡片收缩**：点击卡片标题收缩/展开，收起时标题旁显示该模块的核心信息
- **模块管理**：设置 → Module Homepage → 模块布局：拖拽排序、半宽/全宽、胶囊开关；点齿轮进入各模块的细节设置
- **待办语法**：输入 `买牛奶 @2026-09-10` 回车，自动带上截止日 📅

## 🛠️ 开发

```bash
npm install
npm run dev     # 增量构建（watch）
npm run build   # 类型检查 + 生产构建
```

源码结构：

```
src/
  main.ts            插件入口
  settings.ts        设置页
  module-settings.ts 模块二级设置弹窗
  types.ts           类型与默认配置
  core/              接管管理器 / 渲染器 / 注册表 / 存储 / API / 视图
  widgets/           各功能模块
  lib/               SVG 图表 / 农历 / DOM 工具
```

## 📄 License

[MIT](./LICENSE) © [SteIasK](https://github.com/SteIasK)
