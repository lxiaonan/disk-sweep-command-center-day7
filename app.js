const STORAGE_KEY = "disk-sweep-command-center-day7-state";
const NOISE_NAMES = ["node_modules", "dist", "build", ".next", ".nuxt", "coverage", "__pycache__", ".cache", "target", ".gradle", "tmp", "temp"];
const HASH_LIMIT_BYTES = 3 * 1024 * 1024;
const HISTORY_LIMIT = 8;
const C_DRIVE_RULES = [
  {
    id: "user-temp",
    risk: "safe",
    path: "%LOCALAPPDATA%\\Temp",
    zhTitle: "当前用户临时目录",
    enTitle: "Current user temp directory",
    zhDescription: "常见的安装临时文件、解压缓存和应用临时产物。",
    enDescription: "Common installer temp files, extracted caches, and app temporary artifacts.",
    mode: "remove-children"
  },
  {
    id: "windows-temp",
    risk: "caution",
    path: "%WINDIR%\\Temp",
    zhTitle: "Windows 临时目录",
    enTitle: "Windows temp directory",
    zhDescription: "系统级临时目录，建议只在空闲时并关闭安装任务后清理。",
    enDescription: "System-level temp directory. Clean it only when no installers or updates are running.",
    mode: "remove-children"
  },
  {
    id: "prefetch",
    risk: "manual",
    path: "%WINDIR%\\Prefetch",
    zhTitle: "Prefetch 预读取缓存",
    enTitle: "Prefetch cache",
    zhDescription: "可清但收益通常有限，只建议手动确认后再启用。",
    enDescription: "Usually low-impact cleanup. Keep it manual-only and review carefully before enabling.",
    mode: "remove-children"
  },
  {
    id: "recycle-bin",
    risk: "safe",
    path: "Recycle Bin",
    zhTitle: "回收站",
    enTitle: "Recycle Bin",
    zhDescription: "清空回收站前，最好先确认没有待恢复文件。",
    enDescription: "Before emptying the Recycle Bin, confirm there is nothing you still want to restore.",
    mode: "recycle-bin"
  },
  {
    id: "windows-update-cache",
    risk: "caution",
    path: "%WINDIR%\\SoftwareDistribution\\Download",
    zhTitle: "Windows Update 下载缓存",
    enTitle: "Windows Update download cache",
    zhDescription: "适合系统更新完成后清理，不建议在更新过程中执行。",
    enDescription: "Useful after Windows Update completes, but avoid it while updates are running.",
    mode: "remove-children"
  }
];

