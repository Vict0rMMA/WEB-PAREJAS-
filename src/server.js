require("dotenv").config();

const app = require("./app");
const prisma = require("./db/prisma");

const PORT = process.env.PORT || 3000;

async function bootstrap() {
  try {
    await prisma.$connect();
    app.listen(PORT, () => {
      const { getPublicApiBase } = require("./lib/client-env");
      const api = getPublicApiBase();
      console.log(`Servidor activo en http://localhost:${PORT}`);
      console.log(`API (PUBLIC_API_BASE): ${api} · salud: ${api}/health`);
    });
  } catch (error) {
    console.error("No fue posible iniciar el servidor:", error);
    process.exit(1);
  }
}

bootstrap();
