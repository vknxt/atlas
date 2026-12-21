import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("termos");
export default function Page() {
  return (
    <>
      <Discovery page="termos" />
      <Application route="termos" />
    </>
  );
}
