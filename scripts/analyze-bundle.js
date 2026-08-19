/**
 * Bundle 体积分析脚本 (自研)
 *
 * 用法:
 *   npm run build && node scripts/analyze-bundle.js
 *
 * 输出: 按大小排序的 chunk 列表、总体积、Top 5 大模块分析
 *
 * ★ 为什么写这个脚本 (面试要点):
 * - 面试官问"分包优化效果怎么量化" → 跑这个脚本给出数字
 * - 定位: 快速诊断 (体积分布/Top chunk/超大文件预警)
 * - 局限 (诚实说明): 不是精确的首屏分析, 精确分析用 Lighthouse 或 webpack-bundle-analyzer
 */

const fs = require('node:fs');
const path = require('node:path');

const DIST_DIR = path.join(__dirname, '..', 'dist');

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${bytes} B`;
}

function analyze() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ dist/ 目录不存在,请先运行 npm run build');
    process.exit(1);
  }

  // 收集所有 JS 文件 (递归遍历 dist/)
  const files = [];
  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.name.endsWith('.js')) {
        const stat = fs.statSync(full);
        files.push({
          name: entry.name,
          path: path.relative(DIST_DIR, full),
          size: stat.size,
        });
      }
    }
  }
  walk(DIST_DIR);

  // 按大小降序
  files.sort((a, b) => b.size - a.size);

  // 分类统计
  let totalJS = 0;
  let vendorJS = 0;
  let appJS = 0;

  // 已知第三方大依赖的特征串 (用于探测不带 node_modules 前缀的 vendor chunk)
  const VENDOR_MARKERS = [
    '@ant-design',
    'node_modules',
    'antd',
    'd3',
    'echarts',
    'g2',
    'dayjs',
    'react',
    'lodash',
  ];

  function isVendorChunk(file) {
    // 1. 文件名带 node_modules 前缀 → 直接判 vendor
    if (file.name.startsWith('node_modules')) return true;
    // 2. 文件名含 antd/d3 等 → 判 vendor
    if (/antd|d3|echarts|g2|dayjs|lodash|react-window|react-query/.test(file.name)) {
      return true;
    }
    // 3. 内容探测: 读文件开头, 若含第三方特征串 → vendor (规避哈希后丢失前缀的情况)
    try {
      const fullPath = path.join(DIST_DIR, file.path);
      const fd = fs.openSync(fullPath, 'r');
      const buf = Buffer.alloc(4096);
      fs.readSync(fd, buf, 0, 4096, 0);
      fs.closeSync(fd);
      const head = buf.toString('utf8');
      return VENDOR_MARKERS.some((m) => head.includes(m));
    } catch {
      return false;
    }
  }

  for (const f of files) {
    totalJS += f.size;
    if (isVendorChunk(f)) {
      vendorJS += f.size;
    } else {
      appJS += f.size;
    }
  }

  // 输出报告
  console.log('\n📦 ======== Bundle 体积分析报告 ========\n');
  console.log(`  JS 总大小:    ${formatSize(totalJS)}`);
  console.log(`  第三方依赖:    ${formatSize(vendorJS)} (${((vendorJS / totalJS) * 100).toFixed(1)}%)`);
  console.log(`  业务代码:      ${formatSize(appJS)} (${((appJS / totalJS) * 100).toFixed(1)}%)`);
  console.log(`  文件数:        ${files.length}\n`);

  console.log('📋 Top 20 最大 chunk:\n');
  console.log('  大小        chunk 名称');
  console.log('  --------   ----------');

  for (const f of files.slice(0, 20)) {
    const bar = '█'.repeat(Math.min(40, Math.round((f.size / files[0].size) * 40)));
    console.log(`  ${formatSize(f.size).padEnd(10)} ${bar} ${f.name.slice(0, 70)}`);
  }

  // 入口 chunk 分析 (诚实口径: 只统计非 async 的入口文件)
  console.log('\n🔍 入口 chunk 分析:\n');

  const entryFiles = files.filter((f) => !f.name.endsWith('.async.js'));
  const entrySize = entryFiles.reduce((s, f) => s + f.size, 0);
  console.log(`  入口 JS 体积: ${formatSize(entrySize)} (${entryFiles.length} 个非 async 文件)`);
  if (entryFiles.length > 0) {
    console.log(`  - ${entryFiles.map((f) => f.name).join(', ')}`);
  }
  console.log(
    '  (注: 完整首屏还包含入口静态依赖的 framework/layout 异步 chunk,\n' +
    '   精确首屏分析请用 Lighthouse 或 webpack-bundle-analyzer)\n',
  );

  // 大文件警告
  const largeFiles = files.filter((f) => f.size > 500 * 1024);
  if (largeFiles.length > 0) {
    console.log('⚠️  超大 chunk (>500KB)，建议拆分或按需加载:\n');
    for (const f of largeFiles) {
      console.log(`  - ${f.name.slice(0, 60)}: ${formatSize(f.size)}`);
    }
    console.log('');
  }

  console.log('💡 优化建议:');
  console.log('  1. 用 CDN 加载 react / antd / moment 等稳定大依赖 (externals)');
  console.log('  2. @ant-design/plots 按图表类型按需引入 (非全量 import)');
  console.log('  3. @ant-design/icons 检查是否用了 tree-shaking 引入方式');
  console.log('  4. locale 文件只保留当前使用的语言\n');
}

analyze();