const translations = {
  zh: {
    eyebrow: "先看清，再清理",
    title: "磁盘清理指挥台",
    subtitle: "导入本地文件夹，快速看清空间占用、重复候选和高风险噪音目录，再生成一个可审阅的清理计划。",
    chipImport: "本地文件夹导入",
    chipDuplicates: "重复候选分组",
    chipPlan: "安全计划导出",
    chooseFolder: "选择文件夹",
    loadDemo: "加载示例",
    metricFiles: "文件数",
    metricFilesHint: "等待导入",
    metricSize: "总容量",
    metricSizeHint: "只在浏览器本地分析",
    metricDuplicates: "重复候选",
    metricDuplicatesHint: "同名同大小优先分组",
    metricPlan: "计划项目",
    metricPlanHint: "可导出 Markdown / JSON",
    stepOne: "Step 1",
    scanTitle: "导入与扫描",
    saveSnapshot: "保存快照",
    clearSession: "清空当前",
    statusIdleTitle: "还没有开始扫描",
    statusIdleText: "选择一个本地文件夹后，应用会在浏览器里分析大小、扩展名、噪音目录和重复候选。",
    typeBreakdown: "扩展名分布",
    folderBreakdown: "目录热区",
    largeFilesTitle: "大文件列表",
    noiseTitle: "噪音目录",
    stepTwo: "Step 2",
    candidateTitle: "候选审查",
    duplicateGroups: "重复候选组",
    reviewQueue: "计划候选队列",
    stepThree: "Step 3",
    planTitle: "清理计划与导出",
    copyPlan: "复制 Markdown",
    exportJson: "导出 JSON",
    stepFour: "Step 4",
    cDriveTitle: "C 盘严谨清理助手",
    copyCDriveScanCommand: "复制扫描命令",
    copyCDriveScript: "复制 PowerShell",
    exportCDriveJson: "导出规则 JSON",
    cDriveStatusTitle: "默认只导出 DryRun 脚本",
    cDriveStatusText: "这个模式不会在网页里直接删文件。它只会基于严格白名单生成一个默认预演的 PowerShell 脚本，供你人工复核后再决定是否执行。",
    cDriveReportTitle: "C 盘扫描报告",
    cDriveReportHelp: "先运行本地扫描脚本，再导入 JSON 报告查看从大到小排序、目录说明和删除风险。",
    importCDriveReport: "导入扫描 JSON",
    cDriveReportEmpty: "还没有导入扫描报告。复制扫描命令，在项目目录运行后导入生成的 JSON。",
    cDriveReportImported: "C 盘扫描报告已导入。",
    cDriveScanCommandCopied: "扫描命令已复制。",
    cDriveTopFolders: "最大目录",
    cDriveLargeFiles: "大文件",
    cDriveCleanupEstimates: "白名单可清理估算",
    cDriveTotalMeasured: "已统计容量",
    cDriveDenied: "权限跳过",
    cDriveGeneratedAt: "生成时间",
    cDriveRiskLow: "低风险",
    cDriveRiskMedium: "中风险",
    cDriveRiskHigh: "高风险",
    cDriveRiskCritical: "禁止删除",
    cDrivePresetTitle: "白名单清理目标",
    cDriveScriptTitle: "脚本预览",
    cDriveConfirm: "我知道导出的脚本默认是 DryRun，只能在人工复核后手动执行。",
    cDriveNoSelectionTitle: "先选择至少一个白名单目标",
    cDriveNoSelectionText: "当前不会导出任何删除动作。建议从当前用户临时目录或回收站开始，避免一次覆盖过多系统区域。",
    cDriveManualTitle: "包含手动风险项",
    cDriveManualText: "你勾选了 Prefetch 一类低收益但更敏感的目标。请只在明确知道影响范围时再手动执行。",
    cDriveReadyTitle: "脚本已准备好，但仍是 DryRun",
    cDriveReadyText: "复制或导出的 PowerShell 脚本默认只预演将要处理的目标，不会直接执行删除。",
    cDriveRiskSafe: "安全白名单",
    cDriveRiskCaution: "谨慎",
    cDriveRiskManual: "仅手动",
    cDriveModeRemoveChildren: "仅清理目录内容",
    cDriveModeRecycleBin: "清空回收站",
    cDrivePathLabel: "目标路径",
    cDriveModeLabel: "执行方式",
    cDriveIncludedLabel: "加入导出脚本",
    cDriveConfirmNeeded: "先勾选脚本确认，再复制或导出。",
    cDriveCopied: "C 盘清理脚本已复制。",
    cDriveExported: "C 盘清理规则 JSON 已导出。",
    planListTitle: "计划列表",
    planPreviewTitle: "计划预览",
    snapshotTitle: "历史快照",
    compareTitle: "快照对比",
    safetyTitle: "安全说明",
    candidatePlaceholder: "搜索文件名或路径",
    filterAll: "全部候选",
    filterDuplicates: "重复候选",
    filterNoise: "噪音目录",
    filterLarge: "大文件",
    safety1: "这个工具不会自动删除文件，只会生成计划、摘要和可复制的路径清单。",
    safety2: "重复候选优先用“同名 + 同大小”，小文件会进一步做内容哈希提高可信度。",
    safety3: "噪音目录只是候选，不代表一定可以直接清理，请先人工确认。",
    safety4: "C 盘功能只会导出严格白名单脚本，默认 DryRun，且只删除目标目录内容而不是根目录本身。",
    emptyImport: "还没有扫描结果。",
    emptyCandidates: "当前没有符合条件的候选。",
    emptyPlan: "还没有加入计划的项目。",
    emptySnapshots: "还没有保存过快照。",
    emptyCompare: "选择一个历史快照后，可以看到容量和候选变化。",
    actionAddPlan: "加入计划",
    actionRemove: "移除",
    actionLoad: "载入",
    actionDelete: "删除",
    typeDuplicate: "重复候选",
    typeNoise: "噪音目录",
    typeLarge: "大文件",
    typePaths: "路径",
    typePotential: "潜在可释放",
    typeReason: "原因",
    typeCount: "数量",
    typeSource: "来源",
    typeNotes: "建议",
    typeSnapshotDelta: "变化",
    typeFiles: "文件",
    typeFolders: "目录",
    typeDuplicateGroups: "重复组",
    typePlan: "计划项",
    planLead: "清理计划概览",
    planSummary: "建议先处理重复候选和确认过的噪音目录，再决定是否挪动大文件。",
    planGenerated: "生成时间",
    compareNoActive: "当前没有活跃扫描。",
    compareFiles: "文件数变化",
    compareSize: "总容量变化",
    compareDupes: "重复组变化",
    compareNoise: "噪音目录变化",
    snapshotSaved: "快照已保存。",
    copied: "Markdown 已复制。",
    exported: "JSON 已导出。",
    hashing: "正在分析重复候选中的小文件内容哈希…",
    scanning: "正在统计文件分布和候选…",
    scanned: "扫描完成，可以开始加入清理计划。",
    loadedDemo: "已载入示例数据。",
    loadedSnapshot: "已载入历史快照。",
    cleared: "当前扫描和计划已清空。",
    compareSummary: "当前扫描与历史快照对比",
    noiseHint: "这些目录经常包含构建产物、缓存或依赖副本，但并不一定都能安全删除。",
    duplicateHint: "重复候选只是“高度相似”的提醒，请在真正删除前再次确认路径和用途。",
    searchNoResult: "没有匹配到候选。",
    languageLabel: "EN"
  },
  en: {
    eyebrow: "See first, clean second",
    title: "Disk Sweep Command Center",
    subtitle: "Import a local folder, inspect space usage, duplicate candidates, and noisy directories, then generate a reviewable cleanup plan.",
    chipImport: "Local folder import",
    chipDuplicates: "Duplicate grouping",
    chipPlan: "Safe plan export",
    chooseFolder: "Choose Folder",
    loadDemo: "Load Demo",
    metricFiles: "Files",
    metricFilesHint: "Waiting for import",
    metricSize: "Total size",
    metricSizeHint: "Analysis stays in your browser",
    metricDuplicates: "Duplicate groups",
    metricDuplicatesHint: "Same-name and same-size first",
    metricPlan: "Plan items",
    metricPlanHint: "Export as Markdown / JSON",
    stepOne: "Step 1",
    scanTitle: "Import and scan",
    saveSnapshot: "Save Snapshot",
    clearSession: "Clear Current",
    statusIdleTitle: "No scan yet",
    statusIdleText: "After you choose a local folder, the app analyzes size, extensions, noisy directories, and duplicate candidates in the browser.",
    typeBreakdown: "Extension breakdown",
    folderBreakdown: "Folder hotspots",
    largeFilesTitle: "Large files",
    noiseTitle: "Noisy directories",
    stepTwo: "Step 2",
    candidateTitle: "Candidate review",
    duplicateGroups: "Duplicate groups",
    reviewQueue: "Planned review queue",
    stepThree: "Step 3",
    planTitle: "Cleanup plan and export",
    copyPlan: "Copy Markdown",
    exportJson: "Export JSON",
    stepFour: "Step 4",
    cDriveTitle: "Strict C drive cleanup assistant",
    copyCDriveScanCommand: "Copy scan command",
    copyCDriveScript: "Copy PowerShell",
    exportCDriveJson: "Export rules JSON",
    cDriveStatusTitle: "DryRun export only by default",
    cDriveStatusText: "This mode never deletes files from the webpage. It only generates a strict allowlist PowerShell script in DryRun mode so you can review it first.",
    cDriveReportTitle: "C drive scan report",
    cDriveReportHelp: "Run the local scanner first, then import its JSON report to see largest items, explanations, and delete risk.",
    importCDriveReport: "Import scan JSON",
    cDriveReportEmpty: "No scan report imported yet. Copy the scan command, run it in this project folder, then import the generated JSON.",
    cDriveReportImported: "C drive scan report imported.",
    cDriveScanCommandCopied: "Scan command copied.",
    cDriveTopFolders: "Largest folders",
    cDriveLargeFiles: "Large files",
    cDriveCleanupEstimates: "Allowlist cleanup estimates",
    cDriveTotalMeasured: "Measured size",
    cDriveDenied: "Access skipped",
    cDriveGeneratedAt: "Generated",
    cDriveRiskLow: "Low risk",
    cDriveRiskMedium: "Medium risk",
    cDriveRiskHigh: "High risk",
    cDriveRiskCritical: "Do not delete",
    cDrivePresetTitle: "Allowlist cleanup targets",
    cDriveScriptTitle: "Script preview",
    cDriveConfirm: "I understand the exported script stays in DryRun mode and should only be run manually after review.",
    cDriveNoSelectionTitle: "Select at least one allowlist target first",
    cDriveNoSelectionText: "No delete action will be exported right now. Start with the current user temp folder or Recycle Bin instead of sweeping broad system areas at once.",
    cDriveManualTitle: "A manual-risk target is included",
    cDriveManualText: "You selected a lower-value but more sensitive target like Prefetch. Keep it manual and only run it if you fully understand the impact.",
    cDriveReadyTitle: "Script is ready, but still DryRun",
    cDriveReadyText: "The copied or exported PowerShell script previews the selected actions first and does not delete anything until you edit it yourself.",
    cDriveRiskSafe: "Safe allowlist",
    cDriveRiskCaution: "Caution",
    cDriveRiskManual: "Manual only",
    cDriveModeRemoveChildren: "Remove children only",
    cDriveModeRecycleBin: "Empty Recycle Bin",
    cDrivePathLabel: "Target path",
    cDriveModeLabel: "Execution mode",
    cDriveIncludedLabel: "Include in export",
    cDriveConfirmNeeded: "Tick the script confirmation first, then copy or export.",
    cDriveCopied: "C drive cleanup script copied.",
    cDriveExported: "C drive cleanup rules JSON exported.",
    planListTitle: "Plan list",
    planPreviewTitle: "Plan preview",
    snapshotTitle: "Saved snapshots",
    compareTitle: "Snapshot compare",
    safetyTitle: "Safety notes",
    candidatePlaceholder: "Search filename or path",
    filterAll: "All candidates",
    filterDuplicates: "Duplicates",
    filterNoise: "Noise",
    filterLarge: "Large files",
    safety1: "This tool never deletes files automatically. It only builds a plan, summary, and copyable path list.",
    safety2: "Duplicate groups start with same name plus same size, and small files get a content hash for higher confidence.",
    safety3: "Noisy directories are suggestions, not automatic trash. Review them before acting.",
    safety4: "The C drive feature only exports a strict allowlist script, defaults to DryRun, and removes children inside target folders instead of deleting the root folder itself.",
    emptyImport: "No scan result yet.",
    emptyCandidates: "No candidates match the current filter.",
    emptyPlan: "There are no plan items yet.",
    emptySnapshots: "No snapshots have been saved yet.",
    emptyCompare: "Choose a historical snapshot to compare size and candidate changes.",
    actionAddPlan: "Add to plan",
    actionRemove: "Remove",
    actionLoad: "Load",
    actionDelete: "Delete",
    typeDuplicate: "Duplicate candidate",
    typeNoise: "Noisy directory",
    typeLarge: "Large file",
    typePaths: "Paths",
    typePotential: "Potential reclaim",
    typeReason: "Reason",
    typeCount: "Count",
    typeSource: "Source",
    typeNotes: "Advice",
    typeSnapshotDelta: "Delta",
    typeFiles: "Files",
    typeFolders: "Folders",
    typeDuplicateGroups: "Duplicate groups",
    typePlan: "Plan items",
    planLead: "Cleanup plan overview",
    planSummary: "Review duplicate groups and confirmed noisy directories first, then decide whether large files should be moved elsewhere.",
    planGenerated: "Generated",
    compareNoActive: "There is no active scan yet.",
    compareFiles: "File count delta",
    compareSize: "Total size delta",
    compareDupes: "Duplicate group delta",
    compareNoise: "Noise directory delta",
    snapshotSaved: "Snapshot saved.",
    copied: "Markdown copied.",
    exported: "JSON exported.",
    hashing: "Hashing small files inside duplicate groups…",
    scanning: "Analyzing file distribution and candidates…",
    scanned: "Scan completed. You can start building the cleanup plan.",
    loadedDemo: "Demo data loaded.",
    loadedSnapshot: "Snapshot loaded.",
    cleared: "Current scan and plan cleared.",
    compareSummary: "Current scan vs. snapshot",
    noiseHint: "These directories often contain build output, cache, or dependency copies, but they are not always safe to remove.",
    duplicateHint: "Duplicate groups are strong signals, not a final deletion verdict. Re-check the paths and purpose before acting.",
    searchNoResult: "No candidates matched the search.",
    languageLabel: "中文"
  }
};

