<script lang="ts">
  import type { DatosDiagrama, Interactivo } from '../lib/tipos.ts';
  import { escribir } from '../lib/numeros.ts';
  import { formato } from '../lib/texto.ts';
  import Diagrama from './Diagrama.svelte';
  import Icono from './Icono.svelte';
  import Traza from './Traza.svelte';
  let { i }: { i: Interactivo } = $props();
  let cual = $state(0), giro = $state(50), brillo = $state(128), tocado = $state(false), oscuro = $state(true), alguien = $state(false);
  const poner = (n: number) => { cual = n; tocado = true; };

  const N = '\u00a0', kilo = (r: number) => `${escribir(r / 1000)}${N}kΩ`;
  const tres = (n: number) => escribir(Number(n.toPrecision(3)));
  const ritmoDe = (mA: number) => Math.min(9, Math.max(1, mA * 0.9));

  interface Vista { d: DatosDiagrama; ritmo?: number; botones?: string[]; grupo?: string; desliza?: { nombre: string; max: number; paso: number; lee: string }; onda?: number; nota: string }
  const vista = $derived.by((): Vista | null => {
    if (i.tipo === 'interruptor') return {
      d: { tipo: 'circuito', fuente: '5 V', arriba: { pieza: cual ? 'interruptor-cerrado' : 'interruptor-abierto' }, derecha: { pieza: 'led' }, abajo: { pieza: 'resistencia', etiqueta: '220 Ω' }, encendido: !!cual,
        alt: `Circuito con una fuente de 5 voltios, un interruptor ${cual ? 'cerrado' : 'abierto'}, un LED ${cual ? 'encendido' : 'apagado'} y una resistencia de 220 ohmios` },
      botones: ['Abierto', 'Cerrado'], grupo: 'Interruptor',
      nota: cual ? 'Cerrado: el recorrido está completo. La corriente circula y el LED enciende.' : 'Abierto: el recorrido tiene un hueco. No circula corriente y el LED está apagado.'
    };
    if (i.tipo === 'ohm') {
      const r = i.resistencias[cual], mA = (i.voltaje / r) * 1000;
      return {
        d: { tipo: 'circuito', fuente: `${i.voltaje} V`, arriba: { pieza: 'resistencia', etiqueta: `${escribir(r / 1000)} kΩ` }, flecha: { en: 'derecha', etiqueta: `${escribir(mA)} mA`, grosor: cual ? 5 : 10 },
          alt: `Circuito con una fuente de ${i.voltaje} voltios y una resistencia de ${escribir(r)} ohmios. Pasan ${escribir(mA)} miliamperios.` },
        ritmo: ritmoDe(mA), botones: i.resistencias.map(kilo), grupo: 'Resistencia',
        nota: cual ? `El doble de resistencia deja pasar la mitad de corriente: ${escribir(mA)}${N}mA.` : `Con ${i.voltaje}${N}V y ${kilo(r)} pasan ${escribir(mA)}${N}mA. Prueba con ${kilo(i.resistencias[1])}.`
      };
    }
    if (i.tipo === 'serie') {
      const r = i.opciones[cual], mA = (i.voltaje / (i.fija + r)) * 1000, v1 = (mA * i.fija) / 1000, v2 = (mA * r) / 1000;
      return {
        d: { tipo: 'circuito', fuente: `${i.voltaje} V`, arriba: { pieza: 'resistencia', etiqueta: `${escribir(i.fija / 1000)} kΩ: ${tres(v1)} V` }, abajo: { pieza: 'resistencia', etiqueta: `${escribir(r / 1000)} kΩ: ${tres(v2)} V` },
          alt: `Dos resistencias en serie con ${i.voltaje} voltios. La primera, de ${escribir(i.fija)} ohmios, se queda con ${tres(v1)} voltios; la segunda, de ${escribir(r)} ohmios, con ${tres(v2)} voltios.` },
        ritmo: ritmoDe(mA), botones: i.opciones.map(kilo), grupo: 'Segunda resistencia',
        nota: `Por las dos pasan ${tres(mA)}${N}mA. Los voltajes suman ${i.voltaje}${N}V: ${tres(v1)} + ${tres(v2)}.`
      };
    }
    if (i.tipo === 'paralelo') {
      const mA = i.ramas.map((r) => (i.voltaje / r) * 1000);
      return {
        d: { tipo: 'ramas', fuente: `${i.voltaje} V`, ramas: i.ramas.map((r, n) => ({ pieza: n && !cual ? 'corte' as const : 'resistencia' as const, etiqueta: `${escribir(r / 1000)} kΩ`, dato: n && !cual ? '0 mA' : `${tres(mA[n])} mA`, ritmo: ritmoDe(mA[n]) })),
          alt: `Fuente de ${i.voltaje} voltios con ${cual ? 'dos ramas conectadas' : 'una rama conectada y otra abierta'}. Por la primera pasan ${tres(mA[0])} miliamperios${cual ? ` y por la segunda ${tres(mA[1])}` : ''}.` },
        botones: ['Una rama', 'Dos ramas'], grupo: 'Ramas conectadas',
        nota: cual ? `La primera rama sigue igual, con ${tres(mA[0])}${N}mA. La fuente ahora entrega ${tres(mA[0] + mA[1])}${N}mA en total.` : `Con una rama, la fuente entrega ${tres(mA[0])}${N}mA. Conecta la otra y observa la primera.`
      };
    }
    if (i.tipo === 'divisor' || i.tipo === 'luz') {
      const luz = i.tipo === 'luz', otra = i.tipo === 'luz' ? i.niveles[cual].ohmios : i.opciones[cual];
      const sale = i.voltaje * (luz ? i.fija : otra) / (i.fija + otra), mA = (i.voltaje / (i.fija + otra)) * 1000;
      return {
        d: { tipo: 'divisor', fuente: `${i.voltaje} V`, salida: `${tres(sale)} V`, arriba: luz ? { pieza: 'ldr', etiqueta: kilo(otra) } : { pieza: 'resistencia', etiqueta: kilo(i.fija) }, abajo: { pieza: 'resistencia', etiqueta: kilo(luz ? i.fija : otra) },
          alt: `Divisor de ${i.voltaje} voltios. Arriba, ${luz ? 'un sensor de luz' : 'una resistencia'} de ${escribir(luz ? otra : i.fija)} ohmios; abajo, una resistencia de ${escribir(luz ? i.fija : otra)} ohmios. La salida es de ${tres(sale)} voltios.` },
        ritmo: ritmoDe(mA * (luz ? 12 : 1.4)), botones: i.tipo === 'luz' ? i.niveles.map((x) => x.nombre) : i.opciones.map(kilo), grupo: luz ? 'Luz sobre el sensor' : 'Resistencia de abajo',
        nota: luz ? `Sensor en ${kilo(otra)}: salen ${tres(sale)}${N}V. ${['Con poca luz, el sensor frena mucho y la salida queda baja.', 'Con luz normal, los dos frenan parecido.', 'Con mucha luz, el sensor casi no frena y la salida sube.'][cual]}`
          : `Con ${kilo(otra)} abajo salen ${tres(sale)}${N}V. ${cual ? 'Cuanto mayor es la de abajo, más voltaje se queda.' : 'Dos resistencias iguales reparten la mitad para cada una.'}`
      };
    }
    if (i.tipo === 'potenciometro') {
      const v = (i.voltaje * giro) / 100;
      return {
        d: { tipo: 'divisor', fuente: `${i.voltaje} V`, salida: `${tres(v)} V`, cursor: giro / 100, arriba: { pieza: 'resistencia', etiqueta: '10 kΩ' }, alt: `Potenciómetro de 10 kiloohmios conectado a ${i.voltaje} voltios, girado al ${giro} por ciento. La salida es de ${tres(v)} voltios.` },
        desliza: { nombre: 'Gira el potenciómetro', max: 100, paso: 5, lee: `${giro} por ciento` },
        ritmo: 3.2, nota: `Entre el cursor y GND hay ${escribir(giro / 10)}${N}kΩ de los 10${N}kΩ, así que salen ${tres(v)}${N}V.`
      };
    }
    if (i.tipo === 'boton') return {
      d: { tipo: 'placa', filas: [{ pin: '2', piezas: [{ pieza: 'boton', etiqueta: 'botón', cerrado: !!cual }] }, { pin: '9', viva: !!cual, piezas: [{ pieza: 'resistencia', etiqueta: '220 Ω' }, { pieza: 'led', brillo: cual ? 1 : 0 }] }],
        alt: `Arduino con un botón entre el pin 2 y GND, ${cual ? 'presionado' : 'suelto'}, y un LED ${cual ? 'encendido' : 'apagado'} en el pin 9 con una resistencia de 220 ohmios` },
      botones: ['Suelto', 'Presionado'], grupo: 'Botón',
      nota: cual ? '`digitalRead(2)` da `LOW`: el botón une el pin con GND. El programa lo detecta y enciende el LED.' : '`digitalRead(2)` da `HIGH`: la resistencia interna mantiene el pin en 5 V.'
    };
    if (i.tipo === 'pwm') {
      const parte = brillo / 255;
      return {
        d: { tipo: 'placa', filas: [{ pin: '~9', viva: brillo > 0, piezas: [{ pieza: 'resistencia', etiqueta: '220 Ω' }, { pieza: 'led', brillo: parte }] }], alt: `Arduino con un LED en el pin 9 y una resistencia de 220 ohmios. Brillo: ${brillo} de 255.` },
        ritmo: Math.max(1, parte * 6), onda: parte, desliza: { nombre: 'Cambia el brillo', max: 255, paso: 1, lee: `${brillo} de 255` },
        nota: `\`analogWrite(9, ${brillo})\`: encendido el ${escribir(Math.round(parte * 100))}${N}% del tiempo. En promedio, ${tres(parte * 5)}${N}V.`
      };
    }
    return null;
  });
