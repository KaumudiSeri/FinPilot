/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
      turbopack: false,  // Disable Turbopack to fix module resolution
    },
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "randomuser.me",
          pathname: "**",
        },
      ],
    },

    experimental: {
      serverActions: {
        bodySizeLimit: "5mb",
      },
    },
  };
  
  export default nextConfig;