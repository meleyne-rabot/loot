import { useEffect, useRef, useState } from "react";
import { getItemImage } from "../lib/items";

const imgCache = new Map();

/**
 * Affiche l'image d'un article en la chargeant paresseusement depuis Supabase.
 * Utilise item.image s'il est déjà présent (Storage URL ou base64 récent),
 * sinon fetche via getItemImage() avec un cache session pour ne pas re-fetcher.
 *
 * Props :
 *   item     — l'objet article (doit avoir .id et optionnellement .image)
 *   userId   — identifiant Supabase de l'utilisateur
 *   style    — style CSS appliqué au conteneur div
 *   imgStyle — style CSS appliqué à la balise <img> (si fourni, utilise <img> sinon background CSS)
 */
export function LazyImage({ item, userId, style, imgStyle }) {
  const [src, setSrc] = useState(item?.image || null);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (src || fetchedRef.current || !item?.id || !userId) return;
    fetchedRef.current = true;
    if (imgCache.has(item.id)) { setSrc(imgCache.get(item.id)); return; }
    getItemImage(item.id, userId).then(img => {
      if (img) { imgCache.set(item.id, img); setSrc(img); }
    }).catch(() => {});
  }, [item?.id]);

  if (imgStyle) {
    return src
      ? <img src={src} alt={item?.name || ""} style={imgStyle} />
      : <div style={style} />;
  }

  const photoStripe = "repeating-linear-gradient(135deg,#F1ECE4,#F1ECE4 6px,#E9E1D5 6px,#E9E1D5 12px)";
  return <div style={{ ...style, background: src ? `center/cover url(${src})` : photoStripe }} />;
}
