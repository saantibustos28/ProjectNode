"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logoutSchema = void 0;
const zod_1 = require("zod");
exports.logoutSchema = zod_1.z.object({
    refreshToken: zod_1.z.string().min(20),
});
