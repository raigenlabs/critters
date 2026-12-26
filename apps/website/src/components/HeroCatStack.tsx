import { getCharacterById, oneko } from "cursor-critters";
import { SpritePreview } from "./SpritePreview";

/**
 * Decorative cascading stack of three sitting pixel-art cats
 * (Oneko in front/top, Calico in middle, Tora in back/bottom).
 */
export function HeroCatStack() {
  const calico = getCharacterById("calico") ?? oneko;
  const tora = getCharacterById("tora") ?? oneko;

  return (
    <div className="cat-stack" aria-hidden="true">
      <div className="cat-stack-item cat-1">
        <SpritePreview character={oneko} animation="idle" scale={2.5} />
      </div>
      <div className="cat-stack-item cat-2">
        <SpritePreview character={calico} animation="idle" scale={2.5} />
      </div>
      <div className="cat-stack-item cat-3">
        <SpritePreview character={tora} animation="idle" scale={2.5} />
      </div>
    </div>
  );
}
