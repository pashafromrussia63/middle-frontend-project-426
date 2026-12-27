import { makeApi, Zodios, type ZodiosOptions } from "@zodios/core";
import { z } from "zod";

const HealthResponse = z.object({ status: z.string() }).passthrough();
const ApiError = z
  .object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string()).optional(),
  })
  .passthrough();

export const schemas = {
  HealthResponse,
  ApiError,
};

const endpoints = makeApi([
  {
    method: "get",
    path: "/api/health",
    alias: "health",
    requestFormat: "json",
    response: z.object({ status: z.string() }).passthrough(),
    errors: [
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
]);

export const api = new Zodios(endpoints);

export function createApiClient(baseUrl: string, options?: ZodiosOptions) {
  return new Zodios(baseUrl, endpoints, options);
}
