import { z } from "zod";
import { insertClaimSchema, claims } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  claims: {
    list: {
      method: "GET" as const,
      path: "/api/claims",
      responses: {
        200: z.array(z.custom<typeof claims.$inferSelect>()),
      },
    },
    // Specialized endpoints as requested
    processText: {
      method: "POST" as const,
      path: "/api/claims/text",
      input: z.object({
        text: z.string().min(1),
      }),
      responses: {
        200: z.custom<typeof claims.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    processVoice: {
      method: "POST" as const,
      path: "/api/claims/voice",
      // input will be FormData (handled in implementation), schema validates fields
      input: z.any(), 
      responses: {
        200: z.custom<typeof claims.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    processImage: {
      method: "POST" as const,
      path: "/api/claims/image",
      // input will be FormData
      input: z.any(),
      responses: {
        200: z.custom<typeof claims.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
