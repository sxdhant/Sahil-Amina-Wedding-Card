import { networkInterfaces } from "node:os"
import type { NextConfig } from "next"

// This computer's own network addresses. Without them the preview server blocks
// a phone on the same Wi-Fi, and tapping the box does nothing.
const ownAddresses = Object.values(networkInterfaces())
  .flatMap((list) => list ?? [])
  .filter((item) => item.family === "IPv4" && !item.internal)
  .map((item) => item.address)

const config: NextConfig = {
  // The invitation is a static site: `npm run build` writes it to /out.
  output: "export",
  // Development only: the Wi-Fi addresses above, and quick Cloudflare tunnels.
  allowedDevOrigins: [...ownAddresses, "*.trycloudflare.com"],
}

export default config
