export type Pieza =
  | 'resistencia' | 'led' | 'led-invertido'
  | 'interruptor-abierto' | 'interruptor-cerrado' | 'corte';

export interface Ranura { pieza: Pieza; etiqueta?: string }

export interface DiagramaCircuito {
  tipo: 'circuito';
  fuente: string;
  arriba?: Ranura;
  derecha?: Ranura;
  abajo?: Ranura;
  flecha?: { en: 'derecha' | 'abajo'; etiqueta?: string; grosor?: number };
  letras?: boolean;
  encendido?: boolean;
  tierra?: boolean;
  alt: string;
}
export interface DiagramaAgua { tipo: 'agua'; alt: string }
/** Dos ramas en paralelo; con "arriba", hay una resistencia en serie antes. */
export interface DiagramaRamas {
  tipo: 'ramas'; fuente: string; arriba?: { etiqueta?: string };
  ramas: { pieza: 'resistencia' | 'corte'; etiqueta?: string; dato?: string; ritmo?: number }[];
  letras?: boolean; alt: string;
}
/** Divisor de voltaje. Con "cursor" (0 a 1) se dibuja un potenciómetro. */
export interface DiagramaDivisor {
  tipo: 'divisor'; fuente: string; salida: string; cursor?: number;
  arriba?: { pieza: 'resistencia' | 'ldr' | 'corte'; etiqueta?: string };
  abajo?: { pieza: 'resistencia' | 'ldr' | 'corte'; etiqueta?: string };
  alt: string;
}
export interface PiezaPlaca { pieza: 'resistencia' | 'led' | 'ldr' | 'boton'; etiqueta?: string; /** LED: de 0 a 1. */ brillo?: number; /** Botón presionado. */ cerrado?: boolean }
/** El Arduino y lo que se conecta a cada pin. "toma" es el pin que lee el punto medio de dos piezas. */
export interface DiagramaPlaca { tipo: 'placa'; filas: { pin: string; piezas: PiezaPlaca[]; toma?: string; viva?: boolean }[]; alt: string }
export interface DiagramaComputador { tipo: 'computador'; alt: string }
export type DatosDiagrama = DiagramaCircuito | DiagramaAgua | DiagramaRamas | DiagramaDivisor | DiagramaPlaca | DiagramaComputador;

/** Lo que se ve justo después de ejecutar una línea. Las pruebas lo comparan con el programa real. */
export interface PasoTraza { linea: number; vars?: Record<string, string>; salida?: string; nota: string }

export interface Fuente { titulo: string; url: string; idioma: string }

export type Interactivo =
  | { tipo: 'interruptor' }
  | { tipo: 'ohm'; voltaje: number; resistencias: number[] }
  | { tipo: 'serie'; voltaje: number; fija: number; opciones: number[] }
  | { tipo: 'paralelo'; voltaje: number; ramas: [number, number] }
  | { tipo: 'divisor'; voltaje: number; fija: number; opciones: number[] }
  | { tipo: 'potenciometro'; voltaje: number }
  | { tipo: 'luz'; voltaje: number; fija: number; niveles: { nombre: string; ohmios: number }[] }
  | { tipo: 'logica' }
  | { tipo: 'boton' }
  | { tipo: 'pwm' }
  | { tipo: 'traza'; codigo: string[]; pasos: PasoTraza[]; /** Vueltas de loop() que recorre la traza. */ vueltas?: number; /** Lecturas simuladas de analogRead(). */ lecturas?: number[]; /** Milisegundos en cada vuelta. */ tiempos?: number[] };

export interface Pagina {
  titulo: string;
  texto: string[];
  diagrama?: DatosDiagrama;
  interactivo?: Interactivo;
  formula?: { principal: string; nota: string };
  codigo?: string;
}

export interface Ayuda { titulo: string; porque: string; pista: string }

export interface Opcion extends Partial<Ayuda> {
  texto: string;
  correcta?: boolean;
  /** Cuenta que respalda el valor, p. ej. "5 / 10 = 0.5". La revisan las pruebas. */
  comprobacion?: string;
}

