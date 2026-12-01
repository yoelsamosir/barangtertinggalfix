import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { APLIKASI } from "@/lib/aplikasi";

/**
 * Gambar kartu pratinjau tautan (Open Graph & X), dibuat sekali saat build.
 * Warna mengikuti token di app/globals.css (ImageResponse tidak membaca CSS).
 */

export const alt = `${APLIKASI.nama} · ${APLIKASI.instansi}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const WARNA = {
  latar: "#fbf9ec",
  teks: "#1f1d16",
  muted: "#5f5a48",
  brand: "#b11e21",
  aksen: "#deb731",
};

export default async function Image() {
  const lambang = await readFile(join(process.cwd(), "app/icon.png"));
  const lambangSrc = `data:image/png;base64,${lambang.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: WARNA.latar,
        borderTop: `16px solid ${WARNA.aksen}`,
        padding: "64px 80px",
        color: WARNA.teks,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse hanya mengenal <img> */}
        <img src={lambangSrc} width={104} height={104} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 44, fontWeight: 700, color: WARNA.brand }}>Balai Yanpus</div>
          <div style={{ fontSize: 26, color: WARNA.muted }}>{APLIKASI.instansi}</div>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 88, fontWeight: 700, letterSpacing: -2 }}>{APLIKASI.nama}</div>
        <div style={{ fontSize: 36, color: WARNA.muted, maxWidth: 940, lineHeight: 1.3 }}>
          Kehilangan barang saat berkunjung ke perpustakaan? Cari barang Anda di sini, lalu ajukan klaim.
        </div>
      </div>

      <div style={{ display: "flex", width: 160, height: 10, background: WARNA.brand, borderRadius: 5 }} />
    </div>,
    size,
  );
}