const state = loadState();

const refs = {
  folderInput: document.querySelector("#folder-input"),
  loadDemo: document.querySelector("#load-demo"),
  langToggle: document.querySelector("#lang-toggle"),
  metricFiles: document.querySelector("#metric-files"),
  metricSize: document.querySelector("#metric-size"),
  metricDuplicates: document.querySelector("#metric-duplicates"),
  metricPlan: document.querySelector("#metric-plan"),
  statusTitle: document.querySelector("#scan-status-title"),
  statusText: document.querySelector("#scan-status-text"),
  typeBars: document.querySelector("#type-bars"),
  folderBars: document.querySelector("#folder-bars"),
  largeFiles: document.querySelector("#large-files"),
  noiseFolders: document.querySelector("#noise-folders"),
  candidateSearch: document.querySelector("#candidate-search"),
  candidateFilter: document.querySelector("#candidate-filter"),
  duplicateGroups: document.querySelector("#duplicate-groups"),
  reviewQueue: document.querySelector("#review-queue"),
  planList: document.querySelector("#plan-list"),
  planPreview: document.querySelector("#plan-preview"),
  saveSnapshot: document.querySelector("#save-snapshot"),
  clearSession: document.querySelector("#clear-session"),
  copyPlan: document.querySelector("#copy-plan"),
  exportJson: document.querySelector("#export-json"),
  copyCDriveScanCommand: document.querySelector("#copy-cdrive-scan-command"),
  copyCDriveScript: document.querySelector("#copy-cdrive-script"),
  exportCDriveJson: document.querySelector("#export-cdrive-json"),
  cDriveStatusTitle: document.querySelector("#cdrive-status-title"),
  cDriveStatusText: document.querySelector("#cdrive-status-text"),
  cDriveReportInput: document.querySelector("#cdrive-report-input"),
  cDriveReportSummary: document.querySelector("#cdrive-report-summary"),
  cDriveReportList: document.querySelector("#cdrive-report-list"),
  cDrivePresetList: document.querySelector("#cdrive-preset-list"),
  cDriveConfirm: document.querySelector("#cdrive-confirm"),
  cDriveScriptPreview: document.querySelector("#cdrive-script-preview"),
  snapshotList: document.querySelector("#snapshot-list"),
  compareSelect: document.querySelector("#compare-select"),
  comparePanel: document.querySelector("#compare-panel"),
  safetyList: document.querySelector("#safety-list")
};

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return {
      language: parsed?.language || "zh",
      currentScan: parsed?.currentScan || null,
      planItems: Array.isArray(parsed?.planItems) ? parsed.planItems : [],
      snapshots: Array.isArray(parsed?.snapshots) ? parsed.snapshots : [],
      compareId: parsed?.compareId || "",
      cDriveReport: normalizeCDriveReport(parsed?.cDriveReport) || null,
      cDriveSelections: normalizeCDriveSelections(parsed?.cDriveSelections),
      cDriveConfirmed: Boolean(parsed?.cDriveConfirmed)
    };
  } catch (_error) {
    return {
      language: "zh",
      currentScan: null,
      planItems: [],
      snapshots: [],
      compareId: "",
      cDriveReport: null,
      cDriveSelections: defaultCDriveSelections(),
      cDriveConfirmed: false
    };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function t(key) {
  return translations[state.language][key];
}

function bytesToSize(bytes) {
  if (!bytes) {
    return "0 B";
  }
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function numberFormat(value) {
  return Math.round(value).toLocaleString(state.language === "zh" ? "zh-CN" : "en-US");
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, "-").replace(/^-+|-+$/g, "") || "disk-sweep-plan";
}

function defaultCDriveSelections() {
  return Object.fromEntries(C_DRIVE_RULES.map((rule) => [rule.id, rule.risk === "safe"]));
}

function normalizeCDriveSelections(value) {
  const defaults = defaultCDriveSelections();
  if (!value || typeof value !== "object") {
    return defaults;
  }
  return Object.fromEntries(C_DRIVE_RULES.map((rule) => [rule.id, typeof value[rule.id] === "boolean" ? value[rule.id] : defaults[rule.id]]));
}

function applyTranslations() {
  document.documentElement.lang = state.language === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  refs.langToggle.textContent = t("languageLabel");
  refs.candidateSearch.placeholder = refs.candidateSearch.dataset[state.language === "zh" ? "placeholderZh" : "placeholderEn"];
  refs.candidateFilter.options[0].textContent = t("filterAll");
  refs.candidateFilter.options[1].textContent = t("filterDuplicates");
  refs.candidateFilter.options[2].textContent = t("filterNoise");
  refs.candidateFilter.options[3].textContent = t("filterLarge");
  refs.safetyList.innerHTML = `
    <li>${t("safety1")}</li>
    <li>${t("safety2")}</li>
    <li>${t("safety3")}</li>
    <li>${t("safety4")}</li>
  `;
}

function createEmptyCard(message) {
  const div = document.createElement("div");
  div.className = "empty";
  div.textContent = message;
  return div;
}

function topFolderFromPath(path) {
  const parts = path.split("/");
  if (parts.length <= 2) {
    return parts[0] || "(root)";
  }
  return `${parts[0]}/${parts[1]}`;
}

function extensionFromPath(path) {
  const last = path.split("/").pop() || "";
  const index = last.lastIndexOf(".");
  return index >= 0 ? last.slice(index).toLowerCase() : "(no extension)";
}

async function digestFile(file) {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", buffer);
  const hex = Array.from(new Uint8Array(hash)).slice(0, 8).map((value) => value.toString(16).padStart(2, "0")).join("");
  return hex;
}

async function buildDuplicateGroups(files) {
  const bySignature = new Map();
  files.forEach((file) => {
    const name = file.path.split("/").pop() || file.path;
    const key = `${name}::${file.size}`;
    if (!bySignature.has(key)) {
      bySignature.set(key, []);
    }
    bySignature.get(key).push(file);
  });

  const candidateGroups = Array.from(bySignature.values()).filter((group) => group.length > 1);
  const normalizedGroups = [];

  for (const group of candidateGroups) {
    const canHash = group.every((item) => item.file && item.size <= HASH_LIMIT_BYTES);
    if (canHash) {
      const byHash = new Map();
      for (const item of group) {
        const hash = await digestFile(item.file);
        if (!byHash.has(hash)) {
          byHash.set(hash, []);
        }
        byHash.get(hash).push(item);
      }
      byHash.forEach((items, hash) => {
        if (items.length > 1) {
          normalizedGroups.push({
            id: crypto.randomUUID(),
            type: "duplicate",
            hash,
            count: items.length,
            totalSize: items.reduce((sum, item) => sum + item.size, 0),
            reclaimableSize: items.reduce((sum, item) => sum + item.size, 0) - items[0].size,
            paths: items.map((item) => item.path).slice(0, 10),
            label: items[0].path.split("/").pop() || items[0].path,
            reason: `${items.length} files with the same name, size, and content hash`
          });
        }
      });
      continue;
    }

    normalizedGroups.push({
      id: crypto.randomUUID(),
      type: "duplicate",
      count: group.length,
      totalSize: group.reduce((sum, item) => sum + item.size, 0),
      reclaimableSize: group.reduce((sum, item) => sum + item.size, 0) - group[0].size,
      paths: group.map((item) => item.path).slice(0, 10),
      label: group[0].path.split("/").pop() || group[0].path,
      reason: `${group.length} files share the same name and size`
    });
  }

  return normalizedGroups.sort((left, right) => right.reclaimableSize - left.reclaimableSize).slice(0, 18);
}

function buildAnalysis(files) {
  const extensionMap = new Map();
  const folderMap = new Map();
  const noiseMap = new Map();

  files.forEach((file) => {
    const ext = extensionFromPath(file.path);
    const folder = topFolderFromPath(file.path);
    const extensionItem = extensionMap.get(ext) || { label: ext, size: 0, count: 0 };
    extensionItem.size += file.size;
    extensionItem.count += 1;
    extensionMap.set(ext, extensionItem);

    const folderItem = folderMap.get(folder) || { label: folder, size: 0, count: 0 };
    folderItem.size += file.size;
    folderItem.count += 1;
    folderMap.set(folder, folderItem);

    const parts = file.path.toLowerCase().split("/");
    const noisePart = parts.find((part) => NOISE_NAMES.includes(part));
    if (noisePart) {
      const noiseKey = file.path.split("/").slice(0, parts.indexOf(noisePart) + 1).join("/");
      const noiseItem = noiseMap.get(noiseKey) || { label: noiseKey, size: 0, count: 0 };
      noiseItem.size += file.size;
      noiseItem.count += 1;
      noiseMap.set(noiseKey, noiseItem);
    }
  });

  return {
    fileCount: files.length,
    totalSize: files.reduce((sum, file) => sum + file.size, 0),
    typeBreakdown: Array.from(extensionMap.values()).sort((left, right) => right.size - left.size).slice(0, 8),
    folderBreakdown: Array.from(folderMap.values()).sort((left, right) => right.size - left.size).slice(0, 8),
    largeFiles: [...files].sort((left, right) => right.size - left.size).slice(0, 16).map((file) => ({
      path: file.path,
      size: file.size,
      label: file.path.split("/").pop() || file.path
    })),
    noiseFolders: Array.from(noiseMap.values()).sort((left, right) => right.size - left.size).slice(0, 10).map((item) => ({
      ...item,
      type: "noise",
      potentialSize: item.size
    }))
  };
}

function makePlanItem(sourceType, payload) {
  if (sourceType === "duplicate") {
    return {
      id: crypto.randomUUID(),
      type: t("typeDuplicate"),
      label: payload.label,
      size: payload.reclaimableSize,
      reason: state.language === "zh" ? "建议保留一份主文件，其余副本人工确认后清理。" : "Keep one primary copy and review the rest before deletion.",
      paths: payload.paths,
      sourceType
    };
  }
  if (sourceType === "noise") {
    return {
      id: crypto.randomUUID(),
      type: t("typeNoise"),
      label: payload.label,
      size: payload.potentialSize,
      reason: state.language === "zh" ? "这类目录常见为缓存、构建产物或依赖副本，请先确认是否可重建。" : "This directory often contains cache, build output, or dependency copies. Verify it is rebuildable first.",
      paths: [payload.label],
      sourceType
    };
  }
  return {
    id: crypto.randomUUID(),
    type: t("typeLarge"),
    label: payload.label,
    size: payload.size,
    reason: state.language === "zh" ? "确认这个大文件是否可以挪到其他磁盘、归档或压缩。" : "Check whether this large file should be moved, archived, or compressed instead of staying here.",
    paths: [payload.path],
    sourceType
  };
}

function buildPlanMarkdown() {
  const totalPotential = state.planItems.reduce((sum, item) => sum + item.size, 0);
  return `# ${t("planLead")}

${t("planGenerated")}: ${new Date().toLocaleString(state.language === "zh" ? "zh-CN" : "en-US")}

- ${t("typePlan")}: ${state.planItems.length}
- ${t("typePotential")}: ${bytesToSize(totalPotential)}

${t("planSummary")}

${state.planItems.length ? state.planItems.map((item) => `## ${item.label}

- ${t("typeSource")}: ${item.type}
- ${t("typePotential")}: ${bytesToSize(item.size)}
- ${t("typeReason")}: ${item.reason}

${t("typePaths")}:
${item.paths.map((path) => `- ${path}`).join("\n")}
`).join("\n") : `- ${t("emptyPlan")}`}
`;
}

function renderMetrics() {
  const scan = state.currentScan;
  refs.metricFiles.textContent = scan ? numberFormat(scan.fileCount) : "0";
  refs.metricSize.textContent = scan ? bytesToSize(scan.totalSize) : "0 B";
  refs.metricDuplicates.textContent = scan ? numberFormat(scan.duplicateGroups.length) : "0";
  refs.metricPlan.textContent = numberFormat(state.planItems.length);
}

function renderBarList(container, items, emptyMessage, formatter) {
  container.innerHTML = "";
  if (!items.length) {
    container.appendChild(createEmptyCard(emptyMessage));
    return;
  }
  const maxValue = Math.max(...items.map((item) => item.size || 0), 1);
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "bar-item";
    card.innerHTML = `
      <header>
        <strong>${item.label}</strong>
        <span>${formatter(item)}</span>
      </header>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, ((item.size || 0) / maxValue) * 100)}%"></div></div>
    `;
    container.appendChild(card);
  });
}

