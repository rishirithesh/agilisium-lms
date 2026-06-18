"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRequiredEnv = getRequiredEnv;
exports.getEnvFallback = getEnvFallback;
function getRequiredEnv(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. Set ${name} in your environment or .env.local before starting the server.`);
    }
    return value;
}
function getEnvFallback(name, fallbackNames) {
    const value = process.env[name] ?? fallbackNames.map((key) => process.env[key]).find((val) => !!val);
    if (!value) {
        throw new Error(`Missing required environment variable ${name}. Set ${name} or one of ${fallbackNames.join(', ')}.`);
    }
    return value;
}
