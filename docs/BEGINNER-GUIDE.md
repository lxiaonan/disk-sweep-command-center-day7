# Beginner Guide | 小白使用文档

## 中文

### 这个项目适合谁

- C 盘、下载目录、项目目录越来越乱，但又不敢乱删的人
- 想先看清空间占用，再决定清理顺序的人
- 需要一个“先分析、再审查、最后导出计划”的安全流程的人

### 先理解它不是干什么的

- 它不是一键清理神器。
- 它不会在网页里直接帮你删文件。
- 它更像一个清理前的“分析和计划工作台”。

如果你想要的是“闭眼一键删”，这个项目故意不走那条危险路线。

### 第一次使用时最推荐的方式

1. 先点“加载示例”。
2. 看 Step 1 到 Step 4 的流程分别在干什么。
3. 熟悉后再导入你自己的真实文件夹。

### 导入自己的文件夹前，先选什么最合适

- 最适合先试的是下载目录、桌面、某个项目目录、某个素材目录
- 不建议第一次就拿整个 C 盘去尝试
- 先从一个你相对熟悉、而且确实经常变大的目录开始

### 最稳妥的小白使用顺序

#### Step 1：导入与扫描

1. 点击“选择文件夹”。
2. 选一个你要分析的本地目录。
3. 等扫描完成后，先看顶部指标和状态说明。
4. 然后重点看四块：扩展名分布、目录热区、大文件列表、噪音目录。

#### Step 2：候选审查

1. 这里不是让你立刻删除，而是先筛选值得复核的候选。
2. 你可以按重复候选、噪音目录、大文件来筛选。
3. 看准以后，再把项目加入“计划候选队列”。

#### Step 3：清理计划与导出

1. 这一块会把你确认过的候选整理成计划。
2. 复制 Markdown，适合发给自己留档或给同事看。
3. 导出 JSON，适合后续继续加工。
4. 如果你不确定某项该不该动，就先不要加进计划。

#### Step 4：C 盘严谨清理助手

这一块一定要谨慎理解：

- 它不会在网页里直接删文件
- 它只允许白名单目标
- 默认导出的 PowerShell 是 `DryRun = $true`
- 对目录类目标只清理目录内容，不删根目录本身
- 现在还可以导入本地扫描插件生成的 C 盘报告，看清最大目录、大文件、风险说明和可清理估算

第一次建议只考虑这两个相对安全的目标：

- 当前用户临时目录
- 回收站

`Windows Temp`、`Windows Update 下载缓存`、`Prefetch` 都要更谨慎，其中 `Prefetch` 只建议明确了解后果时再碰。

### 一个适合新手的清理流程

1. 先导入“下载”或某个项目目录。
2. 把明显重复的大文件、噪音目录加入计划。
3. 导出 Markdown，先人工看一遍。
4. 如果你还想顺手做 C 盘基础清理，再去 Step 4。
5. 只勾“当前用户临时目录”和“回收站”。
6. 勾选确认框，复制脚本。
7. 先看脚本内容，确认仍然是 `DryRun = $true`。
8. 真的理解之后，才考虑在 PowerShell 里手动执行预演。

### 如何使用 C 盘扫描插件

1. 在项目目录打开 PowerShell。
2. 运行下面的命令：

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\windows-c-drive-cleaner.ps1 -Mode Scan -OutputPath .\c-drive-cleanup-report.json
```

3. 等待扫描完成。C 盘比较大时可能需要几分钟。
4. 回到网页 Step 4。
5. 点击“导入扫描 JSON”。
6. 选择刚生成的 `c-drive-cleanup-report.json`。
7. 先看“白名单可清理估算”，这部分通常最适合先处理。
8. 再看“最大目录”和“大文件”，它们主要用于定位问题，不代表可以直接删。

### 风险等级怎么理解

- 低风险：通常是临时文件、缩略图缓存、回收站这类可重建或已经被移入回收站的内容。
- 中风险：可能能清，但要看时机和用途，例如 Windows Update 缓存、CrashDumps、个人下载目录。
- 高风险：系统目录、应用安装目录、用户资料根目录，通常不应该手动删除。
- 禁止删除：休眠文件、虚拟内存、启动相关文件，只能通过系统设置处理。

### 新手最常见的误区

- 误区 1：刚打开就想分析整个系统盘。
  范围太大时，信息也会很多，新手更适合从具体目录开始。
- 误区 2：看到重复候选就直接删。
  重复只是高概率信号，不代表所有副本都能删。
- 误区 3：把 Step 4 当成一键系统清理。
  这块是严谨助手，不是自动危险执行器。

### 重要安全提醒

- 不要在没看懂脚本的情况下把 `DryRun` 改成真实删除
- 不要同时勾太多系统级目标
- 不要把这个工具当成系统优化万能药，它更适合做“安全分析和计划”

### 数据和隐私

- 文件分析主要在浏览器本地完成。
- 页面不会直接上传你的目录内容去远端分析。
- 历史快照和计划主要留在当前浏览器环境里，重要结果请导出。

### 本地运行

```bash
python -m http.server 4177
```

然后访问 `http://127.0.0.1:4177/`。

