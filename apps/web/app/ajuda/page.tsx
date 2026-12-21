import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("ajuda");
export default function Page() {
  return (
    <>
      <Discovery page="ajuda" />
      <Application route="ajuda" />
    </>
  );
}
