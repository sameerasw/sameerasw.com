const ESSENTIALS_FINGERPRINTS = [
  // release
  "85:AA:83:A9:86:20:6E:5B:A8:2D:2F:76:5C:27:CB:1D:14:EB:75:4B:21:50:47:6F:A4:28:2A:A1:5A:0A:1C:EA",
  // local debug builds
  "D1:2B:AA:88:55:DD:7C:54:04:4D:72:0D:66:92:CE:4A:1D:1D:95:8A:0C:A9:64:8B:E1:00:33:5B:8D:EF:4A:58",
];

const ISLAND_FINGERPRINTS = [
  // upload key, for builds installed outside Google Play
  "84:FC:0D:79:2F:0A:E1:29:EE:42:6A:07:9F:5A:1E:C7:3C:68:8C:7D:72:8E:91:80:E5:AD:95:B4:1B:89:E3:E7",
  // local debug builds
  "D1:2B:AA:88:55:DD:7C:54:04:4D:72:0D:66:92:CE:4A:1D:1D:95:8A:0C:A9:64:8B:E1:00:33:5B:8D:EF:4A:58",
];

const ASSET_LINKS = [
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "com.sameerasw.essentials",
      sha256_cert_fingerprints: ESSENTIALS_FINGERPRINTS,
    },
  },
  {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "com.sameerasw.island",
      sha256_cert_fingerprints: ISLAND_FINGERPRINTS,
    },
  },
];

export default function handleAssetLinks() {
  return new Response(JSON.stringify(ASSET_LINKS, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
