import { supabase } from "./supabase";

function compress(dataUrl, max, quality) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(max / img.width, max / img.height, 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.src = dataUrl;
  });
}

// Vignette stockée en base (légère, ~30KB) pour l'affichage dans l'app.
export function compressImage(dataUrl) {
  return compress(dataUrl, 300, 0.7);
}

// Image envoyée à l'IA pour génération.
export function compressForAI(dataUrl) {
  return compress(dataUrl, 800, 0.75);
}

// Upload une image (dataUrl base64) vers Supabase Storage.
// Retourne l'URL publique. En cas d'échec, retourne le dataUrl original
// (rétrocompatibilité : l'app continue de fonctionner).
export async function uploadImage(dataUrl, userId) {
  try {
    const [header, base64] = dataUrl.split(",");
    const mimeType = (header.match(/:(.*?);/) || [])[1] || "image/jpeg";
    const bytes = atob(base64);
    const arr = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
    const blob = new Blob([arr], { type: mimeType });
    const path = `${userId}/${Date.now()}.jpg`;
    const { error } = await supabase.storage
      .from("item-images")
      .upload(path, blob, { contentType: mimeType, upsert: false });
    if (error) return dataUrl; // fallback silencieux
    const { data: { publicUrl } } = supabase.storage
      .from("item-images")
      .getPublicUrl(path);
    return publicUrl;
  } catch {
    return dataUrl; // fallback silencieux
  }
}
