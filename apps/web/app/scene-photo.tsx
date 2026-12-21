import Image from "next/image";
import photos from "./photos.json";
export function ScenePhoto({ name }: { name: string }) {
  return (
    <picture>
      <source
        type="image/avif"
        srcSet={photos[name as keyof typeof photos]}
        sizes="(max-width: 750px) 96vw, 440px"
      />
      <Image
        unoptimized
        src={"/fotos/" + name + ".webp"}
        width={1080}
        height={720}
        alt=""
        fetchPriority="low"
      />
    </picture>
  );
}
