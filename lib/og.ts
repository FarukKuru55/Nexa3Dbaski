import fs from "node:fs";
import path from "node:path";

/**
 * `public/images/og/<ad>.jpg` altındaki hafif paylaşım görseli (1200×630).
 * Dosya yoksa verilen yedek görsel kullanılır.
 */
export function ogImage(name: string, fallback: string) {
  const rel = `/images/og/${name}.jpg`;
  return fs.existsSync(path.join(process.cwd(), "public", rel))
    ? { url: rel, width: 1200, height: 630 }
    : { url: fallback };
}
