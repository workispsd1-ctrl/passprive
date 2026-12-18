import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Dev only: `localhost:3000` can be taken by another local app, so the site is
  // also opened as 127.0.0.1 / the LAN address. Next 16 blocks dev assets for any
  // host but localhost unless listed, which leaves the page un-hydrated (dead buttons).
  allowedDevOrigins: ['127.0.0.1', '192.168.0.190'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'slhjiyxfjplbyhmrqgyy.supabase.co', pathname: '/**' },
      { protocol: 'https', hostname: 'mxodvpxdtiukwsmisfgs.supabase.co', pathname: '/**' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com', pathname: '/**' },
    ],
    // On NAT64/DNS64 dev networks, public IPv4-only hosts (Supabase storage)
    // resolve to `64:ff9b::/96` addresses, which Next 16's image optimizer treats
    // as private and refuses to fetch ("resolved to private ip"). Allow it in dev
    // only — production runs on dual-stack and keeps the SSRF guard.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== 'production',
  },
};

export default nextConfig;
