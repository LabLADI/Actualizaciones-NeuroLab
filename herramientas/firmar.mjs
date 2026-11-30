// Arma y firma neurolab.json, el aviso que leen todas las instalaciones de NeuroLab (29/11/2026).
// Lo corre GitHub Actions (.github/workflows/firmar.yml) al publicar una versión o al cambiar bloqueadas.txt.
// Necesita el secreto NL_LLAVE_ACT: el contenido del archivo neurolab-llave-actualizaciones.json que crea el emisor
// de licencias. La llave privada nunca se escribe en el repositorio ni se imprime.
// Uso local (pruebas): NL_LLAVE_ACT="$(cat llave.json)" node herramientas/firmar.mjs --version 0.9.9 --exe archivo.exe
import crypto from 'node:crypto';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';

export const PREFIJO_FIRMA = 'neurolab-actualizacion|';
const REPO = process.env.GITHUB_REPOSITORY || 'LabLADI/Actualizaciones-NeuroLab';

// Lista de licencias bloqueadas: un folio o código de equipo por renglón; lo que va después de # es comentario.
export const leerBloqueadas = t =>
  String(t || '')
    .split('\n')
    .map(l => l.replace(/#.*/, '').trim())
    .filter(Boolean);

export function firmar(datos, llaveJson) {
  const j = typeof llaveJson === 'string' ? JSON.parse(llaveJson) : llaveJson;
  if (j.kty !== 'OKP' || j.crv !== 'Ed25519' || !j.d) throw new Error('NL_LLAVE_ACT no es una llave Ed25519 privada');
  const key = crypto.createPrivateKey({key: {kty: 'OKP', crv: 'Ed25519', d: j.d, x: j.x}, format: 'jwk'});
  const d = Buffer.from(JSON.stringify(datos)).toString('base64url');
  return {d, f: crypto.sign(null, Buffer.from(PREFIJO_FIRMA + d), key).toString('base64url')};
}

const gh = async (ruta, o = {}) => {
  const r = await fetch('https://api.github.com' + ruta, {
    ...o,
    headers: {accept: 'application/vnd.github+json', authorization: `Bearer ${process.env.GITHUB_TOKEN}`, ...(o.headers || {})}
  });
  if (!r.ok) throw new Error(`GitHub ${ruta}: ${r.status}`);
  return r.json();
};
const huella = async url => {
  const r = await fetch(url, {headers: {accept: 'application/octet-stream', authorization: `Bearer ${process.env.GITHUB_TOKEN}`}});
  if (!r.ok) throw new Error('No se pudo descargar ' + url);
  const b = Buffer.from(await r.arrayBuffer());
  return {sha256: crypto.createHash('sha256').update(b).digest('hex'), tam: b.length};
};

async function principal() {
  const llave = process.env.NL_LLAVE_ACT;
  if (!llave) throw new Error('Falta el secreto NL_LLAVE_ACT (ver README)');
  const anterior = fs.existsSync('neurolab.json') ? JSON.parse(fs.readFileSync('neurolab.json', 'utf8')) : null;
  let datos = anterior ? JSON.parse(Buffer.from(anterior.d, 'base64url').toString('utf8')) : {producto: 'NeuroLab'};
  // Última versión publicada (no las de prueba): sus instaladores normal y de Windows 8.1.
  const R = (await gh(`/repos/${REPO}/releases?per_page=20`)).find(r => !r.draft && !r.prerelease);
  if (R) {
    const version = R.tag_name.replace(/^v/, '');
    if (version !== datos.version) {
      const exe = R.assets.find(a => /^NeuroLab-Instalador-[\d.]+\.exe$/.test(a.name)),
        w8 = R.assets.find(a => /-Windows8\.exe$/.test(a.name));
      if (!exe) throw new Error(`La versión ${version} no tiene el instalador NeuroLab-Instalador-${version}.exe`);
      const h = await huella(exe.url),
        h8 = w8 ? await huella(w8.url) : null;
      datos = {
        ...datos,
        version,
        publicada: R.published_at,
        notas: String(R.body || '').slice(0, 4000),
        url: exe.browser_download_url,
        ...h,
        win8: w8 ? {url: w8.browser_download_url, ...h8} : null
      };
    }
  }
  datos.producto = 'NeuroLab';
  datos.bloqueadas = leerBloqueadas(fs.existsSync('bloqueadas.txt') ? fs.readFileSync('bloqueadas.txt', 'utf8') : '');
  datos.seq = Math.floor(Date.now() / 1000);
  fs.writeFileSync('neurolab.json', JSON.stringify(firmar(datos, llave), null, 1) + '\n');
  console.log(`neurolab.json firmado: versión ${datos.version || '—'}, ${datos.bloqueadas.length} licencia(s) bloqueada(s).`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) principal().catch(e => {
  console.error(e.message);
  process.exit(1);
});
