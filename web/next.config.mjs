/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  allowedDevOrigins: ["192.168.100.34"],

  experimental: {
    serverActions: {
      // CV uploads are limited to 3 MB; this leaves room for form overhead.
      bodySizeLimit: "4mb",
    },
  },

  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;