function renderList(container, items, emptyMessage, builder) {
  container.innerHTML = "";
  if (!items.length) {
    container.appendChild(createEmptyCard(emptyMessage));
    return;
  }
  items.forEach((item) => {
    container.appendChild(builder(item));
  });
}

function filteredCandidates(scan) {
  const query = refs.candidateSearch.value.trim().toLowerCase();
  const mode = refs.candidateFilter.value;
  const queue = [];

  if (mode === "all" || mode === "duplicates") {
    scan.duplicateGroups.forEach((group) => {
      queue.push({ ...group, sourceType: "duplicate" });
    });
  }
  if (mode === "all" || mode === "noise") {
    scan.noiseFolders.forEach((folder) => {
      queue.push({ ...folder, sourceType: "noise" });
    });
  }
  if (mode === "all" || mode === "large") {
    scan.largeFiles.forEach((file) => {
      queue.push({ ...file, sourceType: "large" });
    });
  }

  return queue.filter((item) => {
    if (!query) {
      return true;
    }
    return JSON.stringify(item).toLowerCase().includes(query);
  });
}

function renderCurrentScan() {
  const scan = state.currentScan;
  if (!scan) {
    refs.statusTitle.textContent = t("statusIdleTitle");
    refs.statusText.textContent = t("statusIdleText");
    renderBarList(refs.typeBars, [], t("emptyImport"), () => "");
    renderBarList(refs.folderBars, [], t("emptyImport"), () => "");
    renderList(refs.largeFiles, [], t("emptyImport"), () => createEmptyCard(""));
    renderList(refs.noiseFolders, [], t("emptyImport"), () => createEmptyCard(""));
    renderList(refs.duplicateGroups, [], t("emptyCandidates"), () => createEmptyCard(""));
    return;
  }

  refs.statusTitle.textContent = t("scanned");
  refs.statusText.textContent = `${numberFormat(scan.fileCount)} ${t("typeFiles")} · ${bytesToSize(scan.totalSize)} · ${numberFormat(scan.duplicateGroups.length)} ${t("typeDuplicateGroups")}`;

  renderBarList(refs.typeBars, scan.typeBreakdown, t("emptyImport"), (item) => `${bytesToSize(item.size)} · ${numberFormat(item.count)}`);
  renderBarList(refs.folderBars, scan.folderBreakdown, t("emptyImport"), (item) => `${bytesToSize(item.size)} · ${numberFormat(item.count)}`);

  renderList(refs.largeFiles, scan.largeFiles, t("emptyImport"), (item) => {
    const card = document.createElement("article");
    card.className = "list-item";
    card.innerHTML = `
      <header>
        <strong>${item.label}</strong>
        <span>${bytesToSize(item.size)}</span>
      </header>
      <p>${item.path}</p>
      <div class="item-actions">
        <button type="button" class="accent-mini">${t("actionAddPlan")}</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => {
      state.planItems.push(makePlanItem("large", item));
      saveState();
      render();
    });
    return card;
  });

  renderList(refs.noiseFolders, scan.noiseFolders, t("emptyImport"), (item) => {
    const card = document.createElement("article");
    card.className = "list-item";
    card.innerHTML = `
      <header>
        <strong>${item.label}</strong>
        <span>${bytesToSize(item.size)}</span>
      </header>
      <p>${t("noiseHint")}</p>
      <div class="item-actions">
        <button type="button" class="accent-mini">${t("actionAddPlan")}</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => {
      state.planItems.push(makePlanItem("noise", item));
      saveState();
      render();
    });
    return card;
  });

  renderList(refs.duplicateGroups, filteredCandidates(scan), refs.candidateSearch.value ? t("searchNoResult") : t("emptyCandidates"), (item) => {
    const card = document.createElement("article");
    card.className = "list-item";
    const sizeValue = item.sourceType === "large" ? bytesToSize(item.size) : bytesToSize(item.reclaimableSize || item.potentialSize || item.size);
    const reason = item.sourceType === "duplicate" ? t("duplicateHint") : item.sourceType === "noise" ? t("noiseHint") : (state.language === "zh" ? "大文件未必该删，但很适合先审核去向。" : "Large files are not always deletable, but they are worth reviewing early.");
    const pathLines = item.paths ? item.paths.slice(0, 6) : [item.path];
    card.innerHTML = `
      <header>
        <strong>${item.label}</strong>
        <span>${sizeValue}</span>
      </header>
      <p>${reason}</p>
      <div class="path-list">${pathLines.map((path) => `<div class="path-pill">${path}</div>`).join("")}</div>
      <div class="item-actions">
        <button type="button" class="accent-mini">${t("actionAddPlan")}</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => {
      state.planItems.push(makePlanItem(item.sourceType, item));
      saveState();
      render();
    });
    return card;
  });
}

function renderPlan() {
  renderList(refs.reviewQueue, state.planItems, t("emptyPlan"), (item) => {
    const card = document.createElement("article");
    card.className = "list-item";
    card.innerHTML = `
      <header>
        <strong>${item.label}</strong>
        <span>${bytesToSize(item.size)}</span>
      </header>
      <p>${item.reason}</p>
      <div class="item-actions">
        <button type="button" class="ghost-mini">${t("actionRemove")}</button>
      </div>
    `;
    card.querySelector("button").addEventListener("click", () => {
      state.planItems = state.planItems.filter((entry) => entry.id !== item.id);
      saveState();
      render();
    });
    return card;
  });

  renderList(refs.planList, state.planItems, t("emptyPlan"), (item) => {
    const card = document.createElement("article");
    card.className = "list-item";
    card.innerHTML = `
      <header>
        <strong>${item.type}</strong>
        <span>${bytesToSize(item.size)}</span>
      </header>
      <p>${item.label}</p>
    `;
    return card;
  });
  refs.planPreview.textContent = buildPlanMarkdown();
}

function renderSnapshots() {
  renderList(refs.snapshotList, state.snapshots, t("emptySnapshots"), (snapshot) => {
    const card = document.createElement("article");
    card.className = "snapshot-card";
    card.innerHTML = `
      <header>
        <strong>${snapshot.label}</strong>
        <span>${bytesToSize(snapshot.totalSize)}</span>
      </header>
      <p>${new Date(snapshot.createdAt).toLocaleString(state.language === "zh" ? "zh-CN" : "en-US")}</p>
      <p>${numberFormat(snapshot.fileCount)} ${t("typeFiles")} · ${numberFormat(snapshot.duplicateGroups.length)} ${t("typeDuplicateGroups")}</p>
      <div class="item-actions">
        <button type="button" class="accent-mini">${t("actionLoad")}</button>
        <button type="button" class="ghost-mini">${t("actionDelete")}</button>
      </div>
    `;
    const [loadBtn, deleteBtn] = card.querySelectorAll("button");
    loadBtn.addEventListener("click", () => {
      state.currentScan = structuredClone(snapshot);
      saveState();
      render();
      setStatus(t("loadedSnapshot"), "");
    });
    deleteBtn.addEventListener("click", () => {
      state.snapshots = state.snapshots.filter((item) => item.id !== snapshot.id);
      if (state.compareId === snapshot.id) {
        state.compareId = "";
      }
      saveState();
      render();
    });
    return card;
  });

  refs.compareSelect.innerHTML = `<option value="">-</option>${state.snapshots.map((item) => `<option value="${item.id}" ${state.compareId === item.id ? "selected" : ""}>${item.label}</option>`).join("")}`;
}

function renderCompare() {
  const compareScan = state.snapshots.find((item) => item.id === state.compareId);
  refs.comparePanel.innerHTML = "";
  if (!compareScan) {
    refs.comparePanel.appendChild(createEmptyCard(t("emptyCompare")));
    return;
  }
  if (!state.currentScan) {
    refs.comparePanel.appendChild(createEmptyCard(t("compareNoActive")));
    return;
  }

  const deltas = [
    { label: t("compareFiles"), value: state.currentScan.fileCount - compareScan.fileCount },
    { label: t("compareSize"), value: state.currentScan.totalSize - compareScan.totalSize, bytes: true },
    { label: t("compareDupes"), value: state.currentScan.duplicateGroups.length - compareScan.duplicateGroups.length },
    { label: t("compareNoise"), value: state.currentScan.noiseFolders.length - compareScan.noiseFolders.length }
  ];
  const card = document.createElement("article");
  card.className = "compare-card";
  card.innerHTML = `
    <header>
      <strong>${t("compareSummary")}</strong>
    </header>
    <div class="path-list">
      ${deltas.map((item) => `<div class="path-pill">${item.label}: ${item.bytes ? bytesToSize(item.value) : `${item.value >= 0 ? "+" : ""}${item.value}`}</div>`).join("")}
    </div>
  `;
  refs.comparePanel.appendChild(card);
}

function render() {
  applyTranslations();
  renderMetrics();
  renderCurrentScan();
  renderPlan();
  renderCDriveAssistant();
  renderSnapshots();
  renderCompare();
}

function buildCompareDemoState() {
  const current = buildDemoFiles();
  const previous = structuredClone(current);
  previous.id = crypto.randomUUID();
  previous.createdAt = new Date(Date.now() - 86400000).toISOString();
  previous.totalSize -= 180_000_000;
  previous.fileCount -= 2;
  previous.duplicateGroups = previous.duplicateGroups.slice(0, 1);
  previous.noiseFolders = previous.noiseFolders.slice(0, 2);
  return {
    current,
    previous
  };
}

function setStatus(title, text) {
  refs.statusTitle.textContent = title;
  refs.statusText.textContent = text;
}

function downloadBlob(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportJsonFile() {
  downloadBlob(
    `${slugify(state.currentScan?.label || "disk-sweep-plan")}.json`,
    JSON.stringify({
      language: state.language,
      currentScan: state.currentScan,
      planItems: state.planItems,
      snapshots: state.snapshots,
      cDriveSelections: state.cDriveSelections,
      cDriveConfirmed: state.cDriveConfirmed
    }, null, 2),
    "application/json;charset=utf-8"
  );
}

function cDriveRiskLabel(risk) {
  if (risk === "safe") {
    return t("cDriveRiskSafe");
  }
  if (risk === "caution") {
    return t("cDriveRiskCaution");
  }
  return t("cDriveRiskManual");
}

function cDriveReportRiskLabel(risk) {
  if (risk === "low") {
    return t("cDriveRiskLow");
  }
  if (risk === "medium") {
    return t("cDriveRiskMedium");
  }
  if (risk === "critical") {
    return t("cDriveRiskCritical");
  }
  return t("cDriveRiskHigh");
}

function cDriveReportBadgeClass(risk) {
  if (risk === "low") {
    return "safe";
  }
  if (risk === "medium") {
    return "caution";
  }
  return "manual";
}

function cDriveRuleModeLabel(mode) {
  if (mode === "remove-children") {
    return t("cDriveModeRemoveChildren");
  }
  return t("cDriveModeRecycleBin");
}

function selectedCDriveRules() {
  return C_DRIVE_RULES.filter((rule) => state.cDriveSelections[rule.id]);
}

function buildCDriveScanCommand() {
  return "powershell -ExecutionPolicy Bypass -File .\\tools\\windows-c-drive-cleaner.ps1 -Mode Scan -OutputPath .\\c-drive-cleanup-report.json";
}

function buildCDriveJsonExport() {
  return {
    generatedAt: new Date().toISOString(),
    dryRunDefault: true,
    allowlistMode: "strict",
    selections: selectedCDriveRules().map((rule) => ({
      id: rule.id,
      risk: rule.risk,
      path: rule.path,
      mode: rule.mode,
      title: state.language === "zh" ? rule.zhTitle : rule.enTitle,
      description: state.language === "zh" ? rule.zhDescription : rule.enDescription
    }))
  };
}

function buildCDriveScript() {
  const selectedRules = selectedCDriveRules();
  const manualTargets = selectedRules.filter((rule) => rule.risk === "manual").map((rule) => rule.enTitle);
  const targetBlock = selectedRules.length ? selectedRules.map((rule) => `  [PSCustomObject]@{
    Id = '${rule.id}'
    Label = '${rule.enTitle.replace(/'/g, "''")}'
    Risk = '${rule.risk}'
    Mode = '${rule.mode}'
    RawPath = '${rule.path.replace(/'/g, "''")}'
  }`).join(",\n") : "";

  return `# Strict allowlist C drive cleanup assistant
