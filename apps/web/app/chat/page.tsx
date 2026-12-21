import { PreloadLandscape } from "../preload-landscape";
import Application from "../application";
export const metadata = {
  title: "Chat jurídico | Atlas",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <>
      <PreloadLandscape name="serra" />
      <Application route="chat" />
    </>
  );
}
