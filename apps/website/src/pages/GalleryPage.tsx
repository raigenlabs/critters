import { CharacterRosterSection } from "../components/CharacterRosterSection";
import { PixelSkyline } from "../components/PixelPrimitives";
import { SponsorsSection } from "../components/SponsorsSection";

interface GalleryPageProps {
  readonly onSelectForPlayground: (characterId: string) => void;
}

export function GalleryPage({ onSelectForPlayground }: GalleryPageProps) {
  return (
    <>
      <CharacterRosterSection onSelectForPlayground={onSelectForPlayground} />
      <PixelSkyline from="#F0F0F0" to="#E0579C" />
      <SponsorsSection />
      <PixelSkyline from="#E0579C" to="#141414" flip />
    </>
  );
}
