/** @type {import('next').NextConfig} */
const nextConfig = {
  // Produce archivos estáticos planos (carpeta out/) en vez de necesitar
  // el servidor de Next corriendo. Express los sirve en producción.
  output: "export",
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
