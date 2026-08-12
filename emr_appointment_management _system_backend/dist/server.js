"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const app_1 = require("./app");
const env_1 = require("./config/env");
const logger_1 = require("./config/logger");
const PORT = env_1.env.PORT;
app_1.app.listen(PORT, '0.0.0.0', () => {
    logger_1.logger.info(`Server started and listening on http://0.0.0.0:${PORT}`);
    logger_1.logger.info(`API Base URL: http://0.0.0.0:${PORT}/api/v1`);
});
