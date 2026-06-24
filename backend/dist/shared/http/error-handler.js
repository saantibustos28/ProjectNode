"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const app_error_1 = require("../errors/app-error");
const errorHandler = (error, _req, res, _next) => {
    if (error instanceof app_error_1.AppError) {
        return res.status(error.statusCode).json({
            error: {
                code: error.code,
                message: error.message,
            },
        });
    }
    if (error instanceof zod_1.ZodError) {
        return res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Invalid request payload",
                details: error.flatten(),
            },
        });
    }
    console.error(error);
    return res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "Unexpected server error",
        },
    });
};
exports.errorHandler = errorHandler;