</script>

<section class="fa-card col" style="padding: 16px">
  {#if vista}
    <Diagrama vivo seguido={tocado} ritmo={vista.ritmo} d={vista.d} />
    {#if vista.botones}
      <div class={['fa-seg', { tres: vista.botones.length === 3 }]} role="group" aria-label={vista.grupo}>
        {#each vista.botones as nombre, n (nombre)}<button type="button" aria-pressed={cual === n} onclick={() => poner(n)}>{nombre}</button>{/each}
      </div>
    {/if}
    {#if vista.onda !== undefined}
      <svg class="onda" viewBox="0 0 318 58" width="100%" aria-hidden="true"><path d={vista.onda <= 0 ? 'M6 50H312' : vista.onda >= 1 ? 'M6 10H312' : 'M6 50' + [0, 1, 2, 3].map((k) => `H${6 + k * 76.5}V10h${76.5 * vista.onda!}V50H${6 + (k + 1) * 76.5}`).join('')} fill="none" stroke="var(--enlace)" stroke-width="3.5" stroke-linejoin="round" /></svg>
    {/if}
    {#if vista.desliza}
      {const z = $derived(vista.desliza)}
      <label for="giro" style="font-weight: 800">{z.nombre}</label>
      <input id="giro" type="range" min="0" max={z.max} step={z.paso} value={i.tipo === 'pwm' ? brillo : giro} oninput={(ev) => { const v = Number(ev.currentTarget.value); if (i.tipo === 'pwm') brillo = v; else giro = v; tocado = true; }} aria-valuetext={z.lee} />
    {/if}
    <p aria-live="polite" class="nota-viva fa-num">{@html formato(vista.nota)}</p>
  {:else if i.tipo === 'traza'}<Traza {i} />
  {:else if i.tipo === 'logica'}
    <div class="col" style="gap: 10px">
      {#each [['oscuro', oscuro], ['hayAlguien', alguien]] as const as [nombre, valor], n (nombre)}
        <button type="button" class="dato" aria-pressed={valor} onclick={() => (n ? (alguien = !alguien) : (oscuro = !oscuro))}><code>{nombre}</code><b>{valor ? 'true' : 'false'}</b></button>
      {/each}
    </div>
    <ul aria-live="polite">
      {#each [['oscuro && hayAlguien', oscuro && alguien, 'las dos'], ['oscuro || hayAlguien', oscuro || alguien, 'al menos una'], ['!oscuro', !oscuro, 'lo contrario']] as const as [cuenta, r, que] (cuenta)}
        <li class={{ si: r }}><span><code>{cuenta}</code><br /><span class="fa-2">{que}</span></span><span class="fila" style="gap: 6px"><Icono n={r ? 'bien' : 'falta'} chico /><b>{r ? 'true' : 'false'}</b></span></li>
      {/each}
    </ul>
  {/if}
</section>

<style>
  .onda { display: block; max-width: 440px; margin: 0 auto; }
  .nota-viva { min-height: 4.5em; }
  .tres { grid-template-columns: repeat(auto-fit, minmax(min(100%, 5.4em), 1fr)); }
  input[type='range'] { width: 100%; height: 44px; margin: 0; accent-color: var(--enlace); cursor: pointer; }
  .dato { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 56px; padding: 8px 16px; border: 2px solid var(--borde); border-radius: 18px; background: var(--tarjeta); transition: background-color .2s, transform .12s; }
  .dato:active { transform: translateY(2px); }
  .dato[aria-pressed='true'] { background: var(--suave); border-color: var(--enlace); }
  ul { padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
  li { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 16px; border-radius: 16px; background: var(--realce); transition: background-color .2s; }
  li.si { background: var(--ok-suave); color: var(--ok); }
  li.si .fa-2 { color: inherit; }
  li.si code { background: #fff; color: var(--texto); }
</style>
