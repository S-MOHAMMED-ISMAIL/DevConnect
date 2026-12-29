import { createServer } from 'node:http';
import { app } from './app.js';
import { config } from './config.js';
import { db } from './db.js';
import { setupSocket } from './realtime.js';
const server=createServer(app);
const io=setupSocket(server);
await db.$connect();
server.listen(config.PORT,'0.0.0.0',()=>console.log('DevConnect API listening on port '+config.PORT));
function stop(){io.close();server.close(()=>{void db.$disconnect().finally(()=>process.exit(0))})}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
