# 磁盘清理指挥台 | Disk Sweep Command Center

## 中文介绍

### 这是什么

这是一个本地优先的文件空间分析与清理计划网站。你把一个本地文件夹拖进浏览器后，它会直接在前端统计总容量、扩展名分布、目录热区、大文件、噪音目录和重复候选，并生成一个可审阅的清理计划。

它不是“自动删文件”的危险工具，也不是只会展示一个饼图的玩具页面。它更像一个清理前的决策工作台：先看清占用，再挑候选，最后导出一个安全计划。

### 为什么今天做这个

今天选这个题，来自同日需求信号里非常明确的一类痛点：

- [LINUX DO: 请问各位大佬清理 C 盘都用什么软件？](https://linux.do/t/topic/1953093)
- [掘金: AI Agent 清理 D 盘实录](https://juejin.cn/post/7516511146484381737)

这些讨论都在指向同一个现实问题：大家需要的不是一个“直接帮你删”的黑盒，而是一个能先把空间结构看明白、把候选风险说清楚、再自己决定如何清理的工作流工具。

### 创新点

- 不直接做危险删除，而是把“磁盘扫描 + 候选审查 + 清理计划导出”串成一个更安全的三段式流程
- 在纯静态前端里完成真实本地文件夹分析，不依赖服务器上传
- 把重复候选、噪音目录和大文件放进同一个计划队列，适合做实际清理前的 review

### 真实实现与 fallback

- 今天真实实现的是：本地文件夹导入、容量统计、扩展名和目录热区分析、大文件列表、噪音目录候选、重复候选分组、计划队列、Markdown/JSON 导出、历史快照对比，以及一个严格白名单的 C 盘清理助手
- 新增 Windows 本地扫描插件：`tools/windows-c-drive-cleaner.ps1` 可以真实扫描 C 盘，输出从大到小排序的目录、超大文件、白名单可清理目标、目录说明和删除风险，再导入网页审查
- 当前不会在网页里自动删除文件，也不会直接执行系统清理命令；这是刻意保留的安全边界，不是缺失能力
- C 盘助手只会导出白名单 PowerShell 脚本，默认 `DryRun = $true`，并且对目录类目标只清理“目录内容”而不是删除目录根本身
- 小文件重复候选支持进一步做浏览器内哈希确认；更大的文件仍以“同名 + 同大小”作为高可信候选信号

### 预览

![项目截图](./docs/screenshot.png)

![演示 GIF](./docs/demo.gif)

### 小白使用文档

- [详细小白使用文档（中英双语）](./docs/BEGINNER-GUIDE.md)

### 功能

- 导入本地文件夹并在浏览器中完成分析
- 查看扩展名分布、目录热区和大文件列表
- 发现常见噪音目录，例如 `node_modules`、`dist`、`build`、缓存目录等
- 发现重复候选组，并估算潜在可释放空间
- 将重复候选、噪音目录和大文件加入统一的清理计划
- 保存历史快照，对比当前扫描和过去版本的变化
- 导出 Markdown 和 JSON 格式的清理计划
- 提供 C 盘严谨清理助手，只针对严格白名单目标生成默认预演的 PowerShell 脚本和规则 JSON
- 提供 C 盘扫描报告导入：先运行本地 PowerShell 插件，再在网页里查看最大目录、最大文件、风险分级和可清理估算
- 产品内置可见的中英文切换按钮

### 使用方式

1. 点击右上角“选择文件夹”，导入要检查的本地目录。
2. 在扫描结果里先看扩展名分布、目录热区和大文件。
3. 到候选审查区筛选重复候选、噪音目录或大文件。
4. 把确认值得处理的项目加入计划队列。
5. 在计划区复制 Markdown 或导出 JSON，作为你的清理清单。
6. 如果需要清理 C 盘，到 Step 4 勾选白名单目标，确认 DryRun 提示后再复制 PowerShell 或导出规则 JSON。

### C 盘扫描插件使用方式

在项目目录打开 PowerShell，运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\windows-c-drive-cleaner.ps1 -Mode Scan -OutputPath .\c-drive-cleanup-report.json
```

然后回到网页 Step 4，点击“导入扫描 JSON”，选择生成的 `c-drive-cleanup-report.json`。页面会显示：

- C 盘顶层目录从大到小排序
- 超过阈值的大文件
- 白名单清理目标的空间估算
- 每个项目是什么、风险等级、建议怎么处理

默认脚本不会直接删除文件。真正清理仍然需要你人工审查并保留 DryRun 预演。

### 本地运行

```bash
python -m http.server 4177
```

然后访问 `http://127.0.0.1:4177/`。

## English

### What It Is

Disk Sweep Command Center is a local-first storage analysis and cleanup planning website. After you import a local folder, the app analyzes total size, extension breakdown, folder hotspots, large files, noisy directories, and duplicate candidates directly in the browser, then turns them into a reviewable cleanup plan.

It is not a risky “auto-delete” tool, and it is not a toy chart page. It is a cleanup decision workbench: understand the space first, review the candidates second, export a safe plan last.

### Why Now

This project came from same-day demand signals that pointed to the same pain:

- [LINUX DO: What tools do you use to clean the C drive?](https://linux.do/t/topic/1953093)
- [Juejin: A real story of using an AI agent to clean a D drive](https://juejin.cn/post/7516511146484381737)

The shared need is clear: people do not want a black box that deletes blindly. They want a workflow that reveals structure, highlights risk, and lets them make the final decision themselves.

### Innovation

- Converts storage cleanup into a safer three-stage workflow: scan, review, then export a plan
- Performs real local folder analysis in a fully static frontend without uploading files to a server
- Unifies duplicate candidates, noisy directories, and large files inside one planning queue

### What Really Works Today

- The shipped build really supports local folder import, size analysis, extension and folder heat zones, large-file review, noisy directory candidates, duplicate grouping, cleanup planning, snapshot compare, Markdown/JSON export, and a strict allowlist C drive cleanup assistant
- It now includes a local Windows scanner plugin at `tools/windows-c-drive-cleaner.ps1`, which scans the C drive and exports a JSON report with largest folders, large files, cleanup estimates, explanations, and delete-risk labels
- The app does not delete files automatically in the webpage and does not run system cleanup commands directly; that is an intentional safety boundary, not a fake missing feature
- The C drive assistant only exports an allowlist PowerShell script with `DryRun = $true` by default, and folder targets remove children inside the folder instead of deleting the root folder itself
- Smaller duplicate candidates can be verified with an in-browser hash; larger files still use same-name plus same-size as a strong candidate signal

### Preview

![Project screenshot](./docs/screenshot.png)

![Demo GIF](./docs/demo.gif)

### Beginner Guide

- [Detailed beginner guide in Chinese and English](./docs/BEGINNER-GUIDE.md)

### Features

- Import a local folder and analyze it directly in the browser
- Inspect extension breakdown, folder hotspots, and the largest files
- Surface noisy directories such as `node_modules`, `dist`, `build`, and cache folders
- Detect duplicate candidate groups and estimate reclaimable space
- Add duplicate groups, noisy directories, and large files into one cleanup plan
- Save snapshots and compare the current scan against previous scans
- Export the cleanup plan as Markdown or JSON
- Offer a strict C drive cleanup assistant that exports a DryRun PowerShell script and rules JSON for allowlisted targets only
- Import a real C drive scan report generated by the local PowerShell plugin and review sorted folder/file size, explanations, risk labels, and cleanup estimates
- Includes a visible Chinese and English language toggle in the product UI

### How To Use

1. Click `Choose Folder` and import the local directory you want to inspect.
2. Review the extension breakdown, folder hotspots, and large files first.
3. Filter duplicate candidates, noisy directories, or large files in the candidate review area.
4. Add the items you want to investigate into the plan queue.
5. Copy the Markdown plan or export JSON as your cleanup checklist.
6. If you want cautious C drive cleanup help, move to Step 4, choose allowlist targets, confirm the DryRun notice, then copy the PowerShell script or export the rules JSON.

### C Drive Scanner Plugin

Open PowerShell in the project folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\windows-c-drive-cleaner.ps1 -Mode Scan -OutputPath .\c-drive-cleanup-report.json
```

Then go back to Step 4 in the webpage, click `Import scan JSON`, and choose `c-drive-cleanup-report.json`. The page shows:

- top-level C drive folders sorted from largest to smallest
- large files above the threshold
- strict allowlist cleanup estimates
- what each item is, its risk level, and the recommended handling

The default workflow still does not delete files directly. Review first and keep DryRun rehearsal before any cleanup.

### Run Locally

```bash
python -m http.server 4177
```

Then open `http://127.0.0.1:4177/`.
