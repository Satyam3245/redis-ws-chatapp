import { createClient } from 'redis';

const config = {
    username: 'default',
    password: process.env.REDIS_PASSWORD,
    socket: {
        host: 'redis-10102.crce263.ap-south-1-1.ec2.cloud.redislabs.com',
        port: 10102
    }
};

export const pubClient = createClient(config);
export const subClient = createClient(config);

pubClient.on('error',(err)=>console.log(err))
subClient.on('error',(err)=>console.log(err))

export async function connectRedis(client:any){
    await pubClient.connect();
    await subClient.connect();
    console.log('redis is connected !')
}


