"use client";

import { useEffect } from "react";

type Rango = "sale" | "entra" | "pasa";

/**
 * Todo el movimiento de la página:
 * - los dibujos (SVG que se trazan solos) se cargan recién cuando asoman, así se dibujan a la vista;
 * - [data-mueve] se desplaza con el scroll: "y0,y1" en % del alto de la pantalla, con data-rango;
 * - [data-aparece] recibe la clase "esta" al entrar en pantalla.
 * Usa la línea de tiempo del navegador (ViewTimeline) y, si no la tiene, calcula el avance en cada cuadro.
 */
export default function Movimiento() {
  useEffect(() => {
    const raiz = document.querySelector<HTMLElement>(".qe");
    if (!raiz) return;
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const limpiar: (() => void)[] = [];

    const verDibujo = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          const img = e.target as HTMLImageElement;
          verDibujo.unobserve(img);
          const espera = Number(img.dataset.espera || 0);
          window.setTimeout(() => { img.src = img.dataset.dibujo!; }, quieto ? 0 : espera);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    raiz.querySelectorAll<HTMLImageElement>("img[data-dibujo]").forEach((img) => verDibujo.observe(img));

    const verCosa = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("esta");
          verCosa.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    raiz.querySelectorAll("[data-aparece]").forEach((el) => verCosa.observe(el));
    raiz.classList.add("qe-lista");
    limpiar.push(() => verDibujo.disconnect(), () => verCosa.disconnect());

    if (!quieto) limpiar.push(moverConScroll(raiz));
    return () => limpiar.forEach((f) => f());
  }, []);

  return null;
}

function moverConScroll(raiz: HTMLElement) {
  const Linea = (window as unknown as { ViewTimeline?: new (o: object) => AnimationTimeline }).ViewTimeline;
  const piezas = [...raiz.querySelectorAll<HTMLElement>("[data-mueve], [data-luz]")].map((el) => {
    const seccion = el.closest<HTMLElement>("section")!;
    const rango = (el.dataset.rango || "pasa") as Rango;
    let cuadros: Keyframe[];
    if (el.dataset.luz !== undefined) cuadros = [{ opacity: 1 }, { opacity: 0 }];
    else {
      const [a, b, r0, r1] = el.dataset.mueve!.split(",").map(Number);
      cuadros = [{ translate: `0 ${a}lvh` }, { translate: `0 ${b}lvh` }];
      if (r1 !== undefined) { cuadros[0].rotate = `${r0}deg`; cuadros[1].rotate = `${r1}deg`; }
    }
    return { el, seccion, rango, cuadros };
  });

  if (Linea) {
    const R: Record<Rango, [string, string]> = {
      sale: ["exit-crossing 0%", "exit-crossing 100%"],
      entra: ["cover 12%", "cover 42%"],
      pasa: ["cover 0%", "cover 100%"],
    };
    const anims = piezas.map(({ el, seccion, rango, cuadros }) =>
      el.animate(cuadros, {
        fill: "both", easing: "linear", timeline: new Linea({ subject: seccion, axis: "block" }),
        rangeStart: R[rango][0], rangeEnd: R[rango][1],
      } as KeyframeAnimationOptions),
    );
    return () => anims.forEach((a) => a.cancel());
  }

  const anims = piezas.map((p) => {
    const a = p.el.animate(p.cuadros, { fill: "both", easing: "linear", duration: 1000 });
    a.pause();
    return a;
  });
  let id = 0;
  let ultimo = -1;
  const paso = () => {
    id = requestAnimationFrame(paso);
    if (window.scrollY === ultimo) return;
    ultimo = window.scrollY;
    const vh = window.innerHeight;
    piezas.forEach(({ seccion, rango }, i) => {
      const c = seccion.getBoundingClientRect();
      if (c.bottom < -vh || c.top > vh * 2) return;
      const cubre = (vh - c.top) / (vh + c.height);
      const q = rango === "sale" ? -c.top / c.height : rango === "entra" ? (cubre - 0.12) / 0.3 : cubre;
      anims[i].currentTime = Math.min(1, Math.max(0, q)) * 1000;
    });
  };
  paso();
  return () => { cancelAnimationFrame(id); anims.forEach((a) => a.cancel()); };
}
