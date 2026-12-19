/** @type {import('next').NextConfig} */
const nextConfig = {
    ...(process.env.DOCKER_BUILD === "true" ? { output: "standalone" } : {}),
    images:{
        remotePatterns:[
            {
                hostname:"blacvolta-media-uploads.s3.eu-west-2.amazonaws.com",
            }
        ]
    }
};

export default nextConfig;
// touch comment to trigger Next.js dev server reload
