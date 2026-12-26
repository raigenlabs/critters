import { getCharacterById, oneko } from "cursor-critters";
import { SpritePreview } from "./SpritePreview";

/**
 * Row of three small sitting pixel-art cats replacing the green dot inside the hero label box.
 */
export function HeroCatStack() {
  const calico = getCharacterById("calico") ?? oneko;
  const tora = getCharacterById("tora") ?? oneko;

  return (
    <span className="label-cats" aria-hidden="true">
      <SpritePreview character={oneko} animation="idle" scale={1} />
      <SpritePreview character={calico} animation="idle" scale={1} />
      <SpritePreview character={tora} animation="idle" scale={1} />
    </span>
  );
}
