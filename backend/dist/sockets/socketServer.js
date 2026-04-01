"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeSocket = void 0;
const ws_1 = require("ws");
function initializeSocket(server) {
    const wss = new ws_1.WebSocketServer({ server });
    wss.on('connection', (ws) => {
        ws.send('Socket is Connected !');
        ws.on('message', (data, isBinary) => {
            const parsed = JSON.parse(data.toString());
            const { type, userId, msg, rommId } = parsed;
            if (type === 'join-room') {
            }
            if (type === 'send-msg') {
            }
        });
        ws.on('close', () => {
            console.log('Client Disconnect !');
        });
    });
}
exports.initializeSocket = initializeSocket;
