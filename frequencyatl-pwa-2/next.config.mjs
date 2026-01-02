/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.squarespace-cdn.com" },
      { protocol: "https", hostname: "static1.squarespace.com" },
      { protocol: "https", hostname: "static2.squarespace.com" },
      { protocol: "https", hostname: "static3.squarespace.com" },
      { protocol: "https", hostname: "static4.squarespace.com" },
      { protocol: "https", hostname: "www.bandsintown.com" },
      { protocol: "https", hostname: "s3.amazonaws.com" },
    ],
  },
  // Helpful if you deploy behind a subpath later.
  // basePath: "",
};

export default nextConfig;
