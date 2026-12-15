import "dotenv/config";
import app from "./app.js";

const startServer = async () => {
    const PORT = process.env.PORT;

    const server = app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running in port ${PORT}`);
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