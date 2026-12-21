import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("recursos");
export default function Page() {
  return (
    <>
      <Discovery page="recursos" />
      <Application route="recursos" />
    </>
  );
}
