/**
 * EdgeOne Pages 部署脚本
 * 用法：npm run deploy
 *
 * 两条路径：
 *  A. CLI 直传：环境变量 EDGEONE_API_TOKEN 存在，或本机已 `npx edgeone login` 过 →
 *     自动 `npx edgeone pages deploy` 上传 dist/
 *  B. 控制台上传：否则构建并打包 dist.zip，打印腾讯云控制台拖拽上传步骤
 *
 * 部署成功后拿到默认域名（形如 https://<id>.edgeone.app 或 *.edgeowner.app），
 * 把它写进 astro.config.mjs 的 site 或部署命令前设 SITE=<域名>，
 * sitemap 与 canonical 会自动启用。
 */
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIST = join(ROOT, 'dist');
const ZIP = join(ROOT, 'dist.zip');

function build() {
  console.log('== 1/3 构建 ==');
  execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
  if (!existsSync(join(DIST, 'index.html'))) throw new Error('构建产物缺失 dist/index.html');
}

function makeZip() {
  console.log('== 2/3 打包 dist.zip（压缩 dist 内容，不含顶层目录）==');
  rmSync(ZIP, { force: true });
  const distWin = DIST.replace(/\//g, '\\');
  const zipWin = ZIP.replace(/\//g, '\\');
  const ps = [
    '$ErrorActionPreference="Stop"',
    `Compress-Archive -Path "${distWin}\\*" -DestinationPath "${zipWin}" -CompressionLevel Optimal -Force`,
  ].join('; ');
  const r = spawnSync('powershell.exe', ['-NoProfile', '-Command', ps], { stdio: 'inherit', shell: false });
  if (r.status !== 0) throw new Error('打包失败');
  console.log(`   产物：${ZIP}`);
}

function cliDeploy() {
  console.log('== 3/3 检测到 EdgeOne 凭据，CLI 直传 ==');
  const env = { ...process.env };
  const r = spawnSync('npx', ['--yes', 'edgeone', 'pages', 'deploy', '--dir', 'dist'], {
    cwd: ROOT, stdio: 'inherit', env,
  });
  if (r.status !== 0) {
    console.error('\nCLI 直传失败。备选：用刚生成的 dist.zip 到控制台手动上传（见下）。');
    printConsoleGuide();
    process.exit(r.status ?? 1);
  }
}

function printConsoleGuide() {
  console.log(`
──────────────────────────────────────────────────────────
== 控制台上传步骤（约 2 分钟）==
1. 打开 https://console.cloud.tencent.com/edgeone/pages
   （首次进入需开通 EdgeOne Pages，个人实名即可，免费）
2. 「创建项目」→ 选择「直接上传」→ 拖入本仓库根目录的 dist.zip
3. 部署完成后，项目详情页会给出默认域名：
   https://<project-id>.edgeone.app（或 *.edgeowner.app）
4. 回填域名：astro.config.mjs 的 site 字段（或部署命令前加 SITE=<域名>），
   重新 npm run build + 上传一次，sitemap/canonical 即生效
──────────────────────────────────────────────────────────`);
}

build();

const hasToken = Boolean(process.env.EDGEONE_API_TOKEN || process.env.EDGEONE_TOKEN);
if (hasToken) {
  makeZip();
  cliDeploy();
} else {
  makeZip();
  console.log('== 3/3 未检测到 EDGEONE_API_TOKEN，走控制台上传 ==');
  printConsoleGuide();
  console.log('\n提示：如果你已在终端 `npx edgeone login` 登录，或设置 EDGEONE_API_TOKEN，');
  console.log('      重新运行 npm run deploy 即可 CLI 直传。');
}