# Generated by Disk Sweep Command Center
# Safety boundary:
# - Only the hardcoded allowlist below can be touched
# - $DryRun = $true means preview only
# - remove-children clears contents inside a target folder, never the root folder itself
${manualTargets.length ? `# Manual-review targets included: ${manualTargets.join(", ")}\n` : ""}$ErrorActionPreference = 'Stop'
$DryRun = $true

function Resolve-SafePath {
  param([string]$RawPath)
  return [Environment]::ExpandEnvironmentVariables($RawPath)
}

function Invoke-RemoveChildren {
  param(
    [string]$RawPath,
    [string]$Label
  )

  $ResolvedPath = Resolve-SafePath $RawPath
  if (-not (Test-Path -LiteralPath $ResolvedPath)) {
    Write-Host "[skip] $Label -> $ResolvedPath (not found)"
    return
  }

  $Children = Get-ChildItem -LiteralPath $ResolvedPath -Force -ErrorAction SilentlyContinue
  if (-not $Children) {
    Write-Host "[ok] $Label -> $ResolvedPath (already empty)"
    return
  }

  if ($DryRun) {
    Write-Host "[dry-run] $Label -> $ResolvedPath"
    $Children | Select-Object FullName, Length, LastWriteTime
    return
  }

  $Children | Remove-Item -Recurse -Force -ErrorAction Stop
  Write-Host "[deleted] $Label -> $ResolvedPath"
}

