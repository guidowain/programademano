// Textos del programa, tal como están en "261216 Diseño de programa digital.ai".

export type Credito = [rol: string, ...nombres: string[]];

export const EQUIPO: Credito[][] = [
  [
    ["dirección general", "Sebastián Irigo"],
    ["dirección musical", "Tomás Mayer Wolf"],
    ["dirección vocal", "Katie Viqueira"],
    ["traducción y adaptación", "Pablo del Campo,", "Lily Ann Martin", "& Guido Balzaretti"],
    ["diseño y dirección audiovisual", "@drama.com.ar"],
    ["producción audiovisual", "Asterisco Labs"],
    ["edición de video", "Pablo Azor"],
    ["producción técnica SASAMI", "Julián Andrés Gallardo"],
    ["diseño de sonido", "Gastón Briski"],
    ["diseño de sonido asociado", "Nahuel Delgado"],
    ["diseño de iluminación", "Santiago Cámara"],
    ["dirección técnica", "Juan Pozzo"],
    ["asistente de escenografía", "Romina Mengarelli"],
    ["asistente de vestuario", "La Polilla"],
    ["asistente de dirección", "Marianela Dollera Albarracín"],
    ["asistentes de producción", "Eva Moreno", "& Felicitas Carman"],
  ],
  [
    ["piano conductor", "Tomás Mayer Wolf/", "Gaspar Scabuzzo"],
    ["batería", "Fabián Piacquadio"],
    ["bajo", "Gonzalo Fuertes"],
    ["guitarra", "Ezequiel Giráldez"],
    ["cello", "Juani Ferraras"],
  ],
  [["covers", "Tomás Vila", "& Felicitas Carman"]],
  [
    ["comunicación y diseño", "@drama.com.ar"],
    ["prensa", "Sol Tomaselli"],
    ["community manager", "Francesca Frelli"],
    ["media planning", "The Content Land"],
    ["marketing", "Gaby Bonardi"],
  ],
  [
    ["producción asociada", "Pablo Terruzzi", "& Raúl S. Algán"],
    ["producción tecnológica", "SASAMI/", "Sebastián Castro"],
    ["producción general", "Pablo del Campo &", "Estanislao Otero Valdez"],
  ],
];

export const FIRMAS: [archivo: string, nombre: string, ancho: number, alto: number][] = [
  ["valentin", "Valentín Zaninelli", 609, 342],
  ["laura", "Laura Conforte", 564, 432],
  ["silvia", "Silvia Luchetti", 764, 304],
  ["lare", "Lare", 425, 266],
  ["guada", "Guada Devoto", 766, 250],
  ["diego", "Diego Castro", 482, 380],
  ["joaquin", "Joaquín Reficco", 500, 280],
  ["ema", "Ema Gimenez Zapiola", 712, 293],
];

// Staff del teatro: [puesto, nombres]. "//" separa como en el impreso.
export const STAFF: [string, string][] = [
  ["Director", "Jon Goransky"],
  ["Coordinadora de Teatro", "Carla Carrieri"],
  ["Asesor de Sonido", "Pablo Abal"],
  ["Iluminadores", "Leo Muñoz, Sebastián Serran"],
  ["Maquinistas", "Nicolás Argañaraz, Hugo Barreto, Juan Gambetta, Carlos Ríos"],
  ["Sonidistas", "Pablo Abal, Ariel Mascali"],
  ["Boletería", "Agostina Buchino, Micaela Caetano, Mariano Di Napoli"],
  ["Jefa de Sala", "Luciana Calarota"],
  ["Asistentes de Sala", "Patricia Aragonés, Macarena Chiodi, Leandro Ocanto, Daniel Rodríguez, Ayelen Salomon, Romina Sottosanti"],
  ["Sala Vip Encargada", "Marta Alim"],
  ["Staff", "Luciano Fato, Leila Giuffrida"],
  ["Mantenimiento", "Andrés Patiño, Gerardo Sosa, David Vargas"],
  ["Limpieza", "Ilda Benítez, Irma Maciel, Rocío Santillán"],
];

// Tarjetas de marcas: textos (con los cortes de línea del diseño) y logos en el orden de la mesa 7. Logo: [archivo, nombre, ancho, alto] en px de mesa.
export type Pieza = string | [archivo: string, nombre: string, ancho: number, alto: number];
export type Tarjeta = { id: string; base?: boolean; piezas: Pieza[] };

