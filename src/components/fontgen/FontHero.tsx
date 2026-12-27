const CHIPS = ["Free", "No signup", "Text never leaves your browser"] as const;

export function FontHero() {
  return (
    <header className="fontgen-hero relative">
      <div aria-hidden className="fontgen-hero-drift pointer-events-none absolute inset-0 -z-10" />
      <h1 className="fontgen-hero-title font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
        Instagram Bio Fonts with 59 Styles plus Plain to Copy and Paste
      </h1>
      <p className="fontgen-hero-sub mt-3 max-w-3xl text-base text-muted sm:text-lg">
        Instagram bio fonts are styled Unicode characters you can copy and paste into your profile. This free Instagram bio font generator offers 59 styles plus a Plain option. You can also use it for a display name or caption.
      </p>
      <ul className="mt-5 flex list-none flex-wrap gap-2 p-0">
        {CHIPS.map((label) => (
          <li
            key={label}
            className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"
          >
            {label}
          </li>
        ))}
      </ul>
    </header>
  );
}
