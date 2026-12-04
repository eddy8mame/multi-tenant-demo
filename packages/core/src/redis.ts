import { Redis } from '@upstash/redis';
import { z } from 'zod';

const env = z
  .object({
    KV_REST_API_URL: z.url(),
    KV_REST_API_TOKEN: z.string().min(1),
  })
  .parse(process.env);

export const redis = new Redis({
  url: env.KV_REST_API_URL,
  token: env.KV_REST_API_TOKEN,
});
