// Textos del programa, tal como están en "261216 Diseño de programa digital.ai".
// Ocho nombres van corregidos respecto del .ai (30/12/2026); la lista y las fuentes están en el registro de edición.

export type Credito = [rol: string, ...nombres: string[]];

// El centro de cada nombre, en px de mesa, está en el CSS (.e-elenco).
export const ELENCO: [nombre: string, personaje: string][] = [
  ["Valentín Zaninelli", "Evan"], ["Laura Conforte", "Heidi"], ["Silvia Luchetti", "Cynthia"],
  ["Lare", "Connor"], ["Guada Devoto", "Zoe"], ["Diego Castro", "Larry"],
  ["Joaquín Reficco", "Jared"], ["Ema Giménez Zapiola", "Alana"],
];

export const EQUIPO: Credito[][] = [
  [
    ["dirección general", "Sebastián Irigo"],
    ["dirección musical", "Tomás Mayer Wolf"],
    ["dirección vocal", "Katie Viqueira"],
    ["traducción y adaptación", "Pablo del Campo,", "Lily Ann Martin", "& Guido Balzaretti"],
    ["diseño y dirección audiovisual", "@drama.com.ar"],
    ["producción audiovisual", "Asterisco Labs"],
    ["producción técnica SASAMI", "Julián Andrés Gallardo"],
    ["diseño de sonido", "Gastón Briski"],
    ["diseño de sonido asociado", "Nahuel Delgado"],
    ["diseño de iluminación", "Santiago Cámara"],
    ["dirección técnica", "Juan Pozzo"],
    ["asistente de escenografía", "Romina Mengarelli"],
    ["asistente de vestuario", "La Polilla"],
    ["asistente de dirección", "Gere Borras"],
    ["asistentes de producción", "Eva Moreno", "& Felicitas Carman"],
  ],
  [
    ["piano conductor", "Tomás Mayer Wolf/", "Gaspar Scabuzzo"],
    ["batería", "Fabián Piacquadio"],
    ["bajo", "Gonzalo Fuertes"],
    ["guitarra", "Ezequiel Giráldez"],
    ["cello", "Juani Ferreras"],
  ],
  [
    ["asistentes de escenario", "Alfonsina Jankowiec", "& Lupe Nuñez"],
    ["vestidor", "Lucas Varela"],
    ["operador de video", "Bianca Leveroni"],
  ],
  [["covers", "Tomás Vila", "& Felicitas Carman"]],
  [
    ["comunicación y diseño", "@drama.com.ar"],
    ["prensa", "Sol Tomaselli"],
    ["community manager", "Francesca Frelli"],
    ["medios", "The Content Land"],
    ["marketing", "Gaby Bonardi"],
  ],
  [
    ["producción asociada", "Pablo Terruzzi", "& Raúl S. Algán"],
    ["producción tecnológica", "SASAMI/", "Sebastián Castro"],
    ["producción general", "Pablo del Campo &", "Estanislao Otero Valdez"],
  ],
];

// "Gracias por ENCONTRARNOS": en el celular van de a tres por renglón, como en el diseño.
export const GRACIAS: string[] = [
  "Sofía Morandi", "Lucía Galán", "Clara Alonso",
  "Nelson Castro", "Nora Cárpena", "Nico Vázquez",
  "Marilina Ross", "Germán Tripel", "Florencia Otero",
  "Sebastián Manzoni", "Flor Ferrero", "Paula Reca",
  "Gerónimo Rauch", "Darío Barassi", "Evitta Luna",
  "Leticia Siciliani", "Gabriela Sabatini", "Cris Morena",
  "Mora Bianchi", "Toti Spangenberg", "Martiniano Rodríguez",
  "Mateo Belmonte", "Lola Abraldes", 'Agustín "Rada" Aristarán',
  "Elis García", "Lucas Spadafora", "Valeria Lynch",
  "Facundo Arana", "Josefina Scaglione", "Fermín Bo (Ferbo)",
  "Valeria Mazza", "Taína Gravier", "Francisco Cerúndolo",
  "Momi Giardina", "Juli Castro", "Melania Lenoir",
  "Silvina Moreno", "Franco Masini", "Griselda Siciliani",
  "Cande Molfese", "Patricia Sosa", "Mario Massaccesi",
  "Eliseo Barrionuevo", "Sandra Mihanovich", "Matías Mayer",
  "Martín Ruiz", "Manuela del Campo", "Mariano Chiesa",
  "Fer Dente", 'César "Banana" Pueyrredón', "Diego Topa",
  "Gimena Accardi", "Sofía Pachano", "Vanesa Butera",
  "Santi Talledo", "Máximo Meyer", "Julia Zenko",
  "Rochi Hernández", "Guido Balzaretti", "Alan Madanes",
  "Franco Valerga", "Mariel Percossi", "Mariano Condoluci",
];

export const LABS: Credito[] = [
  ["CFO", "Agustina Carnevalini"],
  ["coordinadora", "Karina Demchuk"],
  ["supervisor creativo", "Nico Ferrando"],
];
export const LABS_AREAS: [area: string, creditos: Credito[]][] = [
  ["Visuales", [
    ["supervisión general de visuales", "Pablo Azor"],
    ["coordinador", "Leon Terruzzi"],
    ["supervisor AI", "Nico Ferrando"],
    ["animación", "Mia Catalina", "& Robert Catalina"],
  ]],
  ["Video", [
    ["creador video", "Nico Ferrando", "& Guido Spairani"],
    ["editores", "Pablo Azor", "& Amalia Terruzzi"],
    ["colaborador", "Mariano Crescionini"],
  ]],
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
  ["Asistentes de Sala", "Patricia Aragonés, Macarena Chiodi, Leandro Ocanto, Daniel Rodríguez, Ayelén Salomón, Romina Sottosanti"],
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
  carita: [81, 97], carita4: [55, 63], cartel: [199, 96], corazon4: [36, 32], corazonroto: [60, 47],
  destello: [52, 63], elenco: [173, 66], equipo: [194, 77], flecha: [131, 76], garabato: [61, 54], globo: [109, 90],
  globo2: [109, 90], globo3: [84, 70], globo4: [64, 53], mariposa: [45, 46], nota: [110, 95], nota4: [34, 48],
  notas2: [85, 74], notas4: [45, 42], rayitas: [32, 37], remera: [139, 150], remera4: [70, 75], sol: [139, 164],
  sol3: [106, 124], solnaciente: [97, 58], subrayado: [468, 104], tachado: [93, 74], ventana: [111, 122], yeso: [149, 89],
};