## English

### Who This Is For

- People whose C drive, downloads, or project folders keep growing but who do not want to delete recklessly
- Anyone who wants to understand storage usage before cleaning
- People who prefer a safer flow of analyze, review, then export a cleanup plan

### What It Is Not

- It is not a one-click cleaner.
- It does not delete files directly from the webpage.
- It is closer to a cleanup analysis and planning workbench.

This safety boundary is intentional.

### Best First-Time Approach

1. Click `Load Demo` first.
2. Understand what Step 1 through Step 4 each do.
3. Only then import one of your real folders.

### What Folder To Start With

- A downloads folder
- A desktop folder
- A project workspace
- A media or asset folder you already know well

Do not start with the whole C drive on your first try.

### Recommended Beginner Workflow

#### Step 1: Import And Scan

1. Click `Choose Folder`.
2. Select a local directory you want to inspect.
3. Wait for the scan to complete and review the top metrics.
4. Focus on extension breakdown, folder hotspots, large files, and noisy directories first.

#### Step 2: Review Candidates

1. This step is for review, not immediate deletion.
2. Filter by duplicate candidates, noisy directories, or large files.
3. Add only the items you truly want to investigate into the review queue.

#### Step 3: Build And Export The Cleanup Plan

1. This step turns reviewed items into a structured cleanup plan.
2. Copy Markdown for your own checklist or team review.
3. Export JSON for later processing.
4. If you are unsure about an item, leave it out of the plan for now.

#### Step 4: Strict C Drive Cleanup Assistant

Read this part carefully:

- it does not delete anything from the webpage
- it only supports allowlisted targets
- the exported PowerShell stays at `DryRun = $true` by default
- folder targets remove children inside the folder, not the root folder itself
- you can now import a JSON report from the local C drive scanner plugin to see largest folders, large files, risk notes, and cleanup estimates

For a first try, the safest targets are usually:

- current user temp directory
- Recycle Bin

`Windows Temp`, `Windows Update download cache`, and especially `Prefetch` require more caution.

### A Beginner-Friendly Cleanup Flow

1. Import `Downloads` or one project folder first.
2. Add obvious large duplicates or noisy directories into the plan.
3. Export Markdown and review it manually.
4. If you still want basic C drive cleanup help, move to Step 4.
5. Select only `Current user temp directory` and `Recycle Bin`.
6. Tick the confirmation box and copy the script.
7. Read the script and confirm it still says `DryRun = $true`.
8. Only after understanding it should you consider running the preview manually in PowerShell.

### How To Use The C Drive Scanner Plugin

1. Open PowerShell in the project folder.
2. Run this command:

```powershell
powershell -ExecutionPolicy Bypass -File .\tools\windows-c-drive-cleaner.ps1 -Mode Scan -OutputPath .\c-drive-cleanup-report.json
```

3. Wait for the scan to finish. A large C drive can take several minutes.
4. Go back to Step 4 in the webpage.
5. Click `Import scan JSON`.
6. Select the generated `c-drive-cleanup-report.json`.
7. Start with the allowlist cleanup estimates.
8. Treat largest folders and large files as investigation leads, not automatic delete targets.

### Understanding Risk Levels

- Low risk: usually temp files, thumbnail cache, or Recycle Bin storage.
- Medium risk: potentially cleanable, but timing and context matter, such as Windows Update cache, crash dumps, or personal downloads.
- High risk: system folders, app installation folders, and user profile roots. Do not delete manually.
- Critical: hibernation, pagefile, swapfile, and boot-related files. Use Windows settings, not manual deletion.

### Common Beginner Mistakes

- Mistake 1: trying to inspect the whole system drive immediately.
  Beginners should start with one specific and familiar folder.
- Mistake 2: deleting everything that looks duplicated.
  Duplicates are strong signals, not automatic deletion approvals.
- Mistake 3: treating Step 4 like a one-click Windows cleaner.
  It is a strict assistant, not a dangerous automation shortcut.

### Important Safety Reminders

- Do not switch off `DryRun` unless you fully understand the script
- Do not select too many system-level targets at once
- Do not treat this as a magic system optimization tool; it is a safer analysis and planning product

### Data And Privacy

- File analysis runs mainly in the browser.
- The app does not need to upload folder contents to a remote server for the main workflow.
- Snapshots and plans mainly stay in the current browser environment, so export important results.

### Run Locally

```bash
python -m http.server 4177
```

Then open `http://127.0.0.1:4177/`.
