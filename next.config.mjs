export default {
  devIndicators: false,
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination:
          (process.env.EDGE_URL
            ? process.env.EDGE_URL
            : "http://127.0.0.1:8000") + "/api/:path*",
      },
    ];
  },
};
