<script lang="ts">
  /** Estallido breve al lograr algo. Es adorno: no dice nada que no esté en el texto. */
  let { n = 12, radio = 76 }: { n?: number; radio?: number } = $props();
  const chispas = $derived(Array.from({ length: n }, (_, i) => ({
    giro: (360 / n) * i + (i % 3) * 7, lejos: radio * (i % 2 ? 1 : 0.68), color: ['var(--acento)', 'var(--principal)', '#0F766E'][i % 3], largo: i % 2 ? 12 : 7
  })));
</script>

<span class="chispas" aria-hidden="true">
  {#each chispas as c, i (i)}<i style:--giro={`${c.giro}deg`} style:--lejos={`${-c.lejos}px`} style:height={`${c.largo}px`} style:background={c.color}></i>{/each}
</span>

<style>
  .chispas { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; z-index: 2; }
  i { position: absolute; left: -2.5px; width: 5px; border-radius: 5px; opacity: 0; transform: rotate(var(--giro)); animation: saltar .75s var(--llegar) var(--espera, 0s); }
  @keyframes saltar {
    from { opacity: 1; transform: rotate(var(--giro)) translateY(-14px) scaleY(.6); }
    55% { opacity: 1; }
    to { opacity: 0; transform: rotate(var(--giro)) translateY(var(--lejos)) scaleY(1); }
  }
</style>
