// Builds the WordPress plugin folder dist/sandtons-tools/: the PHP from plugin/ and the tool files from core/, tools/, data/ and img/ in assets/.
// The version (from the release tag) is written into the plugin header and the SANDTONS_TOOLS_VERSION constant.
// The release workflow zips the folder; locally the folder can be copied or mounted as it is.
//
// usage: node scripts/build-plugin.mjs [--version 1.4.0]
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'dist', 'sandtons-tools');
const i = process.argv.indexOf('--version');
const version = i > -1 ? process.argv[i + 1] : null;
if (version !== null && !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('version must look like 1.4.0, got', version);
  process.exit(1);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'plugin'), OUT, { recursive: true });
for (const folder of ['core', 'tools', 'data', 'img']) {
  cpSync(join(ROOT, folder), join(OUT, 'assets', folder), { recursive: true });
}
// The tool stylesheet points at its images as url(img/...), which is right in the Showroom (the CSS sits inside the page next to img/).
// In the plugin the stylesheet is the file assets/core/sandtons-tools.css, so the same address must go one folder up.
{
  const cssFile = join(OUT, 'assets', 'core', 'sandtons-tools.css');
  const css = readFileSync(cssFile, 'utf8');
  writeFileSync(cssFile, css.replace(/url\((['"]?)img\//g, 'url($1../img/'), 'utf8');
}
if (version) {
  const main = join(OUT, 'sandtons-tools.php');
  let php = readFileSync(main, 'utf8');
  php = php.replace(/^ \* Version: .*$/m, ' * Version: ' + version)
           .replace(/define\( 'SANDTONS_TOOLS_VERSION', '[^']*' \);/, "define( 'SANDTONS_TOOLS_VERSION', '" + version + "' );");
  writeFileSync(main, php, 'utf8');
}
for (const must of ['sandtons-tools.php', 'assets/core/sandtons-tools.js', 'assets/core/sandtons-tools.css', 'assets/tools/msp.js']) {
  if (!existsSync(join(OUT, must))) {
    console.error('missing in the build:', must);
    process.exit(1);
  }
}
console.log('built dist/sandtons-tools', version ? 'version ' + version : '(version as in plugin/sandtons-tools.php)');
