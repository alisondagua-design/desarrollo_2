const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle,
  WidthType, ShadingType, VerticalAlign, PageNumber, PageBreak,
  LevelFormat, ExternalHyperlink
} = require('docx');
const fs = require('fs');

// ── Colores ──────────────────────────────────────────────────────────
const MORADO      = '6A1B9A';
const MORADO_CLARO= 'E1BEE7';
const GRIS_CLARO  = 'F5F5F5';
const GRIS_BORDE  = 'CCCCCC';
const NEGRO       = '212121';
const BLANCO      = 'FFFFFF';

// ── Helpers ──────────────────────────────────────────────────────────
const borde = (color = GRIS_BORDE) => ({
  top:    { style: BorderStyle.SINGLE, size: 1, color },
  bottom: { style: BorderStyle.SINGLE, size: 1, color },
  left:   { style: BorderStyle.SINGLE, size: 1, color },
  right:  { style: BorderStyle.SINGLE, size: 1, color },
});

const sinBorde = () => ({
  top:    { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left:   { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right:  { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
});

const espaciado = (before = 0, after = 160) => ({ spacing: { before, after } });

const titulo = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  ...espaciado(320, 200),
  children: [new TextRun({ text, bold: true, font: 'Arial', size: 28, color: MORADO })],
});

const subtitulo = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  ...espaciado(240, 120),
  children: [new TextRun({ text, bold: true, font: 'Arial', size: 24, color: MORADO })],
});

const cuerpo = (text, opts = {}) => new Paragraph({
  alignment: AlignmentType.JUSTIFIED,
  ...espaciado(0, 120),
  children: [new TextRun({ text, font: 'Arial', size: 22, color: NEGRO, ...opts })],
});

const espacio = (n = 1) => Array.from({ length: n }, () =>
  new Paragraph({ children: [new TextRun('')], spacing: { before: 0, after: 80 } })
);

const lineaCaptura = () => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [9360],
  rows: [
    new TableRow({
      children: [new TableCell({
        borders: borde('BDBDBD'),
        width: { size: 9360, type: WidthType.DXA },
        shading: { fill: 'FAFAFA', type: ShadingType.CLEAR },
        margins: { top: 200, bottom: 200, left: 200, right: 200 },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 0 },
            children: [new TextRun({
              text: '[ Insertar captura de pantalla aqui ]',
              font: 'Arial', size: 20, color: '9E9E9E', italics: true,
            })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 0, after: 0 },
            children: [new TextRun({ text: '', font: 'Arial', size: 20 })],
          }),
          ...Array.from({ length: 8 }, () =>
            new Paragraph({ spacing: { before: 0, after: 0 }, children: [new TextRun({ text: '', size: 22 })] })
          ),
        ],
      })],
    }),
  ],
});

const cabeceraTabla = (cols, anchos) => new TableRow({
  tableHeader: true,
  children: cols.map((text, i) => new TableCell({
    borders: borde(MORADO),
    width: { size: anchos[i], type: WidthType.DXA },
    shading: { fill: MORADO, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [new TextRun({ text, font: 'Arial', size: 20, bold: true, color: BLANCO })],
    })],
  })),
});

const filaTabla = (celdas, anchos, shade = BLANCO) => new TableRow({
  children: celdas.map((text, i) => new TableCell({
    borders: borde(),
    width: { size: anchos[i], type: WidthType.DXA },
    shading: { fill: shade, type: ShadingType.CLEAR },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      spacing: { before: 0, after: 0 },
      children: [new TextRun({ text, font: 'Arial', size: 20, color: NEGRO })],
    })],
  })),
});

const bloquecodigo = (lineas) => new Table({
  width: { size: 9360, type: WidthType.DXA },
  columnWidths: [9360],
  rows: [new TableRow({
    children: [new TableCell({
      borders: borde('9E9E9E'),
      width: { size: 9360, type: WidthType.DXA },
      shading: { fill: '263238', type: ShadingType.CLEAR },
      margins: { top: 120, bottom: 120, left: 200, right: 200 },
      children: lineas.map(l => new Paragraph({
        spacing: { before: 0, after: 0 },
        children: [new TextRun({ text: l, font: 'Courier New', size: 18, color: 'A5D6A7' })],
      })),
    })],
  })],
});

