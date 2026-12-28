// =====================================================================
// CONTROL ÚNICO DE LOS BOTONES: lo usan todas las páginas "boton_...".
// Cambia el color aquí y cambia en todas; no hay que tocar las páginas.
// GitHub Pages tarda hasta ~10 minutos en reflejar el cambio.
// =====================================================================
(function () {
  var CONFIG = {
    // Color de los botones. El degradado, el hover y las sombras se calculan solos.
    //   Año nuevo:       "#c7a339"
    //   Navidad:         "#c30f16"
    //   Azul de siempre: "#0c477e"
    color: "#c7a339",
    // Cambio programado: desde esa fecha y hora los botones pasan solos a este color.
    // Hora de Lima (-05:00). Pasada la fecha manda este color y ya no el de arriba.
    // Para no programar nada (y usar siempre el de arriba), deja desde: "".
    cambio: { desde: "2027-01-02T00:00:01-05:00", color: "#0c477e" },
    // Color del texto. Vacío = se elige solo, blanco u oscuro, el que mejor se lea.
    texto: "",
    // Color propio por página, por nombre de archivo. Ejemplo:
    //   "boton_cobertura.html": "#01768b"
    paginas: {}
  };

  var pagina = decodeURIComponent((location.pathname.split("/").pop() || "").trim());
  var desde = CONFIG.cambio.desde ? new Date(CONFIG.cambio.desde).getTime() : NaN;

  // Contraste con el blanco (1 a 21): mientras más alto, mejor se lee.
  function contrasteConBlanco(rgb) {
    var l = rgb.map(function (c) { c /= 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
    return 1.05 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05);
  }

  // Devuelve las variables de color que tocan en este momento.
  function variables() {
    var color = CONFIG.paginas[pagina] || (Date.now() >= desde ? CONFIG.cambio.color : CONFIG.color);
    if (!/^#[0-9a-f]{6}$/i.test(color)) {
      console.warn("botones.js: el color \"" + color + "\" no es válido (formato: #c30f16). Se usa el azul de siempre.");
      color = "#0c477e";
    }

    var rgb = [1, 3, 5].map(function (i) { return parseInt(color.substr(i, 2), 16); });
    function tono(f) { return "rgb(" + rgb.map(function (c) { return Math.max(0, Math.min(255, Math.round(f(c)))); }).join(",") + ")"; }
    var oscuro = tono(function (c) { return c * 0.82; });
    var claro = tono(function (c) { return c + 26; });
    var sombra = rgb.map(function (c) { return Math.round(c * 0.38); }).join(",");
    // El azul de siempre usa sus tonos originales exactos.
    if (color.toLowerCase() === "#0c477e") { oscuro = "#093a68"; claro = "#1a5ea3"; sombra = "9,34,58"; }
    var texto = CONFIG.texto || (contrasteConBlanco(rgb) >= 4 ? "#ffffff" : "#1d1d1f");
    // Para botones transparentes (letra de color sobre fondo claro): si el color
    // es muy claro, la letra usa el mismo tono pero más oscuro.
    var letra = rgb;
    while (contrasteConBlanco(letra) < 4.5) letra = letra.map(function (c) { return Math.floor(c * 0.95); });

    return `
  :root {
    --boton-color: ${color};
    --boton-rgb: ${rgb.join(",")};
    --boton-oscuro: ${oscuro};
    --boton-claro: ${claro};
    --boton-sombra: ${sombra};
    --boton-texto: ${texto};
    --boton-letra: rgb(${letra.join(",")});
  }`;
  }

  var tonos = document.createElement("style");
  tonos.textContent = variables();
  document.head.appendChild(tonos);
  // Si la página ya estaba abierta cuando llega la hora, cambia sin recargar.
  if (Date.now() < desde) {
    var reloj = setInterval(function () {
      if (Date.now() < desde) return;
      clearInterval(reloj);
      tonos.textContent = variables();
    }, 1000);
  }

  var estilo = document.createElement("style");
  estilo.textContent = `
  * { box-sizing: border-box; }

  body {
    font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    margin: 0;
    padding: 0;
    background: transparent;
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    -webkit-user-select: none;
    user-select: none;
  }

  .btn-container {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: 14px;
    padding: 8px;
  }

  .btn {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 13px 26px;
    border-radius: 980px;
    border: none;
    background: linear-gradient(180deg, var(--boton-color), var(--boton-oscuro));
    color: var(--boton-texto);
    font-size: 12px;
    font-weight: 590;
    letter-spacing: -0.01em;
    white-space: nowrap;
    cursor: pointer;
    outline: none;
    box-shadow:
      0 1px 2px rgba(var(--boton-sombra), 0.25),
      0 6px 16px rgba(var(--boton-sombra), 0.18);
    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                box-shadow 0.35s cubic-bezier(0.22, 1, 0.36, 1),
                background 0.35s ease;
  }

  .btn::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: linear-gradient(180deg, rgba(255,255,255,0.22), rgba(255,255,255,0) 55%);
    pointer-events: none;
  }

  .btn:hover {
    background: linear-gradient(180deg, var(--boton-claro), var(--boton-color));
  }

  .btn:active {
    transform: scale(0.97);
    box-shadow:
      0 1px 2px rgba(var(--boton-sombra), 0.22),
      0 3px 8px rgba(var(--boton-sombra), 0.18);
  }

  .btn:focus-visible {
    box-shadow:
      0 0 0 3px rgba(255, 255, 255, 0.9),
      0 0 0 6px rgba(var(--boton-rgb), 0.45),
      0 6px 16px rgba(var(--boton-sombra), 0.18);
  }`;
  // Va antes del <style> de cada página, así la página puede ajustar lo suyo.
  document.head.appendChild(estilo);
})();

// Centra el popup respecto al MONITOR y lo hace responsive: si el
// monitor es más chico que el tamaño pedido, se reduce a un porcentaje
// del área disponible en vez de desbordarse o perder el centrado.
//
// "zoom" NO puede escalar el contenido de la página que se abre: Drive,
// Canva y el script de Apps Script viven en otro dominio, y el navegador
// bloquea por seguridad que se les inyecte CSS desde acá. Lo que sí se
// puede controlar de verdad es el tamaño de la VENTANA emergente, así
// que "zoom" ajusta eso sobre el ancho/alto que le pases: 1 (o dejarlo
// vacío) = tamaño tal cual lo escribiste, 0.9 = un 10% más chica, etc.
function abrirPopup(url, ancho = 1500, alto = 900, zoom = 1) {
  const anchoDeseado = Math.round(ancho * zoom);
  const altoDeseado = Math.round(alto * zoom);

  const monitorLeft = window.screenLeft ?? window.screenX ?? 0;
  const monitorTop = window.screenTop ?? window.screenY ?? 0;

  const monitorWidth = window.screen.availWidth || window.screen.width;
  const monitorHeight = window.screen.availHeight || window.screen.height;

  const margen = 0.92; // deja un pequeño respiro respecto al borde de la pantalla
  const anchoFinal = Math.min(anchoDeseado, Math.round(monitorWidth * margen));
  const altoFinal = Math.min(altoDeseado, Math.round(monitorHeight * margen));

  const left = Math.round(monitorLeft + (monitorWidth - anchoFinal) / 2);
  const top = Math.round(monitorTop + (monitorHeight - altoFinal) / 2);

  const opcionesVentana = `width=${anchoFinal},height=${altoFinal},left=${left},top=${top},resizable=yes,scrollbars=yes`;
  window.open(url, "_blank", opcionesVentana);
}
