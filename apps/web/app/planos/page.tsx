import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("planos");
export default function Page() {
  return (
    <>
      <Discovery page="planos" />
      <Application route="planos" />
    </>
  );
}
