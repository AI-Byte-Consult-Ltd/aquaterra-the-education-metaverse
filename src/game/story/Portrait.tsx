/** The faces of the story. NICS has none: it is a voice and the light in the windows of the tower. */
import marisol from "@/assets/story/marisol.webp";
import amara from "@/assets/story/amara.webp";
import tessa from "@/assets/story/tessa.webp";
import lin from "@/assets/story/lin.webp";
import nils from "@/assets/story/nils.webp";
import ari from "@/assets/story/ari.webp";
import samir from "@/assets/story/samir.webp";
import nics from "@/assets/story/nics.webp";
import piano from "@/assets/story/piano.webp";
import type { Speaker } from "./api";

const FACES: Record<Speaker, string> = { marisol, amara, tessa, lin, nils, ari, samir, nics, piano };

export const Portrait = ({ who, className = "" }: { who: Speaker; className?: string }) => <img src={FACES[who]} alt="" width={480} height={600} className={`object-cover ${className}`} />;
