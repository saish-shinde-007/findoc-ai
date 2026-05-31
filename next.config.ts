const nextConfig = {
    // You can add other configurations here if needed.
    experimental: {
        serverActions: {
            // This is the line that increases the file size limit for API routes
            // and Server Actions. We're setting it to 5MB.
            bodySizeLimit: '5mb',
        },
    },
};

export default nextConfig;