export type Datos = Record<string, number>;

export interface Numero {
  datos: Datos;
  variantes?: Datos[];
  formula: string;
  /** Valores intermedios para los textos, p. ej. { "T": "A + B" }. */
  pasos?: Record<string, string>;
  unidad: string;
  errores: ({ formula: string } & Ayuda)[];
  otro: Ayuda;
}

export interface Regla extends Ayuda { antes: number; despues: number }

export type TipoEjercicio = 'predecir' | 'calcular' | 'ordenar' | 'falla' | 'completar';

export interface Ejercicio {
  id: string;
  tipo: TipoEjercicio;
  /** Completa la frase "Mañana repasas…" */
  concepto: string;
  enunciado: string;
  diagrama?: DatosDiagrama;
  /** Cómo queda el circuito al resolverlo. */
  diagramaBien?: DatosDiagrama;
  codigo?: string;
  /** El código tiene un error de escritura a propósito. */
  noCompila?: boolean;
  opciones?: Opcion[];
  numero?: Numero;
  bloques?: string[];
  reglas?: Regla[];
  lenguaje?: 'codigo';
  prefijo?: string;
  sufijo?: string;
  bien: string;
}

export interface Leccion {
  id: string;
  etapa: number;
  orden: number;
  titulo: string;
  portada: string;
  minutos: { leccion: number; ejercicios: number };
  logro: string;
  fuentes: Fuente[];
  explicacion: Pagina[];
  ejercicios: Ejercicio[];
}

export interface Reto {
  id: string;
  etapa: number;
  titulo: string;
  minutos: number;
  leccionPrevia: string;
  placa: string;
  objetivo: string;
  riesgo: { nivel: string; motivo: string; acciones: string[] };
  materiales: { kit: string; cantidad: number; nota?: string }[];
  alternativa?: string;
  pasos: { titulo: string; texto: string; diagrama?: DatosDiagrama; codigo?: string }[];
  medicion?:
    | { tipo: 'led'; instruccion: string; fuente: number; led: number; resistencias: number[] }
    | { tipo: 'luz'; instruccion: string; fuente: number; fija: number; condiciones: string[] }
    | { tipo: 'umbral'; instruccion: string };
  ayuda: { sintoma: string; causa: string }[];
  fuentes: Fuente[];
}

export interface PiezaKit {
  id: string;
  nombre: string;
  /** null = la persona aún no la ha marcado */
  cantidad: number | null;
  categoria: string;
  nota?: string;
  etapa?: number;
}

export interface Etapa { numero: number; titulo: string; resumen: string; software: string }

/* ---------- Progreso ---------- */

interface Base { id: string; cuando: number }
/** Primer intento de un ejercicio, en una lección o en un repaso. */
export interface EvRespuesta extends Base { tipo: 'respuesta'; ejercicio: string; bien: boolean }
/** Sesión terminada. `dia` es la fecha local, AAAA-MM-DD. */
export interface EvSesion extends Base {
  tipo: 'sesion'; dia: string; leccion: string | null; aciertos: number; total: number;
}
export interface EvReto extends Base { tipo: 'reto'; dia: string; reto: string; medidas: { ohmios: number; voltios: number }[] }
export type Evento = EvRespuesta | EvSesion | EvReto;

export interface CambioKit {
  id: string; cantidad: number | null; cambiado: number;
  /** Solo en piezas añadidas por el usuario. */
  nombre?: string; categoria?: string; borrada?: boolean;
}

export interface Eleccion { principal: string; acento: string; bateria: string | null; fondo: string }
export interface AjusteColores { eleccion: Eleccion; cambiado: number }

/** completo: todo. suave: solo transiciones. no: nada se mueve. */
export type Movimiento = 'completo' | 'suave' | 'no';
export interface AjusteMovimiento { valor: Movimiento; cambiado: number }

export interface Copia {
  app: 'far-ada'; version: 1; creada: number;
  eventos: Evento[]; kit: CambioKit[]; colores: AjusteColores | null; movimiento: AjusteMovimiento | null;
}