// ── Portada ──────────────────────────────────────────────────────────
const portada = [
  ...espacio(4),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 200 },
    children: [new TextRun({ text: 'Universidad del Valle', font: 'Arial', size: 36, bold: true, color: MORADO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 100 },
    children: [new TextRun({ text: 'Escuela de Ingenieria de Sistemas y Computacion', font: 'Arial', size: 26, color: NEGRO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 400 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: MORADO, space: 6 } },
    children: [new TextRun({ text: 'Desarrollo de Software II  -  750009C', font: 'Arial', size: 24, italics: true, color: '6D6D6D' })],
  }),
  ...espacio(2),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 160 },
    children: [new TextRun({ text: 'INFORME DE TALLER', font: 'Arial', size: 48, bold: true, color: MORADO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 600 },
    children: [new TextRun({ text: 'Juego de la Loteria  -  Git, Docker y DevOps', font: 'Arial', size: 28, italics: true, color: '757575' })],
  }),
  ...espacio(3),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Integrantes del grupo:', font: 'Arial', size: 22, bold: true, color: NEGRO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: '[ Nombre 1 ]', font: 'Arial', size: 22, color: '616161' })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: '[ Nombre 2 ]', font: 'Arial', size: 22, color: '616161' })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: '[ Nombre 3 ]', font: 'Arial', size: 22, color: '616161' })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 200 },
    children: [new TextRun({ text: '[ Nombre 4 ]', font: 'Arial', size: 22, color: '616161' })],
  }),
  ...espacio(2),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: 'Docente: John Robert Causimanse C.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: 'Grupo: 4', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 60 },
    children: [new TextRun({ text: 'Cali, Mayo de 2026', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Objetivo ─────────────────────────────────────────────────────────
const objetivo = [
  titulo('Objetivo'),
  cuerpo(
    'El presente taller tiene como objetivo fortalecer los conocimientos adquiridos sobre trabajo en ' +
    'equipo y herramientas de desarrollo profesional, mediante el uso de tecnologias como Git, Docker ' +
    'y los conceptos propios de la metodologia DevOps. Se toma como base el codigo fuente de un juego ' +
    'de loteria desarrollado en PHP, sobre el cual se aplican mejoras de interfaz, modificaciones logicas, ' +
    'control de versiones, pruebas unitarias, integracion continua y despliegue en servidor local Apache.'
  ),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 1 ───────────────────────────────────────────────────────────
const punto1 = [
  titulo('1. Mejora de la Interfaz'),
  cuerpo(
    'Se rediseno completamente la interfaz del juego de la loteria con una estetica Y2K femenina, ' +
    'conservando la funcionalidad original y mejorando significativamente la experiencia de usuario.'
  ),
  ...espacio(),
  subtitulo('Cambios realizados'),
  cuerpo('Archivo style.css:', { bold: true }),
  ...espacio(),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Fondo animado con gradiente rosa, lila y morado en ciclo continuo.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Tipografias Google Fonts: Pacifico (titulos) y Fredoka One (cuerpo).', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Contenedor con efecto glassmorphism (fondo translucido y desenfoque).', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Flores doradas giratorias en las esquinas usando CSS ::before y ::after.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Imagenes con borde rosa y efecto de brillo (glow) en hover.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Estados visuales diferenciados: Ganaste (verde pulsante), Perdiste (rosado), Game Over (gris tembloroso).', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'Botones con gradiente y efecto shimmer al pasar el cursor.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  ...espacio(),
  subtitulo('Captura - Interfaz mejorada'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 2 ───────────────────────────────────────────────────────────
const punto2 = [
  titulo('2. Modificacion de Puntaje Inicial en controller.php'),
  cuerpo(
    'Se modifico el archivo controller.php para que el puntaje inicial del jugador sea de 2000 puntos ' +
    'en lugar de 1000. El cambio se aplico en dos lineas: la inicializacion de sesion y el reinicio ' +
    'del puntaje tras guardar.'
  ),
  ...espacio(),
  subtitulo('Codigo modificado'),
  bloquecodigo([
    '// Linea 11 - Inicializacion de sesion',
    '$this->puntaje = isset($_SESSION[\'puntaje\']) ? $_SESSION[\'puntaje\'] : 2000;',
    '',
    '// Linea 39 - Reinicio tras guardar',
    '$_SESSION[\'puntaje\'] = 2000;',
  ]),
  ...espacio(),
  subtitulo('Captura - Codigo en controller.php'),
  lineaCaptura(),
  ...espacio(),
  subtitulo('Captura - Juego mostrando puntaje inicial 2000'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 3 ───────────────────────────────────────────────────────────
const punto3 = [
  titulo('3. Control de Versiones con GitHub (Push)'),
  cuerpo(
    'Se cargaron todos los archivos del proyecto a un repositorio remoto en GitHub mediante los ' +
    'comandos de Git. Esto permite el trabajo colaborativo, el historial de cambios y la trazabilidad ' +
    'de las modificaciones realizadas por cada integrante del equipo.'
  ),
  ...espacio(),
  subtitulo('Comandos ejecutados'),
  bloquecodigo([
    'git init',
    'git add .',
    'git commit -m "feat: interfaz mejorada, puntaje 2000, tests y lint"',
    'git remote add origin https://github.com/[usuario]/[repositorio].git',
    'git push -u origin main',
  ]),
  ...espacio(),
  cuerpo('Enlace al repositorio: ', { bold: true }),
  new Paragraph({
    spacing: { before: 0, after: 120 },
    children: [new TextRun({ text: '[ Pegar URL del repositorio aqui ]', font: 'Arial', size: 22, color: '1565C0', underline: {} })],
  }),
  ...espacio(),
  subtitulo('Captura - Repositorio en GitHub'),
  lineaCaptura(),
  ...espacio(),
  subtitulo('Captura - Historial de commits'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 4 ───────────────────────────────────────────────────────────
const punto4 = [
  titulo('4. PHP Lint - Integracion Continua (CI)'),
  subtitulo('Que es PHP Lint?'),
  cuerpo(
    'PHP Lint es una herramienta integrada en el interprete de PHP que permite analizar la sintaxis ' +
    'de los archivos .php sin necesidad de ejecutarlos. Actua como una fase de Integracion Continua (CI) ' +
    'al detectar errores de sintaxis antes del despliegue, lo que evita llevar codigo roto a produccion.'
  ),
  ...espacio(),
  cuerpo('Comando utilizado:', { bold: true }),
  bloquecodigo(['php -l nombre_archivo.php']),
  ...espacio(),
  cuerpo(
    'Se creo el archivo lint.bat que ejecuta la revision sobre todos los archivos PHP del proyecto ' +
    'con un solo comando, mostrando el resultado de cada verificacion.'
  ),
  ...espacio(),
  subtitulo('Resultado de la ejecucion'),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [5400, 3960],
    rows: [
      cabeceraTabla(['Archivo', 'Resultado'], [5400, 3960]),
      filaTabla(['index.php', 'No syntax errors detected'], [5400, 3960], GRIS_CLARO),
      filaTabla(['controller.php', 'No syntax errors detected'], [5400, 3960]),
      filaTabla(['model.php', 'No syntax errors detected'], [5400, 3960], GRIS_CLARO),
      filaTabla(['view.php', 'No syntax errors detected'], [5400, 3960]),
      filaTabla(['tests/test_jugar.php', 'No syntax errors detected'], [5400, 3960], GRIS_CLARO),
    ],
  }),
  ...espacio(),
  subtitulo('Captura - Ejecucion de lint.bat'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 5 ───────────────────────────────────────────────────────────
const punto5 = [
  titulo('5. Pruebas Unitarias sobre el Metodo jugar()'),
  cuerpo(
    'Se creo el archivo tests/test_jugar.php con 10 pruebas unitarias sobre el metodo jugar() del ' +
    'controlador. Las pruebas se ejecutan sin necesidad de base de datos, usando una clase Model simulada (mock). ' +
    'Todas las pruebas pasaron exitosamente.'
  ),
  ...espacio(),
  subtitulo('Pruebas implementadas'),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [600, 6360, 2400],
    rows: [
      cabeceraTabla(['#', 'Descripcion de la prueba', 'Resultado'], [600, 6360, 2400]),
      filaTabla(['1', 'El puntaje cambia correctamente desde 2000', 'PASS'], [600, 6360, 2400], GRIS_CLARO),
      filaTabla(['2', 'La clave puntaje existe en sesion tras jugar', 'PASS'], [600, 6360, 2400]),
      filaTabla(['3', 'La clave resultado existe en sesion tras jugar', 'PASS'], [600, 6360, 2400], GRIS_CLARO),
      filaTabla(['4', "El resultado es 'Ganaste', 'Perdiste' o 'Game Over'", 'PASS'], [600, 6360, 2400]),
      filaTabla(['5', 'La clave numeros es un array en sesion', 'PASS'], [600, 6360, 2400], GRIS_CLARO),
      filaTabla(['6', 'Los tres numeros estan entre 1 y 3', 'PASS'], [600, 6360, 2400]),
      filaTabla(['7', 'El puntaje nunca es negativo', 'PASS'], [600, 6360, 2400], GRIS_CLARO),
      filaTabla(['8', "Puntaje 0 produce 'Game Over'", 'PASS'], [600, 6360, 2400]),
      filaTabla(['9', 'Al ganar, el puntaje sube de 1000 a 1200 (+200)', 'PASS'], [600, 6360, 2400], GRIS_CLARO),
      filaTabla(['10', 'Al perder, el puntaje baja de 1000 a 990 (-10)', 'PASS'], [600, 6360, 2400]),
    ],
  }),
  ...espacio(),
  subtitulo('Captura - Ejecucion de las pruebas'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 6 ───────────────────────────────────────────────────────────
const punto6 = [
  titulo('6. Empaquetado del Proyecto - Version 1.1'),
  cuerpo(
    'Se creo el archivo empaquetar.bat que genera automaticamente un paquete ZIP con todos los ' +
    'archivos del proyecto (codigo fuente, imagenes y pruebas). El paquete se guarda en el escritorio ' +
    'con el nombre loteria-v1.1.zip.'
  ),
  ...espacio(),
  subtitulo('Contenido del paquete'),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'index.php  -  Punto de entrada de la aplicacion.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'controller.php  -  Logica del juego con puntaje inicial 2000.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'model.php  -  Conexion a base de datos y persistencia.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'view.php  -  Vista con interfaz Y2K mejorada.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'style.css  -  Estilos con diseno Y2K femenino.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'juego.sql  -  Script de base de datos.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'imagenes/  -  Carpeta con las tres imagenes del juego.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 80 },
    children: [new TextRun({ text: 'tests/  -  Carpeta con pruebas unitarias.', font: 'Arial', size: 22, color: NEGRO })],
  }),
  ...espacio(),
  subtitulo('Captura - Archivo loteria-v1.1.zip generado'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Punto 7 ───────────────────────────────────────────────────────────
const punto7 = [
  titulo('7. Despliegue en Servidor Apache'),
  cuerpo(
    'El despliegue de la aplicacion se realizo en el servidor Apache local proporcionado por XAMPP. ' +
    'Los archivos del proyecto se ubican en la carpeta htdocs de XAMPP, lo que los hace accesibles ' +
    'a traves del navegador web sin configuracion adicional.'
  ),
  ...espacio(),
  subtitulo('Configuracion del despliegue'),
  new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [3600, 5760],
    rows: [
      cabeceraTabla(['Parametro', 'Valor'], [3600, 5760]),
      filaTabla(['Servidor', 'Apache (XAMPP)'], [3600, 5760], GRIS_CLARO),
      filaTabla(['Ruta local', 'C:\\xampp\\htdocs\\subir\\'], [3600, 5760]),
      filaTabla(['URL de acceso', 'http://localhost/subir/'], [3600, 5760], GRIS_CLARO),
      filaTabla(['Lenguaje', 'PHP'], [3600, 5760]),
      filaTabla(['Base de datos', 'MySQL (juego)'], [3600, 5760], GRIS_CLARO),
    ],
  }),
  ...espacio(),
  subtitulo('Captura - Juego funcionando en el navegador'),
  lineaCaptura(),
  ...espacio(),
  subtitulo('Captura - Panel de control XAMPP con Apache activo'),
  lineaCaptura(),
  ...espacio(),
  new Paragraph({ children: [new PageBreak()] }),
];

// ── Conclusiones ──────────────────────────────────────────────────────
const conclusiones = [
  titulo('Conclusiones'),
  new Paragraph({
    numbering: { reference: 'numeros', level: 0 },
    spacing: { before: 0, after: 120 },
    children: [new TextRun({
      text: 'El uso de Git como sistema de control de versiones facilito el trabajo en equipo al permitir ' +
            'registrar cada cambio de forma trazable y revertible.',
      font: 'Arial', size: 22, color: NEGRO,
    })],
  }),
  new Paragraph({
    numbering: { reference: 'numeros', level: 0 },
    spacing: { before: 0, after: 120 },
    children: [new TextRun({
      text: 'PHP Lint demostro ser una herramienta sencilla pero eficaz como primer paso de Integracion ' +
            'Continua, detectando errores de sintaxis sin necesidad de ejecutar el codigo.',
      font: 'Arial', size: 22, color: NEGRO,
    })],
  }),
  new Paragraph({
    numbering: { reference: 'numeros', level: 0 },
    spacing: { before: 0, after: 120 },
    children: [new TextRun({
      text: 'Las pruebas unitarias sobre el metodo jugar() confirmaron el correcto funcionamiento de ' +
            'la logica del juego: calculo de puntaje, validacion de rangos y condicion de Game Over.',
      font: 'Arial', size: 22, color: NEGRO,
    })],
  }),
  new Paragraph({
    numbering: { reference: 'numeros', level: 0 },
    spacing: { before: 0, after: 120 },
    children: [new TextRun({
      text: 'El despliegue en Apache mediante XAMPP permitio verificar el funcionamiento real de la ' +
            'aplicacion en un entorno equivalente a produccion de manera local.',
      font: 'Arial', size: 22, color: NEGRO,
    })],
  }),
  new Paragraph({
    numbering: { reference: 'numeros', level: 0 },
    spacing: { before: 0, after: 120 },
    children: [new TextRun({
      text: 'La mejora de la interfaz evidencio la importancia del diseno centrado en el usuario ' +
            'y como el CSS permite transformar completamente la apariencia de una aplicacion sin ' +
            'modificar su logica.',
      font: 'Arial', size: 22, color: NEGRO,
    })],
  }),
];

// ── Documento ─────────────────────────────────────────────────────────
const doc = new Document({
  numbering: {
    config: [
      {
        reference: 'bullets',
        levels: [{
          level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
      {
        reference: 'numeros',
        levels: [{
          level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 720, hanging: 360 } } },
        }],
      },
    ],
  },
  styles: {
    default: { document: { run: { font: 'Arial', size: 22 } } },
    paragraphStyles: [
      {
        id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 28, bold: true, font: 'Arial', color: MORADO },
        paragraph: { spacing: { before: 320, after: 200 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: MORADO_CLARO, space: 4 } } },
      },
      {
        id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true,
        run: { size: 24, bold: true, font: 'Arial', color: MORADO },
        paragraph: { spacing: { before: 240, after: 120 }, outlineLevel: 1 },
      },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, right: 1260, bottom: 1440, left: 1260 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: MORADO_CLARO, space: 4 } },
          spacing: { before: 0, after: 120 },
          children: [new TextRun({
            text: 'Taller - Juego de la Loteria  |  Desarrollo de Software II',
            font: 'Arial', size: 18, color: '9E9E9E',
          })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          border: { top: { style: BorderStyle.SINGLE, size: 2, color: MORADO_CLARO, space: 4 } },
          spacing: { before: 120, after: 0 },
          children: [
            new TextRun({ text: 'Universidad del Valle  |  Pagina ', font: 'Arial', size: 18, color: '9E9E9E' }),
            new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 18, color: '9E9E9E' }),
            new TextRun({ text: ' de ', font: 'Arial', size: 18, color: '9E9E9E' }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: 'Arial', size: 18, color: '9E9E9E' }),
          ],
        })],
      }),
    },
    children: [
      ...portada,
      ...objetivo,
      ...punto1,
      ...punto2,
      ...punto3,
      ...punto4,
      ...punto5,
      ...punto6,
      ...punto7,
      ...conclusiones,
    ],
  }],
});

Packer.toBuffer(doc).then(buf => {
  fs.writeFileSync('Informe_Taller_Loteria.docx', buf);
  console.log('Informe generado: Informe_Taller_Loteria.docx');
});
