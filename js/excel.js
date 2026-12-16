// Importación y plantillas Excel. Columnas según el deporte (ver TEMPLATES).
import { findCode, norm } from './countries.js?v=11';
import { CATS } from './tournament.js?v=13';

// Encabezados y filas de ejemplo de la plantilla de cada deporte.
export const TEMPLATES = {
  martial: { file: 'plantilla-artes-marciales.xlsx', rows: [
    ['Personaje', 'Arte marcial / Estilo', 'País', 'Resumen breve'],
    ['Ryu', 'Karate', 'Japón', 'Luchador legendario'],
    ['Peleador Ejemplo 2', 'Muay Thai', 'Tailandia', 'Especialista en rodillazos'],
    ['Peleador Ejemplo 3', 'Capoeira', 'Brasil', 'Ágil e impredecible']] },
  boxing: { file: 'plantilla-boxeo.xlsx', rows: [
    ['Nombre', 'País', 'Categoría'],
    ['Mike Tyson', 'Estados Unidos', 'Megaweight'],
    ['Boxeador Ejemplo 2', 'México', 'Kiloweight'],
    ['Boxeador Ejemplo 3', 'Colombia', 'Bitweight']] },
  football: { file: 'plantilla-futbol.xlsx', rows: [['Nombre'], ['Real Madrid'], ['Boca Juniors'], ['Atlético Nacional']] }
};

// Convierte filas (array de arrays) en participantes. Detecta columnas por su encabezado; si no hay, usa el orden de la plantilla.
export function rowsToPeople(rows, type = 'martial') {
  const head = (rows[0] || []).map(norm), hasHead = head.some(h => /personaje|nombre|pais/.test(h));
  const col = (keys, d) => { const i = head.findIndex(h => keys.some(k => h.includes(k))); return i >= 0 ? i : d; };
  const m = type === 'martial', bx = type === 'boxing';
  const n = col(['personaje', 'nombre'], 0), st = m ? col(['estilo', 'arte'], 1) : -1, pa = m ? col(['pais'], 2) : bx ? col(['pais'], 1) : -1,
    de = m ? col(['resumen', 'descrip', 'contexto'], 3) : -1, ca = bx ? col(['categor'], 2) : -1;
  const val = v => String(v == null ? '' : v).trim();
  const cat = v => CATS.find(c => c.toLowerCase() === val(v).toLowerCase()) || '';
  return rows.slice(hasHead ? 1 : 0).map(r => ({ name: val(r[n]), style: val(r[st]), country: findCode(r[pa]), desc: val(r[de]), ...(bx && { cat: cat(r[ca]) }) })).filter(p => p.name);
}

// SheetJS se carga bajo demanda (solo al importar o descargar la plantilla).
const sheetJS = () => import('https://cdn.sheetjs.com/xlsx-0.20.3/package/xlsx.mjs');

export async function parsePeople(file, type) {
  const X = await sheetJS();
  const wb = X.read(await file.arrayBuffer());
  return rowsToPeople(X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '' }), type);
}

export async function downloadTemplate(type) {
  const X = await sheetJS(), t = TEMPLATES[type], ws = X.utils.aoa_to_sheet(t.rows), wb = X.utils.book_new();
  ws['!cols'] = t.rows[0].map((_, i) => ({ wch: Math.max(...t.rows.map(r => r[i].length)) + 4 }));
  X.utils.book_append_sheet(wb, ws, 'Plantilla');
  X.writeFile(wb, t.file);
}