function Invoke-RecycleBinTarget {
  param([string]$Label)

  if ($DryRun) {
    Write-Host "[dry-run] $Label -> Clear-RecycleBin -Force"
    return
  }

  Clear-RecycleBin -Force -ErrorAction Stop
  Write-Host "[deleted] $Label -> Recycle Bin"
}

$Targets = @(
${targetBlock}
)

foreach ($Target in $Targets) {
  switch ($Target.Mode) {
    'remove-children' {
      Invoke-RemoveChildren -RawPath $Target.RawPath -Label $Target.Label
    }
    'recycle-bin' {
      Invoke-RecycleBinTarget -Label $Target.Label
    }
    default {
      Write-Warning "Unknown target mode: $($Target.Mode)"
    }
  }
}
`;
}

function renderCDriveAssistant() {
  const selectedRules = selectedCDriveRules();
  const includesManual = selectedRules.some((rule) => rule.risk === "manual");
  const readyToExport = state.cDriveConfirmed && selectedRules.length > 0;

  if (!selectedRules.length) {
    refs.cDriveStatusTitle.textContent = t("cDriveNoSelectionTitle");
    refs.cDriveStatusText.textContent = t("cDriveNoSelectionText");
  } else if (includesManual) {
    refs.cDriveStatusTitle.textContent = t("cDriveManualTitle");
    refs.cDriveStatusText.textContent = t("cDriveManualText");
  } else {
    refs.cDriveStatusTitle.textContent = t("cDriveReadyTitle");
    refs.cDriveStatusText.textContent = t("cDriveReadyText");
  }

  refs.cDrivePresetList.innerHTML = "";
  C_DRIVE_RULES.forEach((rule) => {
    const card = document.createElement("article");
    card.className = "list-item";
    card.innerHTML = `
      <header>
        <strong>${state.language === "zh" ? rule.zhTitle : rule.enTitle}</strong>
        <span class="risk-badge ${rule.risk}">${cDriveRiskLabel(rule.risk)}</span>
      </header>
      <p>${state.language === "zh" ? rule.zhDescription : rule.enDescription}</p>
      <div class="path-list">
        <div class="path-pill">${t("cDrivePathLabel")}: ${rule.path}</div>
        <div class="path-pill">${t("cDriveModeLabel")}: ${cDriveRuleModeLabel(rule.mode)}</div>
      </div>
      <label class="check-row">
        <input type="checkbox" data-cdrive-rule="${rule.id}" ${state.cDriveSelections[rule.id] ? "checked" : ""}>
        <span>${t("cDriveIncludedLabel")}</span>
      </label>
    `;
    refs.cDrivePresetList.appendChild(card);
  });

  refs.cDrivePresetList.querySelectorAll("[data-cdrive-rule]").forEach((input) => {
    input.addEventListener("change", (event) => {
      state.cDriveSelections[event.target.dataset.cdriveRule] = event.target.checked;
      saveState();
      renderCDriveAssistant();
    });
  });

  refs.cDriveConfirm.checked = state.cDriveConfirmed;
  refs.copyCDriveScript.disabled = !readyToExport;
  refs.exportCDriveJson.disabled = !readyToExport;
  refs.cDriveScriptPreview.textContent = buildCDriveScript();
  renderCDriveReport();
}

function renderCDriveReport() {
  const report = state.cDriveReport;
  if (!report) {
    refs.cDriveReportSummary.innerHTML = "";
    refs.cDriveReportList.innerHTML = `<p class="empty">${t("cDriveReportEmpty")}</p>`;
    return;
  }

  const summary = report.summary || {};
  refs.cDriveReportSummary.innerHTML = [
    miniMetric(t("cDriveTotalMeasured"), bytesToSize(summary.measuredBytes || 0)),
    miniMetric(t("cDriveTopFolders"), numberFormat((report.topFolders || []).length)),
    miniMetric(t("cDriveLargeFiles"), numberFormat((report.largeFiles || []).length)),
    miniMetric(t("cDriveDenied"), numberFormat(summary.accessDeniedCount || 0))
  ].join("");

  refs.cDriveReportList.innerHTML = `
    ${renderCDriveReportGroup(t("cDriveCleanupEstimates"), report.cleanupTargets || [])}
    ${renderCDriveReportGroup(t("cDriveTopFolders"), report.topFolders || [])}
    ${renderCDriveReportGroup(t("cDriveLargeFiles"), report.largeFiles || [])}
  `;
}

function miniMetric(label, value) {
  return `<article class="mini-metric"><span>${label}</span><strong>${value}</strong></article>`;
}

function renderCDriveReportGroup(title, rows) {
  const limitedRows = rows.slice(0, 24);
  const body = limitedRows.length
    ? limitedRows.map((row) => `
      <article class="cdrive-report-row">
        <div>
          <strong title="${escapeHtml(row.path || row.name || "")}">${escapeHtml(row.name || basename(row.path) || row.id || "-")}</strong>
          <code title="${escapeHtml(row.path || "")}">${escapeHtml(row.path || "")}</code>
          <p>${escapeHtml(row.description || row.recommendation || "")}</p>
          ${row.recommendation ? `<p>${escapeHtml(row.recommendation)}</p>` : ""}
        </div>
        <div>
          <span class="risk-badge ${cDriveReportBadgeClass(row.risk)}">${cDriveReportRiskLabel(row.risk)}</span>
          <strong>${bytesToSize(row.sizeBytes || 0)}</strong>
        </div>
      </article>
    `).join("")
    : `<p class="empty">${t("emptyCandidates")}</p>`;
  return `<section class="cdrive-report-group"><h4>${title}</h4>${body}</section>`;
}

function basename(path) {
  return String(path || "").split(/[\\/]/).filter(Boolean).pop() || path;
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  }[char]));
}

function exportCDriveJsonFile() {
  downloadBlob(
    "c-drive-cleanup-allowlist.json",
    JSON.stringify(buildCDriveJsonExport(), null, 2),
    "application/json;charset=utf-8"
  );
}

function copyCDriveScript() {
  return navigator.clipboard.writeText(buildCDriveScript());
}

async function importCDriveReport(file) {
  const text = await file.text();
  const report = normalizeCDriveReport(JSON.parse(text));
  if (!report || report.schema !== "disk-sweep-command-center.c-drive-report.v1") {
    throw new Error("Unsupported C drive report schema");
  }
  state.cDriveReport = report;
  saveState();
  renderCDriveAssistant();
  setStatus(t("cDriveReportImported"), `${t("cDriveGeneratedAt")}: ${new Date(report.generatedAt).toLocaleString()}`);
}

function normalizeCDriveReport(report) {
  if (!report || typeof report !== "object") {
    return null;
  }
  const rows = (value) => (Array.isArray(value) ? value : []).map((row) => ({
    id: row.id || row.Id || "",
    name: row.name || row.Name || "",
    path: row.path || row.Path || "",
    sizeBytes: Number(row.sizeBytes ?? row.SizeBytes ?? 0),
    fileCount: Number(row.fileCount ?? row.FileCount ?? 0),
    accessDeniedCount: Number(row.accessDeniedCount ?? row.AccessDeniedCount ?? 0),
    risk: row.risk || row.Risk || "medium",
    mode: row.mode || row.Mode || "",
    description: row.description || row.Description || "",
    recommendation: row.recommendation || row.Recommendation || "",
    lastWriteTime: row.lastWriteTime || row.LastWriteTime || ""
  }));
  const summary = report.summary || report.Summary || {};
  return {
    schema: report.schema || report.Schema,
    generatedAt: report.generatedAt || report.GeneratedAt,
    computerName: report.computerName || report.ComputerName,
    userName: report.userName || report.UserName,
    root: report.root || report.Root,
    summary: {
      measuredBytes: Number(summary.measuredBytes ?? summary.MeasuredBytes ?? 0),
      accessDeniedCount: Number(summary.accessDeniedCount ?? summary.AccessDeniedCount ?? 0)
    },
    cleanupTargets: rows(report.cleanupTargets || report.CleanupTargets),
    topFolders: rows(report.topFolders || report.TopFolders),
    largeFiles: rows(report.largeFiles || report.LargeFiles)
  };
}

async function scanFiles(fileList, label) {
  setStatus(t("scanning"), `${numberFormat(fileList.length)} ${t("typeFiles")}…`);
  const files = Array.from(fileList).map((file) => ({
    file,
    path: (file.webkitRelativePath || file.name).replace(/\\/g, "/"),
    size: file.size,
    modifiedAt: file.lastModified
  }));
  const analysis = buildAnalysis(files);
  setStatus(t("hashing"), `${numberFormat(files.length)} ${t("typeFiles")}…`);
  const duplicateGroups = await buildDuplicateGroups(files);
  state.currentScan = {
    id: crypto.randomUUID(),
    label,
    createdAt: new Date().toISOString(),
    fileCount: analysis.fileCount,
    totalSize: analysis.totalSize,
    typeBreakdown: analysis.typeBreakdown,
    folderBreakdown: analysis.folderBreakdown,
    largeFiles: analysis.largeFiles,
    noiseFolders: analysis.noiseFolders,
    duplicateGroups
  };
  saveState();
  render();
  setStatus(t("scanned"), `${numberFormat(state.currentScan.fileCount)} ${t("typeFiles")} · ${bytesToSize(state.currentScan.totalSize)}`);
}

function buildDemoFiles() {
  const root = "workspace";
  const makeFile = (path, size) => ({
    path: `${root}/${path}`,
    size,
    modifiedAt: Date.now()
  });
  const files = [
    makeFile("Downloads/video-course.mp4", 1_280_000_000),
    makeFile("Downloads/archive-final.zip", 840_000_000),
    makeFile("project-a/node_modules/react/index.js", 120_000),
    makeFile("project-a/node_modules/react-dom/index.js", 220_000),
    makeFile("project-a/dist/app.js", 5_200_000),
    makeFile("project-a/dist/app.css", 1_300_000),
    makeFile("project-a/src/logo.png", 2_800_000),
    makeFile("project-b/build/report.html", 800_000),
    makeFile("project-b/build/assets/chunk.js", 4_600_000),
    makeFile("Screenshots/IMG_1244.PNG", 6_300_000),
    makeFile("Screenshots/IMG_1244-copy.PNG", 6_300_000),
    makeFile("Screenshots/IMG_1244-2.PNG", 6_300_000),
    makeFile("docs/final-proposal.pdf", 32_000_000),
    makeFile("docs/final-proposal-copy.pdf", 32_000_000),
    makeFile("cache/tmp/session.log", 70_000_000),
    makeFile("cache/tmp/session-copy.log", 70_000_000)
  ];
  const analysis = buildAnalysis(files);
  const duplicateGroups = [
    {
      id: crypto.randomUUID(),
      type: "duplicate",
      label: "final-proposal.pdf",
      count: 2,
      totalSize: 64_000_000,
      reclaimableSize: 32_000_000,
      paths: [`${root}/docs/final-proposal.pdf`, `${root}/docs/final-proposal-copy.pdf`],
      reason: "2 files share the same name and size"
    },
    {
      id: crypto.randomUUID(),
      type: "duplicate",
      label: "IMG_1244.PNG",
      count: 3,
      totalSize: 18_900_000,
      reclaimableSize: 12_600_000,
      paths: [`${root}/Screenshots/IMG_1244.PNG`, `${root}/Screenshots/IMG_1244-copy.PNG`, `${root}/Screenshots/IMG_1244-2.PNG`],
      reason: "3 files share the same name and size"
    }
  ];
  return {
    id: crypto.randomUUID(),
    label: root,
    createdAt: new Date().toISOString(),
    fileCount: analysis.fileCount,
    totalSize: analysis.totalSize,
    typeBreakdown: analysis.typeBreakdown,
    folderBreakdown: analysis.folderBreakdown,
    largeFiles: analysis.largeFiles,
    noiseFolders: analysis.noiseFolders,
    duplicateGroups
  };
}

refs.folderInput.addEventListener("change", async (event) => {
  const files = event.target.files;
  if (!files?.length) {
    return;
  }
  const root = (files[0].webkitRelativePath || files[0].name).split("/")[0];
  await scanFiles(files, root);
});

refs.loadDemo.addEventListener("click", () => {
  state.currentScan = buildDemoFiles();
  state.planItems = [];
  saveState();
  render();
  setStatus(t("loadedDemo"), `${numberFormat(state.currentScan.fileCount)} ${t("typeFiles")} · ${bytesToSize(state.currentScan.totalSize)}`);
});

refs.langToggle.addEventListener("click", () => {
  state.language = state.language === "zh" ? "en" : "zh";
  saveState();
  render();
});

refs.candidateSearch.addEventListener("input", render);
refs.candidateFilter.addEventListener("change", render);

refs.saveSnapshot.addEventListener("click", () => {
  if (!state.currentScan) {
    return;
  }
  const snapshot = structuredClone(state.currentScan);
  snapshot.id = crypto.randomUUID();
  snapshot.createdAt = new Date().toISOString();
  state.snapshots = [snapshot, ...state.snapshots].slice(0, HISTORY_LIMIT);
  saveState();
  render();
  setStatus(t("snapshotSaved"), snapshot.label);
});

refs.clearSession.addEventListener("click", () => {
  state.currentScan = null;
  state.planItems = [];
  refs.folderInput.value = "";
  saveState();
  render();
  setStatus(t("cleared"), "");
});

refs.copyPlan.addEventListener("click", async () => {
  await navigator.clipboard.writeText(buildPlanMarkdown());
  setStatus(t("copied"), "");
});

refs.exportJson.addEventListener("click", () => {
  exportJsonFile();
  setStatus(t("exported"), "");
});

refs.cDriveConfirm.addEventListener("change", (event) => {
  state.cDriveConfirmed = event.target.checked;
  saveState();
  renderCDriveAssistant();
});

refs.copyCDriveScanCommand.addEventListener("click", async () => {
  await navigator.clipboard.writeText(buildCDriveScanCommand());
  setStatus(t("cDriveScanCommandCopied"), "");
});

refs.cDriveReportInput.addEventListener("change", async (event) => {
  const [file] = Array.from(event.target.files || []);
  if (!file) {
    return;
  }
  try {
    await importCDriveReport(file);
  } catch (error) {
    setStatus("JSON import failed", error.message);
  } finally {
    event.target.value = "";
  }
});

refs.copyCDriveScript.addEventListener("click", async () => {
  if (!state.cDriveConfirmed || !selectedCDriveRules().length) {
    setStatus(t("cDriveConfirmNeeded"), "");
    return;
  }
  await copyCDriveScript();
  setStatus(t("cDriveCopied"), "");
});

refs.exportCDriveJson.addEventListener("click", () => {
  if (!state.cDriveConfirmed || !selectedCDriveRules().length) {
    setStatus(t("cDriveConfirmNeeded"), "");
    return;
  }
  exportCDriveJsonFile();
  setStatus(t("cDriveExported"), "");
});

refs.compareSelect.addEventListener("change", (event) => {
  state.compareId = event.target.value;
  saveState();
  renderCompare();
});

function hydrateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "1") {
    const demo = buildCompareDemoState();
    state.currentScan = demo.current;
    state.planItems = [makePlanItem("duplicate", demo.current.duplicateGroups[0]), makePlanItem("noise", demo.current.noiseFolders[0])];
    state.snapshots = [demo.previous];
    state.compareId = params.get("compare") === "1" ? demo.previous.id : "";
  }
  if (params.get("lang") === "en") {
    state.language = "en";
  }
}

hydrateFromUrl();
render();