const T: Record<string, Tarjeta> = {
  colonial: { id: "colonial", base: true, piezas: ["Según EVAN, CONNOR y él\npasaron por", ["colonial", "Colonial", 381, 152], "y eligieron dulce de leche\ngranizado y banana split."] },
  reusch: { id: "reusch", base: true, piezas: ["LARRY llegó a ser un muy buen\narquero y siempre fue fiel a una\nmarca de guantes:", ["reusch", "Reusch", 330, 77]] },
  kel: { id: "kel", base: true, piezas: ["ALANA, gracias a su fluido\ndominio del inglés, pasó por", ["kel", "KEL Books in English", 299, 176], "y compró libros de botánica,\nurbanismo, finanzas y hasta de\nliderazgo, con el objetivo de\nrecuperar la reserva."] },
  bodega: { id: "bodega", base: true, piezas: ["CYNTHIA y LARRY quieren\nhomenajear a HEIDI\nbrindando con un", ["saurus", "Saurus Select", 234, 68], "de la bodega", ["schroeder", "Familia Schroeder, wines from Patagonia", 397, 118]] },
  salon: {
    id: "salon",
    piezas: [
      "Después de hacerse el color en", ["mbsalon", "MB Salón by Miguel Ángel González", 318, 116],
      "CYNTHIA pasó por", ["grimoldi", "Grimoldi", 337, 52],
      "y eligió para ella unas sandalias", ["hushpuppies", "Hush Puppies", 358, 52],
      "unos borcegos", ["caterpillar", "Caterpillar", 331, 54], "para CONNOR",
      "y para ZOE unas", ["vans", "Vans", 192, 73],
    ],
  },
  vans: { id: "vans", piezas: ["EVAN también se compró unas", ["vans", "Vans", 177, 67], "emulando a ZOE.", "JARED, en cambio, eligió unas", ["newbalance", "New Balance", 355, 46]] },
  danzas: { id: "danzas", piezas: ["ZOE ensaya con su banda de jazz\nen los salones de", ["danzas", "Estudio Danzas Paula Schapiro", 250, 250]] },
  tele: {
    id: "tele",
    piezas: [
      "HEIDI desde el hospital vio\natónita en las Pantallas de", ["tn", "TN", 179, 84], "a EVAN dando un discurso.",
      "A la noche volvió a ver las\nimágenes en Telenoche, por", ["eltrece", "eltrece", 403, 142],
      "Y a la mañana siguiente\nen el Streaming de", ["aura", "Aura, un stream de TN", 254, 162],
    ],
  },
  baile: { id: "baile", piezas: ["CYNTHIA se anotó en\nRitmos Urbanos los lunes;\nen hip hop, los martes;\nen ballroom, los jueves;\ny en pole dance, los viernes, en", ["dancingqueen", "Dancing Queen, escuela de baile", 351, 95]] },
};

// En el celular van en dos columnas, de a tramos que arrancan a la misma altura (mesa 7); en desktop, en cuatro (impreso).
export const TRAMOS: Tarjeta[][][] = [
  [[T.colonial, T.kel], [T.reusch, T.bodega]],
  [[T.salon], [T.vans, T.danzas]],
  [[T.tele], [T.baile]],
];
export const COLUMNAS: Tarjeta[][][] = [[[T.colonial, T.salon], [T.reusch, T.vans, T.danzas], [T.kel, T.tele], [T.bodega, T.baile]]];

export const ACOMPANAN: [string, string, number, number][] = [
  ["swissmedical", "Swiss Medical", 170, 42],
  ["mitre", "Radio Mitre AM 790", 98, 59],
  ["cocacola", "Coca-Cola", 125, 39],
  ["andes", "Andes Origen", 50, 78],
  ["nina", "Nina", 132, 22],
  ["multiled", "Multiled", 201, 29],
  ["maipu", "Diagnóstico Maipú", 114, 67],
  ["manduca", "Manduca", 118, 28],
];

// Medidas de cada dibujo (con los 6 px de aire que lleva el SVG de cada lado).
export const DIBUJOS: Record<string, [number, number]> = {
  arbol: [113, 173], arbol3: [77, 123], arbol4: [60, 92], asterisco: [88, 105], asterisco3: [67, 79], asterisco4: [41, 42],
  carita: [81, 97], carita4: [55, 63], cartel: [199, 96], comoevan: [337, 105], corazon4: [36, 32], corazonroto: [60, 47],
  destello: [52, 63], elenco: [173, 66], equipo: [194, 77], flecha: [131, 76], garabato: [61, 54], globo: [109, 90],
  globo2: [109, 90], globo3: [84, 70], globo4: [64, 53], mariposa: [45, 46], nota: [110, 95], nota4: [34, 48],
  notas2: [85, 74], notas4: [45, 42], rayitas: [32, 37], remera: [139, 150], remera4: [70, 75], sol: [139, 164],
  sol3: [106, 124], solnaciente: [97, 58], subrayado: [468, 104], tachado: [93, 74], ventana: [111, 122], yeso: [149, 89],
};
