import app from "./app.js";
import { env } from "./config/env.js";

const startServer = async () => {

    const server = app.listen(env.PORT, '0.0.0.0', () => {
        console.log(`Server running in port ${env.PORT}`);
    });

    server.on('error', (error) => {
        console.error('Server failed to start:', error);
        process.exitCode = 1;
    });
};

startServer().catch((error) => {
    console.error('Server startup failed', error);
    process.exitCode = 1;
});