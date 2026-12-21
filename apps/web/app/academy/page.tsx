import Application from "../application";
import { Discovery, metadataFor } from "../discovery";

export const metadata = metadataFor("academy");
export default function Page() {
  return (
    <>
      <Discovery page="academy" />
      <Application route="academy" />
    </>
  );
}
