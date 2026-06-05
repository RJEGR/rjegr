# Ricardo Gómez-Reyes — Sitio personal / Personal website

Sitio web académico de una sola página (HTML estático, sin compilación). Listo para publicarse en **GitHub Pages**.

Static single-page academic site (plain HTML, no build step). Ready to publish on **GitHub Pages**.

---

## 📂 Qué contiene / What's inside

| Ruta | Descripción |
|------|-------------|
| `index.html` | La página completa (todo el contenido y estilos). |
| `assets/` | Imagen de perfil, fondo de ADN (`dna-bg.js`), panel de ajustes. |
| `files/CV_Gomez-Reyes.pdf` | Tu CV, enlazado desde la sección **CV**. |
| `.nojekyll` | Le dice a GitHub Pages que sirva los archivos tal cual (sin procesar con Jekyll). |

> Las carpetas `uploads/` y `screenshots/` son archivos de trabajo y **no son necesarias** para el sitio publicado. Puedes subirlas o no; no afectan la página.

---

## 🚀 Publicar en GitHub Pages / Publish on GitHub Pages

### Opción A — Desde la web de GitHub (sin terminal)

1. Crea un repositorio nuevo en GitHub. Para una URL de usuario (`https://TU-USUARIO.github.io`), nómbralo exactamente **`TU-USUARIO.github.io`**. Para una URL de proyecto (`https://TU-USUARIO.github.io/mi-sitio`), usa cualquier nombre, p. ej. **`mi-sitio`**.
2. En el repo → **Add file → Upload files** → arrastra **todo** el contenido de esta carpeta (incluido `index.html`, `assets/`, `files/` y `.nojekyll`). Haz **Commit**.
3. Ve a **Settings → Pages**.
4. En **Build and deployment → Source**, elige **Deploy from a branch**.
5. En **Branch**, selecciona **`main`** y carpeta **`/ (root)`**. Guarda (**Save**).
6. Espera ~1 minuto. La URL aparecerá arriba en esa misma pantalla.

### Opción B — Con terminal (git)

```bash
# dentro de esta carpeta
git init
git add .
git commit -m "Publicar sitio personal"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

Luego sigue los pasos **3–6** de la Opción A.

---

## 🔗 Después de publicar / After publishing

- La URL será `https://TU-USUARIO.github.io/` (repo de usuario) o `https://TU-USUARIO.github.io/TU-REPO/` (repo de proyecto).
- Para **actualizar** el sitio: vuelve a subir/`push` los archivos cambiados. GitHub Pages se reconstruye solo en ~1 min.
- Para **cambiar el CV**: reemplaza `files/CV_Gomez-Reyes.pdf` (mismo nombre) y sube el cambio.

---

## ✏️ Notas / Notes

- Toda la tipografía, iconos y utilidades (Google Fonts, Lucide, Tailwind, React) se cargan por CDN vía HTTPS, así que funcionan directamente en GitHub Pages sin instalar nada.
- Todas las rutas internas son **relativas** (`assets/…`, `files/…`), por lo que el sitio funciona tanto en una URL de usuario como en una de proyecto (subcarpeta).
- El sitio es bilingüe (EN/ES) con un interruptor en la barra superior.
