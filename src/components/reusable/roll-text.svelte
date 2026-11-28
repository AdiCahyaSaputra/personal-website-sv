<script lang="ts">
  type Props = {
    text: string;
    class?: string;
  };

  let { text, class: className = "" }: Props = $props();
</script>

<span
  class={[
    "relative inline-grid overflow-hidden leading-[1.15]",
    className,
  ]}
>
  <span
    class="col-start-1 row-start-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full motion-reduce:transition-none"
  >
    {text}
  </span>
  <span
    aria-hidden="true"
    class="col-start-1 row-start-1 translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 motion-reduce:hidden"
  >
    {text}
  </span>
</span>
