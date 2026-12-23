import { z } from 'zod';

const urlSchema = z
    .string()
    .url()
    .transform((url) => url.replace(/\/$/, ''));

// z.coerce.boolean() turns the string "false" into true, so parse env booleans explicitly.
const envBoolean = (defaultValue: boolean) =>
    z
        .enum(['true', 'false', '1', '0', 'yes', 'no'])
        .optional()
        .transform((v) =>
            v === undefined ? defaultValue : ['true', '1', 'yes'].includes(v),
        );

const csvList = z
    .string()
    .optional()
    .transform((v) =>
        (v ?? '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
    );

const configSchema = z.object({
    papra: z.object({
        apiUrl: urlSchema,
        apiKey: z.string().min(1),
        orgId: z.string().min(1),
    }),
    ocr: z.object({
        apiUrl: urlSchema,
        apiKey: z.string().min(1),
        model: z.string().default('mistralai/mistral-large-2512'),
        concurrency: z.coerce.number().int().positive().max(50).default(3),
        imageScale: z.coerce.number().positive().max(10).default(2),
        pollIntervalSeconds: z.coerce.number().int().positive().default(60),
        processExisting: envBoolean(true),
        extractName: envBoolean(true),
        extractDate: envBoolean(true),
        extractTags: envBoolean(true),
        nameFormat: z.string().default('{sender} — {type} {detail}'),
        // OpenRouter provider routing (sent as the `provider` request field)
        providerOnly: csvList,
        zdr: envBoolean(false),
        maxRetries: z.coerce.number().int().min(0).max(10).default(4),
    }),
    apiPort: z.coerce.number().int().positive().default(7777),
    dataDir: z.string().default('./data'),
    logLevel: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
});

export type Config = z.infer<typeof configSchema>;

export function loadConfig(): Config {
    return configSchema.parse({
        papra: {
            apiUrl: process.env.PAPRA_API_URL,
            apiKey: process.env.PAPRA_API_KEY,
            orgId: process.env.PAPRA_ORG_ID,
        },
        ocr: {
            apiUrl: process.env.OCR_API_URL,
            apiKey: process.env.OCR_API_KEY,
            model: process.env.OCR_MODEL,
            concurrency: process.env.OCR_CONCURRENCY,
            imageScale: process.env.OCR_IMAGE_SCALE,
            pollIntervalSeconds: process.env.OCR_POLL_INTERVAL_SECONDS,
            processExisting: process.env.OCR_PROCESS_EXISTING,
            extractName: process.env.OCR_EXTRACT_NAME,
            extractDate: process.env.OCR_EXTRACT_DATE,
            extractTags: process.env.OCR_EXTRACT_TAGS,
            nameFormat: process.env.OCR_NAME_FORMAT,
            providerOnly: process.env.OCR_PROVIDER_ONLY,
            zdr: process.env.OCR_ZDR,
            maxRetries: process.env.OCR_MAX_RETRIES,
        },
        apiPort: process.env.API_PORT,
        dataDir: process.env.DATA_DIR,
        logLevel: process.env.LOG_LEVEL,
    });
}
