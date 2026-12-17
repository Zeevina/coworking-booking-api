import { createClient } from "redis";
import { logger } from "./logger.js";

export const redis = process.env.REDIS_URL 
    ? createClient({
        url: process.env.REDIS_URL,
        disableOfflineQueue: true,
    }) : null;


if (redis) {
    redis.on("error", (err) => {
        logger.error(`Redis-fel: ${err.message || err.code}`);
    });

    redis.on("ready", () => {
        logger.info("Connected to Redis!");
    });

    redis.connect().catch((err) => {
        logger.error(`Kunde inte ansluta till Redis: ${err.message}`);
    });
} else {
    logger.info("REDIS_URL saknas: kör utan cache.");
}


// Hämta information från cache
export async function readCache(key) {
    if (!redis?.isReady) return null;

    try {
        const cached = await redis.get(key);

        return cached === null ? null : JSON.parse(cached);
    } catch (err) {
        logger.warn(`Kunde inte läsa cachen: ${err.message}`);
        return null;
    }
}

// Spara information i cache under ett antal sekunder
export async function writeCache(key, seconds, value) {
    if (!redis?.isReady) return;

    try {
        await redis.setEx(key, seconds, JSON.stringify(value));
    } catch (err) {
        logger.warn(`Kunde inte skriva till cachen: ${err.message}`);
    }
}

// Radera cachad information baserad på prefix
export async function clearCache(prefix) {
    if (!redis?.isReady) return;

    try {
        for await (const keys of redis.scanIterator({ MATCH: `${prefix}*`})) {
            if (keys.length > 0) await redis.del(keys);
        }
    } catch (err) {
        logger.warn(`Kunde inte tömma cachen: ${err.message}`);
    }
}