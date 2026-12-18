// Gera os PNGs das artes a partir dos HTML de fonte/posts (sem instalar nada: usa o Edge/Chrome sem janela).
//   node gerar.mjs            → todas
//   node gerar.mjs 01 03-02   → só as que começam com esses prefixos
// Arquivos "story-*.html" viram 1080 x 1920 em ../stories; os outros, 1080 x 1350 em ../posts.
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url));
const filtros = process.argv.slice(2);
const porta = 8790;
let srv = null;
try { await fetch(`http://127.0.0.1:${porta}/`); } catch { srv = spawn('python', [join(AQUI, 'captura', 'servidor.py'), String(porta)], { stdio: 'ignore' }); await new Promise(r => setTimeout(r, 1500)); }
const base = `http://127.0.0.1:${porta}/${encodeURIComponent('Divulgacao Instagram Evento (2026-12-19)')}/fonte/posts/`;
const lote = readdirSync(join(AQUI, 'posts')).filter(f => f.endsWith('.html')).filter(f => !filtros.length || filtros.some(x => f.startsWith(x))).map(f => {
  const st = f.startsWith('story');
  return { url: base + encodeURIComponent(f), saida: join(AQUI, '..', st ? 'stories' : 'posts', f.replace('.html', '.png')), w: 1080, h: st ? 1920 : 1350 };
});
const arq = join(AQUI, 'captura', 'lote.json');
writeFileSync(arq, JSON.stringify(lote));
execFileSync('node', [join(AQUI, 'captura', 'cdp.mjs'), 'lote', arq], { stdio: 'inherit' });
if (srv) srv.kill();
