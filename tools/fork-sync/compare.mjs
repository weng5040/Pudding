#!/usr/bin/env node
/**
 * Compare two KeyCat source trees, or snapshot one tree for later comparison.
 *
 * Usage:
 *   node tools/fork-sync/compare.mjs --snapshot <dir> --out <manifest.json>
 *   node tools/fork-sync/compare.mjs --baseline <dir|manifest.json> --current <dir> [--pudding <repo>] [--label <name>] [--out <report.md>]
 *
 * No external dependencies. The report is intentionally file-level: KeyCat's recovered
 * frontend is obfuscated, so feature review still comes before any code copy.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const IGNORE_DIRS = new Set([
  '.git', '.github', 'node_modules', 'dist', 'build', 'target', 'signing',
  'snaps', '_site', '.worktrees', 'coverage', '.next', '.cache'
]);

const TEXT_EXTENSIONS = new Set([
  '.rs', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.html', '.htm', '.css',
  '.md', '.txt', '.json', '.yml', '.yaml', '.toml', '.sh', '.ps1', '.swift', '.py'
]);

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) throw new Error(`unexpected argument: ${arg}`);
    const key = arg.slice(2);
    const value = argv[i + 1];
    if (!value || value.startsWith('--')) throw new Error(`missing value for --${key}`);
    out[key] = value;
    i++;
  }
  return out;
}

function normalizeText(buffer) {
  return buffer.toString('utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function hashFile(filePath, stat) {
  const buffer = fs.readFileSync(filePath);
  const data = TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase())
    ? Buffer.from(normalizeText(buffer), 'utf8')
    : buffer;
  return crypto.createHash('sha256').update(data).digest('hex');
}

function walk(dir, base = dir) {
  const result = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.github') {
      if (entry.isDirectory()) continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      result.push(...walk(full, base));
    } else if (entry.isFile()) {
      const rel = path.relative(base, full).split(path.sep).join('/');
      const stat = fs.statSync(full);
      result.push({ path: rel, size: stat.size, sha256: hashFile(full, stat) });
    }
  }
  return result;
}

function snapshot(dir) {
  const files = {};
  for (const item of walk(dir)) files[item.path] = { size: item.size, sha256: item.sha256 };
  return { format: 'pudding-fork-snapshot/1', generatedAt: new Date().toISOString(), root: path.basename(path.resolve(dir)), files };
}

function loadBaseline(value) {
  if (value.toLowerCase().endsWith('.json')) {
    const parsed = JSON.parse(fs.readFileSync(value, 'utf8'));
    if (!parsed.files) throw new Error(`baseline manifest has no "files": ${value}`);
    return parsed.files;
  }
  const files = {};
  for (const item of walk(value)) files[item.path] = { size: item.size, sha256: item.sha256 };
  return files;
}

function scanMarkers(repoRoot) {
  const found = [];
  for (const item of walk(repoRoot)) {
    if (!TEXT_EXTENSIONS.has(path.extname(item.path).toLowerCase())) continue;
    const full = path.join(repoRoot, item.path);
    const lines = normalizeText(fs.readFileSync(full)).split('\n');
    for (let i = 0; i < lines.length; i++) {
      const match = lines[i].match(/PUDDING-FORK\[([A-Za-z0-9_-]+)\]/);
      if (match) found.push({ id: match[1], file: item.path, line: i + 1, text: lines[i].trim() });
    }
  }
  return found;
}

function table(rows, columns) {
  const head = `| ${columns.join(' | ')} |\n| ${columns.map(() => '---').join(' | ')} |`;
  if (!rows.length) return `${head}\n| （无） | ${columns.slice(1).map(() => '').join(' | ')} |`;
  return [head, ...rows.map((row) => `| ${row.join(' | ')} |`)].join('\n');
}

function printUsage() {
  console.log([
    'Usage:',
    '  node tools/fork-sync/compare.mjs --snapshot <dir> --out <manifest.json>',
    '  node tools/fork-sync/compare.mjs --baseline <dir|manifest.json> --current <dir> [--pudding <repo>] [--label <name>] [--out <report.md>]',
    '',
    'Examples:',
    '  node tools/fork-sync/compare.mjs --snapshot D:\\KeyCat\\v1.3.2\\web-readable --out docs/fork-reports/keycat-v1.3.2-web.json',
    '  node tools/fork-sync/compare.mjs --baseline docs/fork-reports/keycat-v1.3.2-web.json --current D:\\KeyCat\\v1.4.0\\web-readable --pudding . --out docs/fork-reports/keycat-v1.4.0.md'
  ].join('\n'));
}

function main() {
  if (process.argv.includes('--help') || process.argv.length === 2) {
    printUsage();
    return;
  }
  const args = parseArgs(process.argv);

  if (args.snapshot) {
    if (!args.out) throw new Error('--snapshot requires --out');
    const data = snapshot(args.snapshot);
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    fs.writeFileSync(args.out, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    console.log(`snapshot: ${Object.keys(data.files).length} files -> ${args.out}`);
    return;
  }

  if (!args.baseline || !args.current) {
    throw new Error('compare mode requires --baseline and --current (or use --snapshot)');
  }

  const baseline = loadBaseline(args.baseline);
  const current = {};
  for (const item of walk(args.current)) current[item.path] = { size: item.size, sha256: item.sha256 };

  const baselinePaths = Object.keys(baseline).sort();
  const currentPaths = Object.keys(current).sort();
  const added = currentPaths.filter((p) => !(p in baseline));
  const removed = baselinePaths.filter((p) => !(p in current));
  const modified = currentPaths.filter((p) => p in baseline && baseline[p].sha256 !== current[p].sha256);
  const unchanged = currentPaths.filter((p) => p in baseline && baseline[p].sha256 === current[p].sha256);

  const label = args.label || path.basename(path.resolve(args.current));
  const lines = [
    `# KeyCat 上游差异报告：${label}`,
    '',
    `- 生成时间：${new Date().toISOString()}`,
    `- 基线：\`${args.baseline}\``,
    `- 当前：\`${args.current}\``,
    `- 文件数：新增 ${added.length} / 修改 ${modified.length} / 删除 ${removed.length} / 未变 ${unchanged.length}`,
    '',
    '## 新增文件（优先看这里）',
    '',
    table(added.map((p) => [`\`${p}\``, String(current[p].size)]), ['文件', '大小']),
    '',
    '## 修改文件',
    '',
    table(modified.map((p) => [`\`${p}\``, `${baseline[p].size} → ${current[p].size}`]), ['文件', '大小']),
    '',
    '## 删除文件',
    '',
    table(removed.map((p) => [`\`${p}\``, String(baseline[p].size)]), ['文件', '基线大小']),
    ''
  ];

  if (args.pudding) {
    const markers = scanMarkers(args.pudding);
    lines.push('## Pudding 中的 PUDDING-FORK 标记', '');
    if (!markers.length) {
      lines.push('未找到标记。请确认 `--pudding` 指向 Pudding 仓库根目录。');
    } else {
      const byId = new Map();
      for (const marker of markers) {
        if (!byId.has(marker.id)) byId.set(marker.id, []);
        byId.get(marker.id).push(marker);
      }
      lines.push(table(
        [...byId.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([id, items]) => [
          `\`${id}\``,
          String(items.length),
          items.map((item) => `\`${item.file}:${item.line}\``).join('<br>')
        ]),
        ['ID', '标记数', '位置']
      ));
    }
    lines.push('');
  }

  lines.push('## 使用建议', '', '1. 先读「新增文件」，判断是否有 KeyCat 的新功能。', '2. 再读「修改文件」，确认已有功能是否发生行为变化。', '3. 对照 `docs/FORK_NOTES.md` 的台账和 `PUDDING-FORK` 标记，选择性移植，不直接覆盖 Pudding 的本地改动。', '');
  const body = lines.join('\n');

  if (args.out) {
    fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
    fs.writeFileSync(args.out, `${body}\n`, 'utf8');
    console.log(`report: added=${added.length} modified=${modified.length} removed=${removed.length} -> ${args.out}`);
  } else {
    process.stdout.write(`${body}\n`);
  }
}

try {
  main();
} catch (error) {
  console.error(`fork-sync: ${error.message}`);
  process.exit(1);
}
