import { build } from 'esbuild';
import { copyFile, mkdir, rm } from 'node:fs/promises';

const outDir = '.arcadible-public';
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  outdir: outDir,
});
await Promise.all(['index.html', 'style.css'].map(file => copyFile(`src/${file}`, `${outDir}/${file}`)));
console.log(`Built Orbit Loom into ${outDir}/`);
