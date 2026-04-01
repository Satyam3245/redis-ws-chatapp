"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectRedis = void 0;
const redis_1 = require("redis");
const client = (0, redis_1.createClient)({
    username: 'default',
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: 'redis-10102.crce263.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 10102
    }
});
console.log(process.env.REDIS_PASSWORD);
client.on('error', (err) => console.log('Redis Client Error', err));
let isConnected = false;
function connectRedis(client) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!isConnected) {
            yield client.connect();
            isConnected = true;
            console.log('The redis is Connected !');
        }
    });
}
exports.connectRedis = connectRedis;
