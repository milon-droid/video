// Сборка один раз, материалы — ссылкой (не копируются): node scripts/bundle.mjs папка
import {bundle} from '@remotion/bundler'; import path from 'node:path';
await bundle({entryPoint: path.resolve('src/index.ts'), symlinkPublicDir: true, outDir: path.resolve(process.argv[2])}); console.log('ok');
