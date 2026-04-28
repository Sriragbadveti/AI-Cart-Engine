const Redis = require("ioredis");

const redis = new Redis({
    host:process.env.REDIS_HOST,
    port:process.env.REDIS_PORT,
    password:process.env.REDIS_PASSWORD,
    retryStrategy: () => null
})

redis.on("connect" , ()=>{
    console.log("Redis has been connected successfully");
})
redis.on("error", (error) => {
    console.error("Redis connection error:", error.message);
});

module.exports = redis;