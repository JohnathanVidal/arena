# Arena – Torneos de peleas (Firebase + Cloudinary)

App web de torneos de peleas con login de Google, datos en Firestore y fotos en Cloudinary. Sin build: HTML + CSS + módulos JS.

```
index.html · css/styles.css · js/{firebase-config,auth,db,cloudinary,tournament,ui,main}.js
```
- `tournament.js`: lógica pura (llaves, play-offs, tablas, estadísticas, comparador). `ui.js`: vistas y eventos. `db.js`: Firestore. `cloudinary.js`: fotos.

## 1. Habilitar Google en Firebase (proyecto `arena-79185`)
1. Consola de Firebase → **Authentication** → pulsa **Get started** (obligatorio: sin esto Firebase responde `CONFIGURATION_NOT_FOUND`) → pestaña **Sign-in method** → **Google** → Enable → elige email de soporte → Save.
2. **Authentication → Settings → Authorized domains**: `localhost` ya viene; añade tu dominio de Hosting (`arena-79185.web.app` y `arena-79185.firebaseapp.com` suelen estar) y cualquier dominio propio.
3. **Firestore Database** → *Create database* (modo producción).

## 2. Reglas de seguridad de Firestore
Firestore → **Rules** → pega y publica. Cada usuario solo lee/escribe su propio árbol:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
Datos: `users/{uid}/series/{id}` y `users/{uid}/trash/{id}`.

## 3. Cloudinary
Settings → Upload → *Upload presets*: `arena_unsigned` debe ser **Unsigned**. Las fotos se recortan a cuadrado, se reducen a máx. 400×400 y se suben a la carpeta `arena`; en Firestore solo se guarda la `secure_url`.

## 4. Probar en local
Los módulos ES no funcionan con doble clic (`file://`). Sirve la carpeta:
- VS Code → extensión **Live Server** → *Open with Live Server*, o
- `npx serve .` / `python -m http.server 8000` y abre `http://localhost:8000`.

## 5. Desplegar en Firebase Hosting
```
npm i -g firebase-tools
firebase login
firebase init hosting     # proyecto arena-79185 · public directory: .  · single-page app: No · no sobrescribir index.html
firebase deploy --only hosting
```
(En `firebase.json` añade `"ignore": ["README.md", "firebase.json", "**/.*"]` si no quieres publicar el README.)

## Importar peleadores desde Excel y países
- En **Peleadores** (antes de iniciar la temporada) pulsa **Importar desde Excel** (.xlsx/.xls/.csv). Columnas: `Personaje | Arte marcial / Estilo | País | Resumen breve`. Se omiten nombres repetidos y los países no reconocidos quedan sin bandera.
- Cada peleador tiene un desplegable de **País** (todos los países del mundo) que se filtra al escribir; "Desconocido" no muestra bandera. Banderas de flagsapi.com, guardadas como código ISO (`JP`, `US`…).

## Tipos de serie (v4)
Al crear una serie eliges: 🥋 **Artes Marciales** (rounds), 🥊 **Boxeo** (5 categorías Bitweight…Gigaweight, puntos por KO/decisión, Torneo de los 16 con la tabla global) o ⚽ **Fútbol** (Liga ida / ida y vuelta + Copa de los 8 mejores, o solo Copa). El tipo se guarda en `type` (`martial` | `boxing` | `football`); las series antiguas sin `type` son de artes marciales.

## Migración y copias
- Al iniciar sesión, si hay datos antiguos en `localStorage` aparece un aviso para migrarlos (solo si aceptas; las fotos en base64 se suben a Cloudinary). Después localStorage ya no se usa.
- Si los datos viven en otro dominio (p. ej. la versión anterior), usa allí **Exportar todo / Exportar serie** y aquí **Copia de seguridad → Importar datos**.
- Errores de red: aparece un aviso "Toca para reintentar" abajo a la derecha.

## Si GitHub Pages no muestra los cambios
- Pages tarda 1–10 min en publicar y el navegador cachea los módulos JS: espera a que el despliegue termine (pestaña *Actions*) y recarga con `Ctrl+Shift+R`.
- Cada cambio de código debería subir el número de versión (`?v=7` en `index.html` y en los `import` de `js/*.js`) para forzar la descarga. La versión cargada se ve junto a tu nombre, arriba a la derecha (`· v7`).
- Verifica que `index.html` y la carpeta `js/` estén en la **raíz** del repo (o en la carpeta que Pages publica), no dentro de una subcarpeta `arena-app/`.

**Escudos de fútbol (v5):** sube un PNG con fondo transparente; se muestra completo, a color y sin recorte redondo (máx. 400×400, conserva la transparencia).

**v6:** (1) Todas las tablas de boxeo y fútbol muestran ▲/▼/– según el movimiento tras el último partido jugado (igual que artes marciales). (2) La liga de fútbol se juega por **jornadas** (cada equipo juega una vez por jornada; la vuelta repite las jornadas con la localía invertida). Las ligas ya iniciadas se reordenan por jornadas al abrirlas, conservando los resultados.

**v7:**
1. **Escudos:** solo PNG/WebP con fondo transparente (se rechazan JPG y las imágenes con fondo). Se muestran como *sticker* (solo el escudo, con contorno blanco) y sin ajuste automático: al subirlo se abre un recorte manual (arrastrar + zoom, botón *Centrar*) y no se guarda si el escudo queda cortado. Se sube un PNG 400×400 transparente (`js/crop.js`).
2. **Liga + Copa (fútbol, ligas nuevas):** fase 1 todos contra todos → 1-8 (verde) cuadrangulares de Liga (2 grupos al azar, el 1º de cada grupo a la Final; campeón = ⭐ encima del escudo + «Campeón de Liga»), 1-16 (amarillo) Copa en llaves directas (campeón = 🏆 + «Campeón de Copa»), últimos 3 (rojo) → **Ascenso/Descenso** con 3 equipos que ingresas a mano (todos contra todos: 3 primeros ascienden en verde, 3 últimos descienden en rojo). Las ligas ya iniciadas antes de v7 siguen con el formato anterior. Los partidos de grupos usan ida o ida y vuelta según la serie.
3. **Víctima favorita / Mayor rival (todos los deportes):** *Artes marciales y boxeo* → víctima: más victorias, desempate menos rounds en contra; rival: más derrotas, desempate menos rounds a favor. *Fútbol* → víctima: más victorias, desempate mayor goleada y menos goles en contra; rival: más derrotas, desempate mayor diferencia de goles en contra.
