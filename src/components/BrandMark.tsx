export function BrandMark() {
  return (
    <span class="inline-flex items-center gap-2.5 whitespace-nowrap">
      <svg
        width="26"
        height="26"
        viewBox="0 0 44 44"
        aria-hidden="true"
        class="h-[26px] w-[26px] shrink-0"
      >
        <path
          d="M8 35 V19 H22 V9"
          fill="none"
          stroke="var(--brand-terminal)"
          stroke-width="3.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M22 19 H36 V35"
          fill="none"
          stroke="var(--brand-terminal)"
          stroke-width="3.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <circle cx="8" cy="35" r="3.2" fill="var(--brand-terminal)" />
        <circle cx="22" cy="9" r="3.2" fill="var(--brand-terminal)" />
        <circle cx="36" cy="35" r="3.2" fill="var(--brand-terminal)" />
      </svg>
      <span class="text-[1.125rem] font-semibold tracking-tight text-[hsl(var(--foreground))]">
        <span class="gg-brand-terminal">g1t</span>-GUD
      </span>
    </span>
  );
}
