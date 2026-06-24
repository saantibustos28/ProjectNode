"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const adapter_pg_1 = require("@prisma/adapter-pg");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config({ quiet: true });
const connectionString = process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/real_estate_crm?schema=public";
const adapter = new adapter_pg_1.PrismaPg(connectionString);
exports.prisma = new client_1.PrismaClient({ adapter });
