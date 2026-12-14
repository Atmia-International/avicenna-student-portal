import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

// Allow phone previews on this machine's private IPv4 addresses, even after DHCP changes.
const allowedDevOrigins = Object.values(networkInterfaces())
  .flatMap((interfaces) => interfaces ?? [])
  .filter(
    ({ family, internal, address }) =>
      family === "IPv4" &&
      !internal &&
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address),
  )
  .map(({ address }) => address);

export default {
  allowedDevOrigins,
  devIndicators: false,
  turbopack: { rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } } },
} satisfies NextConfig;
