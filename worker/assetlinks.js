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
  // listed by Play Console
  "AD:31:A3:12:9A:57:5C:20:9F:31:31:1F:BD:46:8E:1E:E5:93:46:54:D4:77:99:58:A0:7C:C2:28:48:90:40:E7",
  "F4:83:41:26:33:AE:5C:9C:1F:AD:AD:55:12:0B:68:5C:EC:2B:67:F2:08:DC:51:6F:06:1D:9F:98:CA:7B:CD:6E",
  "5A:68:18:D3:5E:4E:FE:B1:BA:A3:68:62:66:3C:77:0D:A4:88:A9:15:53:AA:1B:D2:58:13:E1:03:91:B4:65:D4",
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
    relation: [
      "delegate_permission/common.handle_all_urls",
      "delegate_permission/common.get_login_creds",
    ],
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
