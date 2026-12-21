import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("sobre");
export default function Page() {
  return (
    <>
      <Discovery page="sobre" />
      <Application route="sobre" />
    </>
  );
}
