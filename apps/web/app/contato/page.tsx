import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("contato");
export default function Page() {
  return (
    <>
      <Discovery page="contato" />
      <Application route="contato" />
    </>
  );
}
