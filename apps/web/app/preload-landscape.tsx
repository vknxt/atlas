import critical from "./critical-images.json";
export function PreloadLandscape({ name }: { name: keyof typeof critical }) {
  const [small, large] = critical[name];
  const home = name === "ceu";
  return (
    <>
      {home && (
        <link
          rel="preload"
          as="image"
          type="image/avif"
          href={critical.serra[0]}
          media="(width <= 600px)"
          fetchPriority="high"
        />
      )}
      <link
        rel="preload"
        as="image"
        type="image/avif"
        href={small}
        media={home ? "(600px < width < 761px)" : "(width < 761px)"}
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        type="image/avif"
        href={large}
        media="(min-width:761px)"
        fetchPriority="high"
      />
    </>
  );
}
