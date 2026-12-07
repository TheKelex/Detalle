/*
 * Animaciones GSAP para el detalle "Tres mesecitos juntitos".
 * Requiere gsap + ScrollTrigger (y ScrollToPlugin para el scroll suave).
 * Se activa desde script.js con:  AnimacionesCuatroMeses.iniciar(detalle, { reducir: bool })
 * y se limpia con:               AnimacionesCuatroMeses.destruir()
 */
(function () {
  "use strict";

  var SIMBOLOS = ["♡", "♥", "✿", "✦", "♡"];
  var COLORES = ["#c2185b", "#e63a5c", "#ff6b8a", "#ff8fa3", "#e87995"];
  var ESPECIALES =
    ".lista-extrano, .recuerdos-pequenos, .mapa-ruta, .reproductor-cancion, " +
    ".frase-destacada, .declaraciones, .firma-cuatro, .tarjeta-compartir";

  var ctx = null;
  var limpiezas = [];

  function disponible() {
    return !!(window.gsap && window.ScrollTrigger);
  }

  function crear(etiqueta, clase) {
    var nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    return nodo;
  }

  function escuchar(objetivo, tipo, funcion, opciones) {
    objetivo.addEventListener(tipo, funcion, opciones);
    limpiezas.push(function () { objetivo.removeEventListener(tipo, funcion, opciones); });
  }

  function aleatorio(min, max) { return window.gsap.utils.random(min, max); }
  function elegir(lista) { return lista[Math.floor(Math.random() * lista.length)]; }

  /* ───────────── Scroll suave hacia una sección ───────────── */
  function irA(destino, reducir) {
    if (!destino) return;
    if (reducir || !window.ScrollToPlugin) {
      destino.scrollIntoView({ behavior: "auto", block: "start" });
      return;
    }
    window.gsap.to(window, {
      duration: 1.3,
      scrollTo: { y: destino, offsetY: 18, autoKill: true },
      ease: "power3.inOut",
      overwrite: true
    });
  }

  /* ───────────── Barra de progreso con corazón viajero ───────────── */
  function crearBarraProgreso(detalle, reducir) {
    var gsap = window.gsap;
    var barra = crear("div", "barra-cuatro");
    var relleno = crear("span", "barra-cuatro-relleno");
    var corazon = crear("span", "barra-cuatro-corazon heart");
    barra.setAttribute("aria-hidden", "true");
    barra.appendChild(relleno);
    barra.appendChild(corazon);
    detalle.appendChild(barra);

    gsap.set(relleno, { scaleX: 0, transformOrigin: "0% 50%" });
    gsap.set(corazon, { xPercent: -50, yPercent: -50 });

    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: detalle,
        start: "top top",
        end: "bottom bottom",
        scrub: reducir ? true : 0.35,
        invalidateOnRefresh: true
      }
    });
    tl.to(relleno, { scaleX: 1 }, 0);
    tl.to(corazon, { x: function () { return barra.clientWidth; } }, 0);

    if (!reducir) {
      gsap.to(corazon, { scale: 1.3, duration: 0.45, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }
  }

  /* ───────────── Navegación lateral por secciones ───────────── */
  function crearNavegacion(detalle, reducir) {
    var gsap = window.gsap;
    var secciones = Array.prototype.slice.call(
      detalle.querySelectorAll(".portada-cuatro, .escena-carta, .compartir-cuatro")
    );
    if (secciones.length < 2) return;

    var nav = crear("nav", "nav-cuatro");
    nav.setAttribute("aria-label", "Secciones de la cartita");

    secciones.forEach(function (seccion, indice) {
      var titulo = seccion.querySelector("h2");
      var etiqueta = indice === 0 ? "Inicio" :
        seccion.classList.contains("compartir-cuatro") ? "Tarjetita" :
        (titulo ? titulo.textContent.trim() : "Sección " + (indice + 1));
      var punto = crear("button", "nav-cuatro-punto");
      punto.type = "button";
      punto.setAttribute("aria-label", "Ir a: " + etiqueta);
      punto.setAttribute("data-etiqueta", etiqueta);
      punto.addEventListener("click", function () { irA(seccion, reducir); });
      nav.appendChild(punto);

      window.ScrollTrigger.create({
        trigger: seccion,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: function (self) {
          punto.classList.toggle("activo", self.isActive);
          if (self.isActive) punto.setAttribute("aria-current", "true");
          else punto.removeAttribute("aria-current");
        }
      });
    });

    detalle.appendChild(nav);
    if (!reducir) {
      gsap.from(nav.children, {
        autoAlpha: 0, x: 18, duration: 0.6, stagger: 0.07, delay: 2.2, ease: "power2.out",
        clearProps: "transform,opacity,visibility"
      });
    }

    var bajar = detalle.querySelector(".bajar-carta");
    if (bajar) {
      escuchar(bajar, "click", function (evento) {
        evento.preventDefault();
        irA(detalle.querySelector("#carta-cuatro-meses"), reducir);
      });
    }
  }

  /* ───────────── Partículas: explosión de corazones ───────────── */
  function lanzarParticula(capa, x, y, angulo, distancia) {
    var gsap = window.gsap;
    var p = crear("span", "particula-cuatro");
    p.textContent = elegir(SIMBOLOS);
    p.style.color = elegir(COLORES);
    p.style.setProperty("--t", aleatorio(0.8, 1.5).toFixed(2) + "rem");
    capa.appendChild(p);
    gsap.set(p, { x: x, y: y, scale: 0, autoAlpha: 1, rotation: 0 });
    gsap.timeline({ onComplete: function () { p.remove(); } })
      .to(p, {
        x: x + Math.cos(angulo) * distancia,
        y: y + Math.sin(angulo) * distancia,
        scale: aleatorio(0.8, 1.5),
        rotation: aleatorio(-70, 70),
        duration: aleatorio(0.7, 1.1),
        ease: "power3.out"
      }, 0)
      .to(p, { yPercent: 160, autoAlpha: 0, duration: 0.6, ease: "power1.in" }, 0.45);
  }

  function explosion(capa, x, y, cantidad, fuerza) {
    for (var i = 0; i < cantidad; i++) {
      var angulo = (i / cantidad) * Math.PI * 2 + aleatorio(-0.4, 0.4);
      lanzarParticula(capa, x, y, angulo, aleatorio(40, 110) * fuerza);
    }
    while (capa.childElementCount > 70) capa.firstElementChild.remove();
  }

  function centroDe(elemento) {
    var r = elemento.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  /* ───────────── Estela del cursor + clics ───────────── */
  function activarEstelaYClics(detalle, capa, puntero) {
    var gsap = window.gsap;

    if (puntero) {
      var pool = [];
      for (var i = 0; i < 14; i++) {
        var p = crear("span", "particula-cuatro estela");
        capa.appendChild(p);
        gsap.set(p, { autoAlpha: 0 });
        pool.push(p);
      }
      var indice = 0;
      var ultimoX = -999;
      var ultimoY = -999;

      escuchar(window, "pointermove", function (evento) {
        if (evento.pointerType !== "mouse") return;
        var dx = evento.clientX - ultimoX;
        var dy = evento.clientY - ultimoY;
        if (dx * dx + dy * dy < 900) return;
        ultimoX = evento.clientX;
        ultimoY = evento.clientY;

        var el = pool[indice];
        indice = (indice + 1) % pool.length;
        el.textContent = elegir(SIMBOLOS);
        el.style.color = elegir(COLORES);
        el.style.setProperty("--t", aleatorio(0.7, 1.3).toFixed(2) + "rem");
        gsap.killTweensOf(el);
        gsap.fromTo(el,
          { x: evento.clientX, y: evento.clientY, autoAlpha: 0.9, scale: 0.4, rotation: aleatorio(-25, 25) },
          {
            x: evento.clientX + aleatorio(-18, 18),
            y: evento.clientY - aleatorio(30, 60),
            autoAlpha: 0,
            scale: aleatorio(0.9, 1.3),
            rotation: aleatorio(-40, 40),
            duration: aleatorio(0.9, 1.4),
            ease: "power1.out"
          }
        );
      }, { passive: true });
    }

    escuchar(detalle, "click", function (evento) {
      var fuerte = evento.target.closest && evento.target.closest(".sello-cuatro, .frase-destacada");
      var x = evento.clientX;
      var y = evento.clientY;
      if (evento.detail === 0 && evento.target.getBoundingClientRect) {
        var c = centroDe(evento.target);
        x = c.x;
        y = c.y;
      }
      explosion(capa, x, y, fuerte ? 16 : 8, fuerte ? 1.3 : 0.8);
    });
  }

  /* ───────────── Fondo vivo: corazones flotando + parallax ───────────── */
  function crearFondoVivo(detalle, puntero) {
    var gsap = window.gsap;
    var capa = crear("div", "capa-flotante");
    capa.setAttribute("aria-hidden", "true");
    var cantidad = window.innerWidth < 700 ? 11 : 20;

    for (var i = 0; i < cantidad; i++) {
      var item = crear("span", "flotante-item");
      item.textContent = SIMBOLOS[i % SIMBOLOS.length];
      item.style.setProperty("--x", aleatorio(2, 96).toFixed(1) + "%");
      item.style.setProperty("--t", aleatorio(0.8, 2.1).toFixed(2) + "rem");
      item.style.setProperty("--c", COLORES[i % COLORES.length]);
      item.style.setProperty("--o", aleatorio(0.22, 0.55).toFixed(2));
      capa.appendChild(item);

      var subida = gsap.fromTo(item,
        { y: function () { return window.innerHeight + 70; } },
        { y: -90, duration: aleatorio(15, 30), ease: "none", repeat: -1, repeatRefresh: true }
      );
      subida.progress(Math.random());
      gsap.to(item, {
        x: aleatorio(-45, 45), rotation: aleatorio(-28, 28),
        duration: aleatorio(3, 6), ease: "sine.inOut", yoyo: true, repeat: -1
      });
    }
    detalle.insertBefore(capa, detalle.firstChild);

    if (puntero) {
      var qx = gsap.quickTo(capa, "x", { duration: 1.4, ease: "power3.out" });
      var qy = gsap.quickTo(capa, "y", { duration: 1.4, ease: "power3.out" });
      escuchar(window, "pointermove", function (evento) {
        if (evento.pointerType !== "mouse") return;
        qx((evento.clientX / window.innerWidth - 0.5) * -34);
        qy((evento.clientY / window.innerHeight - 0.5) * -34);
      }, { passive: true });
    }

    var brillos = detalle.querySelector(".brillos-carta");
    if (brillos) {
      gsap.to(brillos, {
        yPercent: -14, ease: "none",
        scrollTrigger: { trigger: detalle, start: "top top", end: "bottom bottom", scrub: true }
      });
    }
  }

  /* ───────────── Títulos y semitítulos: letras que se levantan con el mouse ─────────────
   * Cada letra sube según qué tan cerca está el cursor (efecto "onda"), se pone de
   * color más vivo si está muy cerca y al salir vuelve con un rebote elástico.
   * En pantallas táctiles, un toque sobre el título hace la misma ondita. */
  function dividirLetras(elemento) {
    var letras = [];
    var texto = elemento.textContent.replace(/\s+/g, " ").trim();
    Array.prototype.slice.call(elemento.childNodes).forEach(function (nodo) {
      if (nodo.nodeType !== 3 || !nodo.nodeValue.trim()) return;
      var fragmento = document.createDocumentFragment();
      nodo.nodeValue.split(/(\s+)/).forEach(function (trozo) {
        if (!trozo) return;
        if (/^\s+$/.test(trozo)) {
          fragmento.appendChild(document.createTextNode(" "));
          return;
        }
        var palabra = crear("span", "titulo-palabra");
        palabra.setAttribute("aria-hidden", "true");
        Array.from(trozo).forEach(function (caracter) {
          var letra = crear("span", "titulo-letra");
          letra.textContent = caracter;
          palabra.appendChild(letra);
          letras.push(letra);
        });
        fragmento.appendChild(palabra);
      });
      elemento.replaceChild(fragmento, nodo);
    });
    if (letras.length) {
      // Los lectores de pantalla leen el texto completo, no letra por letra.
      var lectura = crear("span", "sr-only");
      lectura.textContent = texto;
      elemento.insertBefore(lectura, elemento.firstChild);
    }
    return letras;
  }

  function activarTitulosVivos(detalle, puntero) {
    var gsap = window.gsap;
    var titulos = detalle.querySelectorAll(
      "#saludo-cuatro-meses, .escena-carta h2, .etiqueta-cuatro, .compartir-cuatro h3, .etiqueta-compartir"
    );

    titulos.forEach(function (titulo) {
      var letras = dividirLetras(titulo);
      if (!letras.length) return;
      var radio = 120;
      var alto = 18;
      var temporizador = null;

      function medir() {
        var tam = parseFloat(window.getComputedStyle(titulo).fontSize) || 16;
        radio = Math.min(170, Math.max(64, tam * 2.6));
        alto = Math.min(26, Math.max(8, tam * 0.5));
      }

      function levantar(x, y) {
        letras.forEach(function (letra) {
          var r = letra.getBoundingClientRect();
          var yActual = gsap.getProperty(letra, "y") || 0;
          var dx = x - (r.left + r.width / 2);
          var dy = y - (r.top + r.height / 2 + yActual);
          var cercania = Math.max(0, 1 - Math.hypot(dx, dy) / radio);
          var giro = Math.max(-14, Math.min(14, -(dx / Math.max(r.width, 1)) * cercania * 6));
          gsap.to(letra, { y: -cercania * alto, rotation: giro, duration: 0.45, ease: "power3", overwrite: "auto" });
          letra.classList.toggle("caliente", cercania > 0.55);
        });
      }

      function soltar() {
        gsap.to(letras, { y: 0, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: "auto" });
        letras.forEach(function (letra) { letra.classList.remove("caliente"); });
      }

      escuchar(titulo, "pointerenter", function (e) {
        if (e.pointerType !== "touch") medir();
      });
      escuchar(titulo, "pointermove", function (e) {
        if (e.pointerType === "touch") return;
        levantar(e.clientX, e.clientY);
      });
      escuchar(titulo, "pointerleave", function (e) {
        if (e.pointerType !== "touch") soltar();
      });
      escuchar(titulo, "pointerdown", function (e) {
        if (e.pointerType !== "touch") return;
        medir();
        levantar(e.clientX, e.clientY);
        if (temporizador) temporizador.kill();
        temporizador = gsap.delayedCall(0.6, soltar);
      });
    });
  }

  /* ───────────── Portada ───────────── */
  function animarPortada(detalle) {
    var gsap = window.gsap;
    var portada = detalle.querySelector(".portada-cuatro");
    if (!portada) return;
    var sello = portada.querySelector(".sello-cuatro");
    var etiqueta = portada.querySelector(".etiqueta-cuatro");
    var titulo = portada.querySelector("h1");
    var letras = portada.querySelectorAll(".titulo-letra");
    var textos = portada.querySelectorAll(":scope > p:not(.etiqueta-cuatro)");
    var boton = portada.querySelector(".bajar-carta");
    var flecha = boton && boton.querySelector("span");

    var latido = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 0.9 });
    if (sello) {
      latido
        .to(sello, { scale: 1.2, duration: 0.18, ease: "power2.out" })
        .to(sello, { scale: 1, duration: 0.18 })
        .to(sello, { scale: 1.12, duration: 0.16 })
        .to(sello, { scale: 1, duration: 0.3 });
    }

    if (titulo) gsap.set(titulo, { pointerEvents: "none" });

    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (sello) tl.from(sello, { scale: 0, rotation: -30, autoAlpha: 0, duration: 1.1, ease: "elastic.out(1, 0.45)" });
    if (etiqueta) tl.from(etiqueta, { autoAlpha: 0, y: 14, letterSpacing: "0.4em", duration: 0.8 }, "-=0.7");
    tl.from(letras.length ? letras : titulo, {
      autoAlpha: 0, y: 70, scale: 0.4,
      rotation: function () { return aleatorio(-18, 18); },
      duration: 0.9, ease: "back.out(2.2)",
      stagger: { each: 0.04, from: "start" }
    }, "-=0.5");
    tl.from(textos, { autoAlpha: 0, y: 20, duration: 0.8 }, "-=0.4");
    if (boton) tl.from(boton, { autoAlpha: 0, y: 24, scale: 0.9, duration: 0.7, ease: "back.out(2)" }, "-=0.4");
    tl.add(function () {
      if (titulo) gsap.set(titulo, { clearProps: "pointerEvents" });
      latido.play();
    });

    if (flecha) {
      gsap.to(flecha, { y: 5, duration: 0.7, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 3 });
    }
  }

  /* ───────────── Utilidades de revelado ───────────── */
  function alEntrar(disparador, inicio, funcion) {
    window.ScrollTrigger.create({ trigger: disparador, start: inicio, once: true, onEnter: funcion });
  }

  function dividirPalabras(elemento) {
    var texto = elemento.textContent.trim();
    elemento.textContent = "";
    var palabras = [];
    texto.split(/\s+/).forEach(function (palabra, i, todas) {
      var span = crear("span", "palabra-cuatro");
      span.textContent = palabra;
      elemento.appendChild(span);
      palabras.push(span);
      if (i < todas.length - 1) elemento.appendChild(document.createTextNode(" "));
    });
    return palabras;
  }

  function dividirFrases(elemento) {
    var texto = elemento.textContent.trim();
    var frases = texto.match(/[^.!?]+[.!?]+/g);
    if (!frases || frases.length < 2) return [];
    var resto = texto.slice(frases.join("").length).trim();
    elemento.textContent = "";
    var spans = frases.map(function (frase, i) {
      var span = crear("span", "frase-corta");
      span.textContent = frase.trim();
      elemento.appendChild(span);
      if (i < frases.length - 1 || resto) elemento.appendChild(document.createTextNode(" "));
      return span;
    });
    if (resto) elemento.appendChild(document.createTextNode(resto));
    return spans;
  }

  /* ───────────── Revelado general al hacer scroll ───────────── */
  function revelarEscenas(detalle) {
    var gsap = window.gsap;
    var genericos = [];
    var titulos = [];

    detalle.querySelectorAll(".escena-carta, .compartir-cuatro").forEach(function (escena) {
      Array.prototype.forEach.call(escena.children, function (hijo) {
        if (hijo.matches(ESPECIALES)) return;
        genericos.push(hijo);
        if (hijo.tagName === "H2") titulos.push(hijo);
      });
    });

    gsap.set(genericos, { autoAlpha: 0, y: 34 });
    gsap.set(titulos, { "--linea": 0 });

    window.ScrollTrigger.batch(genericos, {
      start: "top 88%",
      once: true,
      onEnter: function (lote) {
        gsap.to(lote, {
          autoAlpha: 1, y: 0, duration: 0.95, ease: "power3.out", stagger: 0.12, overwrite: true,
          clearProps: "transform,opacity,visibility"
        });
        lote.forEach(function (nodo) {
          if (nodo.tagName === "H2") {
            gsap.to(nodo, { "--linea": 1, duration: 1.1, delay: 0.35, ease: "power2.out" });
          }
        });
      }
    });

    var pie = detalle.querySelector(".pie-cuatro");
    if (pie) {
      gsap.set(pie, { autoAlpha: 0, y: 30 });
      alEntrar(pie, "top 98%", function () {
        gsap.to(pie, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity,visibility" });
      });
    }
  }

  /* ───────────── Escenas con tratamiento propio ───────────── */
  function animarLista(detalle) {
    var gsap = window.gsap;
    var lista = detalle.querySelector(".lista-extrano");
    if (!lista) return;
    var items = lista.querySelectorAll("li");
    gsap.set(items, { autoAlpha: 0, x: -34 });
    alEntrar(lista, "top 88%", function () {
      gsap.to(items, {
        autoAlpha: 1, x: 0, duration: 0.75, stagger: 0.17, ease: "back.out(1.6)",
        clearProps: "transform,opacity,visibility"
      });
    });
    items.forEach(function (li) {
      escuchar(li, "pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        gsap.to(li, { x: 8, duration: 0.3, ease: "power2.out", overwrite: "auto" });
      });
      escuchar(li, "pointerleave", function () {
        gsap.to(li, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.6)", overwrite: "auto" });
      });
    });
  }

  function animarRecuerdos(detalle) {
    var gsap = window.gsap;
    var contenedor = detalle.querySelector(".recuerdos-pequenos");
    if (!contenedor) return;
    var chips = contenedor.querySelectorAll("span");
    gsap.set(chips, { scale: 0, autoAlpha: 0, rotation: function () { return aleatorio(-12, 12); } });
    alEntrar(contenedor, "top 90%", function () {
      gsap.to(chips, {
        scale: 1, autoAlpha: 1, rotation: 0, duration: 0.8, stagger: 0.14, ease: "back.out(2.4)",
        onComplete: function () {
          chips.forEach(function (chip) {
            gsap.to(chip, {
              y: aleatorio(-5, -3), duration: aleatorio(1.6, 2.6), ease: "sine.inOut",
              yoyo: true, repeat: -1, delay: aleatorio(0, 1)
            });
          });
        }
      });
    });
    chips.forEach(function (chip) {
      escuchar(chip, "pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        gsap.to(chip, { scale: 1.12, rotation: aleatorio(-4, 4), duration: 0.35, ease: "back.out(3)", overwrite: "auto" });
      });
      escuchar(chip, "pointerleave", function () {
        gsap.to(chip, { scale: 1, rotation: 0, duration: 0.5, ease: "elastic.out(1, 0.6)", overwrite: "auto" });
      });
    });
  }

  function leerNumeros(fuertes) {
    var km = fuertes[0] ? /(\d+)\s*km/i.exec(fuertes[0].textContent) : null;
    var tiempo = fuertes[1] ? /(\d+)\s*h\s*(\d+)\s*min/i.exec(fuertes[1].textContent) : null;
    return {
      km: km ? parseInt(km[1], 10) : 0,
      minutos: tiempo ? parseInt(tiempo[1], 10) * 60 + parseInt(tiempo[2], 10) : 0,
      textoKm: fuertes[0] ? fuertes[0].textContent : "",
      textoTiempo: fuertes[1] ? fuertes[1].textContent : ""
    };
  }

  function animarRuta(detalle) {
    var gsap = window.gsap;
    var mapa = detalle.querySelector(".mapa-ruta");
    if (!mapa) return;
    var datos = mapa.querySelector(".datos-ruta");
    var fuertes = mapa.querySelectorAll(".datos-ruta p strong");
    var numeros = leerNumeros(fuertes);
    var icono = mapa.querySelector(".dato-ruta-icono");

    var ruta = crear("div", "ruta-animada");
    ruta.setAttribute("aria-hidden", "true");
    ruta.innerHTML =
      '<svg viewBox="0 0 400 70" preserveAspectRatio="xMidYMid meet" focusable="false">' +
      '<path class="ruta-camino-fondo" d="M20 56 C 110 -8, 290 -8, 380 56"/>' +
      '<path class="ruta-camino" d="M20 56 C 110 -8, 290 -8, 380 56"/>' +
      '<circle class="ruta-punto" cx="20" cy="56" r="5"/>' +
      '<circle class="ruta-punto ruta-punto-fin" cx="380" cy="56" r="5"/>' +
      '</svg>' +
      '<span class="ruta-corazon heart"></span>' +
      '<span class="ruta-etiqueta ruta-etiqueta-ini">Neiva</span>' +
      '<span class="ruta-etiqueta ruta-etiqueta-fin">Duitama</span>';
    if (datos) datos.insertAdjacentElement("afterend", ruta);

    var camino = ruta.querySelector(".ruta-camino");
    var punto = ruta.querySelector(".ruta-punto-fin");
    var corazon = ruta.querySelector(".ruta-corazon");
    var largo = camino.getTotalLength();
    var progreso = { v: 0 };

    gsap.set(camino, { strokeDasharray: largo, strokeDashoffset: largo });
    gsap.set(corazon, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    gsap.set(punto, { transformOrigin: "50% 50%", scale: 0 });
    gsap.set(mapa, { autoAlpha: 0, y: 44, scale: 0.97 });

    function colocarCorazon() {
      var pt = camino.getPointAtLength(progreso.v * largo);
      corazon.style.left = (pt.x / 400 * 100) + "%";
      corazon.style.top = (pt.y / 70 * 100) + "%";
    }
    colocarCorazon();

    alEntrar(mapa, "top 85%", function () {
      var tl = gsap.timeline();
      tl.to(mapa, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out", clearProps: "transform,opacity,visibility" })
        .to(corazon, { autoAlpha: 1, duration: 0.3 }, 0.5)
        .to(camino, { strokeDashoffset: 0, duration: 2.4, ease: "power1.inOut" }, 0.5)
        .to(progreso, { v: 1, duration: 2.4, ease: "power1.inOut", onUpdate: colocarCorazon }, 0.5)
        .to(punto, { scale: 1, duration: 0.6, ease: "back.out(3)" }, 2.7)
        .add(function () {
          gsap.to(progreso, {
            v: 0, duration: 6, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 0.8, onUpdate: colocarCorazon
          });
          gsap.to(punto, { scale: 1.5, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
        });

      if (numeros.km && fuertes[0]) {
        var contador = { v: 0 };
        gsap.to(contador, {
          v: 1, duration: 2.4, delay: 0.5, ease: "power2.out",
          onUpdate: function () {
            fuertes[0].textContent = "≈ " + Math.round(numeros.km * contador.v) + " km";
            if (numeros.minutos && fuertes[1]) {
              var m = Math.round(numeros.minutos * contador.v);
              fuertes[1].textContent = "≈ " + Math.floor(m / 60) + " h " + (m % 60 < 10 ? "0" : "") + (m % 60) + " min";
            }
          },
          onComplete: function () {
            fuertes[0].textContent = numeros.textoKm;
            if (fuertes[1]) fuertes[1].textContent = numeros.textoTiempo;
          }
        });
      }
    });

    if (icono) {
      gsap.to(icono, { x: 4, y: -4, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1 });
    }
  }

  function animarCancion(detalle) {
    var gsap = window.gsap;
    var escena = detalle.querySelector(".escena-cancion");
    var reproductor = detalle.querySelector(".reproductor-cancion");
    if (!escena || !reproductor) return;

    gsap.set(reproductor, { autoAlpha: 0, scale: 0.9, y: 30 });
    alEntrar(reproductor, "top 90%", function () {
      gsap.to(reproductor, {
        autoAlpha: 1, scale: 1, y: 0, duration: 1, ease: "back.out(1.5)",
        clearProps: "transform,opacity,visibility"
      });
    });

    var simbolos = ["♪", "♫", "♩", "♬"];
    var notas = [];
    for (var i = 0; i < 7; i++) {
      var nota = crear("span", "nota-flotante");
      nota.textContent = simbolos[i % simbolos.length];
      nota.setAttribute("aria-hidden", "true");
      nota.style.setProperty("--x", aleatorio(4, 94).toFixed(1) + "%");
      nota.style.setProperty("--t", aleatorio(1, 1.8).toFixed(2) + "rem");
      escena.appendChild(nota);
      gsap.set(nota, { autoAlpha: 0 });
      var duracion = aleatorio(3.5, 5.5);
      var tlNota = gsap.timeline({ paused: true, repeat: -1, repeatDelay: aleatorio(0.2, 1.8), delay: i * 0.6 });
      tlNota
        .fromTo(nota,
          { y: 0, x: 0, rotation: aleatorio(-15, 15) },
          { y: -aleatorio(140, 240), x: aleatorio(-40, 40), rotation: aleatorio(-30, 30), duration: duracion, ease: "sine.out" }, 0)
        .to(nota, { keyframes: { autoAlpha: [0, 0.6, 0.6, 0] }, duration: duracion, ease: "none" }, 0);
      notas.push(tlNota);
    }
    window.ScrollTrigger.create({
      trigger: escena,
      start: "top 80%",
      end: "bottom 20%",
      onToggle: function (self) {
        notas.forEach(function (t) { if (self.isActive) t.play(); else t.pause(); });
      }
    });
  }

  function animarDeclaraciones(detalle) {
    var gsap = window.gsap;
    var parrafo = detalle.querySelector(".declaraciones");
    if (!parrafo) return;
    var frases = dividirFrases(parrafo);
    if (!frases.length) {
      gsap.set(parrafo, { autoAlpha: 0, y: 30 });
      alEntrar(parrafo, "top 88%", function () {
        gsap.to(parrafo, { autoAlpha: 1, y: 0, duration: 0.9, clearProps: "transform,opacity,visibility" });
      });
      return;
    }
    gsap.set(frases, { autoAlpha: 0, y: 16, scale: 0.9 });
    alEntrar(parrafo, "top 85%", function () {
      gsap.to(frases, {
        autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.55, ease: "back.out(2)",
        clearProps: "transform,opacity,visibility"
      });
    });
  }

  function animarFraseDestacada(detalle, capa) {
    var gsap = window.gsap;
    var frase = detalle.querySelector(".frase-destacada");
    if (!frase) return;
    var palabras = dividirPalabras(frase);
    gsap.set(palabras, { autoAlpha: 0, y: 26, rotationX: -70, transformOrigin: "50% 100%" });
    alEntrar(frase, "top 85%", function () {
      gsap.to(palabras, {
        autoAlpha: 1, y: 0, rotationX: 0, duration: 0.9, stagger: 0.16, ease: "back.out(1.8)",
        onComplete: function () {
          var c = centroDe(frase);
          explosion(capa, c.x, c.y, 12, 1.1);
        }
      });
    });
    palabras.forEach(function (palabra) {
      escuchar(palabra, "pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        gsap.fromTo(palabra, { y: 0 }, { y: -7, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out", overwrite: "auto" });
      });
    });
  }

  function animarFirma(detalle) {
    var gsap = window.gsap;
    var firma = detalle.querySelector(".firma-cuatro");
    if (!firma) return;
    var corazon = firma.querySelector(".heart");
    var texto = firma.querySelector("p");
    gsap.set(corazon, { scale: 0, rotation: -40 });
    gsap.set(texto, { autoAlpha: 0, x: 24 });
    alEntrar(firma, "top 92%", function () {
      gsap.timeline()
        .to(corazon, { scale: 1, rotation: 0, duration: 1, ease: "elastic.out(1, 0.45)" })
        .to(texto, { autoAlpha: 1, x: 0, duration: 0.8, ease: "power3.out" }, 0.25)
        .add(function () {
          gsap.timeline({ repeat: -1, repeatDelay: 1 })
            .to(corazon, { scale: 1.25, duration: 0.18 })
            .to(corazon, { scale: 1, duration: 0.18 })
            .to(corazon, { scale: 1.15, duration: 0.16 })
            .to(corazon, { scale: 1, duration: 0.3 });
        });
    });
  }

  function animarTarjeta(detalle, puntero) {
    var gsap = window.gsap;
    var tarjeta = detalle.querySelector(".tarjeta-compartir");
    if (!tarjeta) return;
    var hijos = Array.prototype.slice.call(tarjeta.children);
    var brillo = crear("div", "brillo-tarjeta");
    brillo.setAttribute("aria-hidden", "true");
    tarjeta.appendChild(brillo);

    gsap.set(tarjeta, { autoAlpha: 0, y: 70, rotation: -4, scale: 0.92, transformPerspective: 800 });
    gsap.set(hijos, { autoAlpha: 0, y: 14 });
    gsap.set(brillo, { autoAlpha: 0 });
    alEntrar(tarjeta, "top 92%", function () {
      gsap.timeline()
        .to(tarjeta, { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "back.out(1.5)" })
        .to(hijos, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: "power2.out" }, 0.45);
    });

    if (!puntero) return;
    escuchar(tarjeta, "pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = tarjeta.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      tarjeta.style.setProperty("--luz-x", (x * 100).toFixed(1) + "%");
      tarjeta.style.setProperty("--luz-y", (y * 100).toFixed(1) + "%");
      gsap.to(brillo, { autoAlpha: 1, duration: 0.3, overwrite: "auto" });
    });
    escuchar(tarjeta, "pointerleave", function () {
      gsap.to(brillo, { autoAlpha: 0, duration: 0.5, overwrite: "auto" });
    });
  }

  /* ───────────── Botones magnéticos ───────────── */
  function activarMagnetismo(detalle) {
    var gsap = window.gsap;
    detalle.querySelectorAll(".bajar-carta, .boton-compartir, .boton-descargar, .volver-cuatro, .enlace-mapa").forEach(function (boton) {
      boton.classList.add("magnetico");
      var qx = gsap.quickTo(boton, "x", { duration: 0.7, ease: "elastic.out(1, 0.5)" });
      var qy = gsap.quickTo(boton, "y", { duration: 0.7, ease: "elastic.out(1, 0.5)" });
      escuchar(boton, "pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = boton.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.3);
        qy((e.clientY - (r.top + r.height / 2)) * 0.4);
      });
      escuchar(boton, "pointerleave", function () { qx(0); qy(0); });
    });
  }

  /* ───────────── API pública ───────────── */
  function iniciar(detalle, opciones) {
    destruir();
    if (!detalle || !disponible()) return false;
    var reducir = !!(opciones && opciones.reducir);
    var gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    if (window.ScrollToPlugin) gsap.registerPlugin(window.ScrollToPlugin);
    window.ScrollTrigger.config({ ignoreMobileResize: true });

    var puntero = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    document.documentElement.classList.add("scroll-gsap-cuatro");

    try {
      ctx = gsap.context(function () {
        crearBarraProgreso(detalle, reducir);
        crearNavegacion(detalle, reducir);
        if (reducir) return;

        var capaParticulas = crear("div", "capa-particulas");
        capaParticulas.setAttribute("aria-hidden", "true");
        detalle.appendChild(capaParticulas);

        crearFondoVivo(detalle, puntero);
        activarTitulosVivos(detalle, puntero);
        animarPortada(detalle);
        revelarEscenas(detalle);
        animarLista(detalle);
        animarRecuerdos(detalle);
        animarRuta(detalle);
        animarCancion(detalle);
        animarDeclaraciones(detalle);
        animarFraseDestacada(detalle, capaParticulas);
        animarFirma(detalle);
        animarTarjeta(detalle, puntero);
        if (puntero) activarMagnetismo(detalle);
        activarEstelaYClics(detalle, capaParticulas, puntero);

        gsap.delayedCall(0.8, function () { window.ScrollTrigger.refresh(); });
      }, detalle);
      return true;
    } catch (error) {
      console.error("No se pudieron iniciar las animaciones:", error);
      destruir();
      return false;
    }
  }

  function destruir() {
    limpiezas.forEach(function (fn) { fn(); });
    limpiezas = [];
    if (window.gsap) {
      window.gsap.killTweensOf(".particula-cuatro");
      window.gsap.killTweensOf(window);
    }
    if (ctx) {
      ctx.revert();
      ctx = null;
    }
    document.documentElement.classList.remove("scroll-gsap-cuatro");
  }

  window.AnimacionesCuatroMeses = { iniciar: iniciar, destruir: destruir, disponible: disponible };
})();
