import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("privacidade");
export default function Page() {
  return (
    <>
      <Discovery page="privacidade" />
      <Application route="privacidade" />
    </>
  );
}
