import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // firebase-admin puxa jwks-rsa, que faz require() do jose. Os três precisam
  // ir direto pro Node, senão o bundle da Vercel quebra com ERR_REQUIRE_ESM.
  serverExternalPackages: ["firebase-admin", "jose", "jwks-rsa"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
