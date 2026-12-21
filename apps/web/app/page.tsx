import Application from "./application";
import { Discovery, metadataFor } from "./discovery";
import { PreloadLandscape } from "./preload-landscape";

export const metadata = metadataFor("inicio");
export default function Page() {
  return (
    <>
      <PreloadLandscape name="ceu" />
      <Discovery page="inicio" />
      <Application route="inicio" />
    </>
  );
}
