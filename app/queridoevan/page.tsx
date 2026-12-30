import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import { unstable_cache } from "next/cache";
import ProgramRecommendButton from "@/components/ProgramRecommendButton";
import ProgramViewTracker from "@/components/ProgramViewTracker";
import { getProgramDetails } from "@/lib/cloudinary";
import { ACOMPANAN, COLUMNAS, DIBUJOS, ELENCO, EQUIPO, GRACIAS, LABS, LABS_AREAS, STAFF, TRAMOS, type Credito, type Tarjeta } from "./datos";
import Movimiento from "./Movimiento";
import "./queridoevan.css";

const SLUG = "queridoevan";
const NOMBRE = "Querido Evan";
const R = `/programas/${SLUG}`;
const LIBRO = "https://www.kelediciones.com/44801-dear-evan-hansen-penguin/p";
const ANCHA = "(min-width: 960px)";

export const revalidate = 300;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.programademano.com.ar"),
  title: "Querido Evan | Programa de mano",
  description: "Programa de mano de Querido Evan. Temporada 2027, Teatro Metropolitan.",
  alternates: { canonical: `/${SLUG}` },
  openGraph: {
    title: "Querido Evan | Programa de mano",
    description: "Temporada 2027, Teatro Metropolitan.",
    url: `/${SLUG}`,
    locale: "es_AR",
    type: "website",
    images: [{ url: `${R}/og.jpg`, width: 1200, height: 630, alt: "Querido Evan" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = { themeColor: "#0a4c93" };

// El link de entradas se puede cambiar desde el admin, como en las demás obras.
const linkDeEntradas = unstable_cache(async () => (await getProgramDetails(SLUG)).ticketUrl, [`${SLUG}-entradas`], {
  revalidate: 300,
});

type DibujoProps = {
  n: string;
  /** celular: x, y en px de mesa */
  m?: [number, number];
  /** desktop: % desde la izquierda, % desde arriba, escala */
  d?: [number, number, number];
  /** desplazamiento con el scroll, en % de pantalla */
  mueve?: string;
  rango?: string;
  espera?: number;
  /** mismas coordenadas en desktop (el contenedor cambia el valor de --u) */
  fijo?: boolean;
};

function Dibujo({ n, m, d, mueve, rango, espera, fijo }: DibujoProps) {
  const [w, h] = DIBUJOS[n];
  const vars = {
    "--w": w, "--h": h,
    ...(m && { "--x": m[0] - 6, "--y": m[1] - 6 }),
    ...(d && { "--dx": `${d[0]}%`, "--dy": `${d[1]}%`, "--dk": d[2] }),
  } as CSSProperties;
  const clase = ["dib", fijo && "fijo", !fijo && !m && "solo-ancha", !fijo && !d && "solo-angosta"].filter(Boolean).join(" ");
  return (
    <span className={clase} style={vars} data-mueve={mueve} data-rango={rango}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`v-${n.replace(/\d+$/, "")}`} data-dibujo={`${R}/dibujos/${n}.svg`} data-espera={espera} alt="" width={w} height={h} />
    </span>
  );
}

const QE = () => <b className="qe-nombre">QUERIDO EVAN</b>;

export default async function QueridoEvanPage() {
  const entradas = await linkDeEntradas();
  const mensaje = `Te recomiendo ir a ver "${NOMBRE}"\n${entradas}`;

  return (
    <main className="qe">
      <ProgramViewTracker name={NOMBRE} slug={SLUG} />
      <Movimiento />
      <Portada />
      <Carta />
      <Equipo />
      <Elenco />
      <Marcas />
      <Tecnologia />
      <Libro />
      {entradas ? (
        <section className="cierre" aria-label="Recomendar la obra">
          <div className="fondo fondo-marcas" />
          <ProgramRecommendButton fallbackHref={`https://wa.me/?text=${encodeURIComponent(mensaje)}`} message={mensaje} name={NOMBRE} slug={SLUG} />
        </section>
      ) : null}
    </main>
  );
}

function Portada() {
  return (
    <section className="portada">
      <div className="fondo fondo-portada" />
      <img className="p-galicia" src={`${R}/dibujos/galicia.svg`} alt="Galicia y Visa presentan" width={353} height={79} />
      <Dibujo n="sol" m={[883, 83]} d={[57.6, 6.4, 0.72]} mueve="0,7" rango="sale" espera={300} />
      <h1 className="p-logo" data-mueve="0,8" data-rango="sale">
        <img src={`${R}/dibujos/logo.svg`} alt="Querido Evan" width={863} height={319} />
        <Dibujo n="nota" m={[-71, 8]} fijo espera={700} />
        <Dibujo n="globo" m={[459, -69]} fijo espera={500} />
      </h1>
      <p className="p-autores" data-mueve="0,8" data-rango="sale">
        <span><i>libro</i> <b>Steven Levenson</b></span>
        <span><i>música y letras</i> <b>Benj Pasek &amp; Justin Paul</b></span>
      </p>
      <Dibujo n="cartel" m={[140, 1011]} d={[40.2, 55.6, 0.52]} mueve="0,4" rango="sale" espera={900} />
      <Dibujo n="asterisco" m={[449, 1255]} d={[52, 66.5, 0.56]} mueve="0,-3" rango="sale" espera={1100} />
      <div className="p-evan" data-mueve="0,3" data-rango="sale">
        <img className="p-sombra" src={`${R}/evan-sombra.webp`} alt="" width={540} height={435} />
        <img
          className="p-foto"
          src={`${R}/evan-860.webp`}
          srcSet={`${R}/evan-460.webp 460w, ${R}/evan-860.webp 860w, ${R}/evan-1300.webp 1300w`}
          sizes="(min-width: 960px) min(56svh, 35vw), 44vw"
          alt="Evan, con el brazo enyesado y una remera a rayas"
          width={860}
          height={2127}
          fetchPriority="high"
        />
      </div>
      <div className="p-teatro">
        <i>Temporada 2027</i>
        <img src={`${R}/dibujos/metropolitan.svg`} alt="Teatro Metropolitan" width={471} height={38} />
      </div>
      <Dibujo n="carita" m={[85, 1742]} d={[58, 42.4, 0.74]} mueve="0,-4" rango="sale" espera={1300} />
      <Dibujo n="arbol" m={[749, 1703]} d={[91.8, 21, 0.7]} mueve="0,5" rango="sale" espera={1000} />
    </section>
  );
}

function Carta() {
  return (
    <section className="carta">
      <picture className="c-foto" data-mueve="-4,4">
        <source media={ANCHA} srcSet={`${R}/escena-3000.webp`} />
        <img src={`${R}/escena-m-1200.webp`} alt="Evan solo en el escenario, con gente que pasa a su alrededor" width={1200} height={2134} loading="lazy" />
      </picture>
      <div className="c-sombra" />
      <Dibujo n="globo2" m={[934, 119]} d={[53.5, 7, 1]} />
      <div className="c-carta">
        <h2><i>Hay un cielo azul</i> <b>PARA SIEMPRE</b></h2>
        <div className="c-texto">
          <p>Es muy lindo revisar el recorrido de <QE /> en Argentina desde su estreno en 2023 y saber que hay una comunidad que nos respalda.</p>
          <p><QE /> se anima a plantear temas complejos de una manera simple y directa.</p>
          <p>Pero, por sobre todas las cosas, es una gran historia: inspiradora, disruptiva, reconocida y premiada en todo el mundo, y también en nuestro país.</p>
          <p>Quiero agradecerles a todos los que nos acompañaron desde el comienzo y que son parte del legado de la obra: actores, creativos, productores y, muy especialmente, a esos y esas Evan que nos dieron un empujón gigante para volver.</p>
          <p>Pablo del Campo</p>
        </div>
      </div>
      <Dibujo n="destello" m={[130, 1103]} d={[59, 34, 1]} />
      <Dibujo n="notas2" m={[754, 1549]} d={[86.5, 60, 1]} />
      <div className="c-staff">
        <p>
          Staff TEATRO METROPOLITAN {"// "}
          {STAFF.map(([puesto, nombres], i) => (
            // "Staff" sigue a "Sala Vip Encargada" sin barra, como en el impreso
            <span key={puesto}>{i > 0 && puesto !== "Staff" ? " / " : i > 0 ? " " : ""}{puesto} <b>{nombres}</b></span>
          ))}
          {" // "}El TEATRO METROPOLITAN es un emprendimiento de <b>Pablo Kompel y Carlos Rottemberg</b>.{" "}
          <a href="https://www.teatrometropolitan.ar" target="_blank" rel="noopener">www.teatrometropolitan.ar</a> FB / IG{" "}
          <a href="https://www.instagram.com/teatrometropolitanok/" target="_blank" rel="noopener">@teatrometropolitanok</a> / X @Metropolitanok.
        </p>
        <p>Actividad teatral protegida. Ley 12.576. Secretaría de Cultura de la Provincia de Buenos Aires.</p>
      </div>
    </section>
  );
}

function Creditos({ grupos }: { grupos: Credito[][] }) {
  return (
    <div className="e-columna">
      {grupos.map((grupo) => (
        <dl key={grupo[0][0]}>
          {grupo.map(([rol, ...nombres]) => (
            <div key={rol}>
              <dt>{rol}</dt>
              <dd>{nombres.map((n, i) => <Fragment key={n}>{i > 0 && " "}<span><Nombre texto={n} /></span></Fragment>)}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

function Nombre({ texto }: { texto: string }) {
  if (texto === "@drama.com.ar") return <a href="https://www.instagram.com/drama.com.ar/" target="_blank" rel="noopener">{texto}</a>;
  return <>{texto.split(/(&(?= ))/).map((t, i) => (t === "&" ? <small key={i}>&amp;</small> : t))}</>;
}

function Equipo() {
  return (
    <section className="equipo">
      <div className="fondo fondo-elenco" />
      <header className="e-cabeza">
        <img className="e-logo" src={`${R}/dibujos/logolinea.svg`} alt="Querido Evan" width={453} height={51} loading="lazy" />
        <p className="e-autores"><span><i>libro</i> <b>Steven Levenson</b></span> <span><i>música y letras</i> <b>Benj Pasek &amp; Justin Paul</b></span></p>
        <p className="e-arreglos"><span><i>orquestación y arreglos</i> <b>Alex Lacamoire</b></span> <span><i>arreglos vocales</i> <b>Justin Paul</b></span></p>
        <h2 className="oculto">Elenco</h2>
        <Dibujo n="elenco" m={[460, 298]} fijo />
        <ul className="e-elenco">
          {ELENCO.map(([nombre, personaje]) => <li key={nombre}>{nombre} <i>{`como ${personaje}`}</i></li>)}
        </ul>
        <h2 className="oculto">Equipo</h2>
        <Dibujo n="equipo" m={[449, 701]} fijo />
      </header>
      <Dibujo n="tachado" m={[104, 695]} d={[9, 13, 1.1]} mueve="3,-3" />
      <Dibujo n="remera" m={[878, 811]} d={[84, 9, 1.15]} mueve="4,-4" />
      <div className="e-creditos">
        <Creditos grupos={EQUIPO.slice(0, 1)} />
        <Creditos grupos={EQUIPO.slice(1)} />
      </div>
      <Dibujo n="yeso" m={[124, 1676]} d={[17.5, 51.6, 1.3]} mueve="3,-3" />
      <Dibujo n="globo3" m={[905, 2146]} d={[87, 45.6, 1.1]} mueve="-3,3" />
      <div className="e-gracias">
        <Dibujo n="asterisco3" m={[91, 0]} d={[25.5, -6, 0.95]} />
        <h2><i>Gracias por</i> <b>ENCONTRARNOS</b></h2>
        <ul>{GRACIAS.map((nombre) => <li key={nombre}>{nombre}</li>)}</ul>
      </div>
      <div className="e-labs">
        <h2>ASTERISCO LABS</h2>
        <Creditos grupos={[LABS]} />
        {LABS_AREAS.map(([area, creditos]) => (
          <div className="e-area" key={area}>
            <h3>{area}</h3>
            <Creditos grupos={[creditos]} />
          </div>
        ))}
        <Dibujo n="arbol3" m={[935, 109]} d={[80, 6, 1.1]} />
        <Dibujo n="sol3" m={[93, 632]} d={[13, 8, 1]} />
      </div>
      <p className="e-legal" lang="en">
        <b>( DEAR EVAN HANSEN )</b> Originally Produced on Broadway By Stacey Mindich. <span>Originally presented by Arena Stage - July 9, 2015 to August 23, 2015.</span>{" "}
        <span>New York premiere at Second Stage - March 26, 2016 to May 29, 2016.</span>{" "}
        <span>DEAR EVAN HANSEN is presented through special arrangement with Music Theatre International (MTI).</span>
      </p>
    </section>
  );
}

const GRUPOS: [archivo: string, alt: string, alto: number, alto1000: number, mueve: string][] = [
  ["heidi", "Heidi abraza a Evan", 1158, 1930, "2,-2"],
  ["connor", "Connor le firma el yeso a Evan", 1274, 2123, "3,-3"],
  ["zoe", "Zoe apoyada en el hombro de Evan", 1153, 1922, "2,-2"],
  ["jared", "Alana, Evan y Jared se ríen", 997, 1661, "4,-4"],
  ["murphy", "Evan con Cynthia y Larry", 1058, 1763, "4,-4"],
];

function Elenco() {
  return (
    <section className="elenco" aria-label="El elenco">
      <div className="fondo fondo-foto" />
      <div className="g-luz g-luz-1" /><div className="g-luz g-luz-2" />
      <div className="g-logo" data-mueve="-2,2">
        <picture>
          <source media={ANCHA} srcSet={`${R}/dibujos/logolinea.svg`} width={453} height={51} />
          <img src={`${R}/dibujos/logo.svg`} alt="Querido Evan" width={863} height={319} loading="lazy" />
        </picture>
        <Dibujo n="nota4" m={[-10, 91]} d={[-1.6, 53, 1.1]} />
        <Dibujo n="asterisco4" m={[263, 24]} d={[14.5, -9, 1.1]} />
        <Dibujo n="garabato" m={[505, -17]} d={[38.5, -14, 1.1]} />
        <Dibujo n="remera4" m={[806, 49]} d={[53, 22, 0.9]} />
        <Dibujo n="mariposa" m={[646, 148]} d={[47.5, 74, 1.1]} />
        <Dibujo n="corazon4" m={[-5, 247]} d={[92.5, -4, 1.1]} />
        <Dibujo n="carita4" m={[526, 225]} d={[72, -3, 1]} />
      </div>
      {GRUPOS.map(([n, alt, h, , mueve]) => (
        <div key={n} className={`grupo g-${n}`} data-mueve={mueve}>
          <img src={`${R}/${n}-600.webp`} srcSet={`${R}/${n}-600.webp 600w, ${R}/${n}-1000.webp 1000w`} sizes="(min-width: 960px) 24vw, 53vw" alt={alt} width={600} height={h} loading="lazy" />
        </div>
      ))}
      <div className="g-luz g-luz-3" />
      <Dibujo n="solnaciente" m={[950, 404]} d={[84, 84, 1.5]} mueve="3,-3" />
      <Dibujo n="notas4" m={[390, 967]} d={[4.2, 71, 1.2]} />
      <Dibujo n="globo4" m={[656, 1049]} d={[20.6, 58, 1.3]} />
      <Dibujo n="rayitas" m={[1008, 1204]} d={[76, 88, 1.3]} />
      <Dibujo n="arbol4" m={[43, 1697]} d={[56.5, 80, 1.4]} mueve="4,-4" />
      <Dibujo n="corazonroto" m={[529, 1873]} d={[74, 68, 1.2]} mueve="-2,2" />
      <Dibujo n="ventana" m={[921, 1731]} d={[91.3, 63, 1.1]} mueve="4,-4" />
    </section>
  );
}

function Tecnologia() {
  return (
    <section className="tecno">
      <picture className="t-cai" data-mueve="-3,3">
        <source media={ANCHA} srcSet={`${R}/cai-2000.webp`} />
        <img src={`${R}/cai-m-1200.webp`} alt="Función en el Centro Audiovisual Inmersivo, con proyecciones en paredes y piso" width={1200} height={915} loading="lazy" />
      </picture>
      <picture className="t-saludo" data-mueve="-3,3">
        <source media={ANCHA} srcSet={`${R}/saludo-2000.webp`} />
        <img src={`${R}/saludo-m-1200.webp`} alt="El elenco saluda al público frente a la pantalla de Querido Evan" width={1200} height={880} loading="lazy" />
      </picture>
      <div className="t-banda">
        <h2>PRODUCCIÓN TECNOLÓGICA</h2>
        <div>
          <img className="t-sasami" src={`${R}/sasami.webp`} alt="SASAMI" width={1288} height={317} loading="lazy" />
          <a className="t-red" href="https://www.instagram.com/sasami.ok/" target="_blank" rel="noopener">@sasami.ok</a>
          <a className="t-dato" href="tel:+541147730500">+54 11 4773-0500</a>
        </div>
        <div>
          <img className="t-inmersivo" src={`${R}/cai.webp`} alt="Centro Audiovisual Inmersivo" width={749} height={277} loading="lazy" />
          <a className="t-red" href="https://www.instagram.com/caibuenosaires/" target="_blank" rel="noopener">@caibuenosaires</a>
          <a className="t-dato" href="https://www.google.com/maps/search/?api=1&query=Jorge+Newbery+3039%2C+CABA" target="_blank" rel="noopener">Jorge Newbery 3039, CABA.</a>
        </div>
      </div>
    </section>
  );
}

function Libro() {
  return (
    <section className="libro">
      <div className="fondo fondo-libro" />
      <h2>DEL TEATRO<br />AL LIBRO</h2>
      <div className="l-tapa" data-mueve="3,-3,-2.5,2.5">
        <img src={`${R}/libro-900.webp`} alt="Tapa de Dear Evan Hansen, la novela, de Val Emmich" width={900} height={1330} loading="lazy" />
      </div>
      <Dibujo n="subrayado" m={[283, 1203]} d={[62.6, 71, 0.8]} />
      <p>CONOCÉ SUS ESCENAS INÉDITAS, MÁS DE LOS PROTAGONISTAS Y SU GRAN BÚSQUEDA DE PERTENENCIA</p>
      <div className="l-pedir">
        <a className="boton" href={LIBRO} target="_blank" rel="noopener">Conseguí tu ejemplar</a>
        <Dibujo n="flecha" m={[596, 1560]} d={[35.6, 57.4, 0.95]} espera={300} />
      </div>
      <svg className="l-onda" viewBox="0 0 1080 323" preserveAspectRatio="none" aria-hidden="true"><path d="M0 66C16 112 108 136 250 136 480 134 860 74 1080 0V323H0z" /></svg>
      <a className="l-web" href="https://www.kelediciones.com" target="_blank" rel="noopener">kelbooks.com</a>
      <img className="l-kel" src={`${R}/marcas/kel-libro.webp`} alt="KEL Books in English" width={881} height={527} loading="lazy" />
    </section>
  );
}

function Marcas() {
  return (
    <section className="marcas" aria-label="Marcas que acompañan">
      <div className="fondo fondo-marcas" />
      <Tarjetas grupos={TRAMOS} clase="solo-angosta" />
      <Tarjetas grupos={COLUMNAS} clase="solo-ancha" />
      <div className="tarjeta tira" data-aparece>
        <div className="hoja">
          <Puntos />
          <ul>
            {ACOMPANAN.map(([archivo, nombre, w, h]) => (
              <li key={archivo}><Logo archivo={archivo} nombre={nombre} w={w} h={h} /></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Puntos() {
  return (
    <svg className="puntos" viewBox="0 0 84 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" /><circle cx="42" cy="10" r="9" /><circle cx="74" cy="10" r="9" />
      <path d="M7 7l6 6M13 7l-6 6" />
    </svg>
  );
}

function Logo({ archivo, nombre, w, h }: { archivo: string; nombre: string; w: number; h: number }) {
  return <img src={`${R}/marcas/${archivo}.webp`} alt={nombre} width={w} height={h} loading="lazy" style={{ "--w": w } as CSSProperties} />;
}

function Tarjetas({ grupos, clase }: { grupos: Tarjeta[][][]; clase: string }) {
  return (
    <div className={`tarjetas ${clase}`}>
      {grupos.map((columnas, i) => (
        <div className="tramo" key={i}>
          {columnas.map((tarjetas) => (
            <div className="columna" key={tarjetas[0].id}>
              {tarjetas.map((t) => (
                <article key={t.id} className={`tarjeta k-${t.id}${t.base ? " con-base" : ""}`} data-aparece>
                  <div className="hoja">
                    <Puntos />
                    {t.piezas.map((p, j) => (typeof p === "string" ? <p key={j}>{p}</p> : <Logo key={j} archivo={p[0]} nombre={p[1]} w={p[2]} h={p[3]} />))}
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
