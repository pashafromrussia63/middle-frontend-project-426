import { makeApi, Zodios, type ZodiosOptions } from "@zodios/core";
import { z } from "zod";

const User = z
  .object({
    id: z.string(),
    email: z.string(),
    createdAt: z.string().datetime({ offset: true }),
  })
  .passthrough();
const AuthResponse = z.object({ user: User }).passthrough();
const ApiError = z
  .object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string()).optional(),
  })
  .passthrough();
const SigninRequest = z
  .object({ email: z.string().email(), password: z.string() })
  .passthrough();
const OkResponse = z.object({ ok: z.literal(true) }).passthrough();
const SignupRequest = z
  .object({ email: z.string().email(), password: z.string().min(8) })
  .passthrough();
const HealthResponse = z.object({ status: z.string() }).passthrough();
const OrderLineInput = z
  .object({ productId: z.number().int(), quantity: z.number().int() })
  .passthrough();
const OrderInput = z
  .object({
    deliveryMethod: z.enum(["delivery", "pickup"]),
    recipientName: z.string(),
    phone: z.string(),
    address: z.string().optional(),
    items: z.array(OrderLineInput),
  })
  .passthrough();
const OrderLine = z
  .object({
    productId: z.number().int(),
    name: z.string(),
    price: z.number().int(),
    quantity: z.number().int(),
  })
  .passthrough();
const Order = z
  .object({
    id: z.string(),
    status: z.literal("paid"),
    deliveryMethod: z.enum(["delivery", "pickup"]),
    recipientName: z.string(),
    phone: z.string(),
    address: z.string().optional(),
    total: z.number().int(),
    createdAt: z.string().datetime({ offset: true }),
    lines: z.array(OrderLine),
  })
  .passthrough();
const OrderList = z.object({ items: z.array(Order) }).passthrough();
const PromoProduct = z
  .object({
    id: z.number().int(),
    slug: z.string(),
    name: z.string(),
    price: z.number().int(),
  })
  .passthrough();
const PromoBlock = z
  .object({
    id: z.number().int(),
    title: z.string(),
    text: z.string(),
    product: PromoProduct,
  })
  .passthrough();
const PromoBlockList = z.object({ items: z.array(PromoBlock) }).passthrough();

export const schemas = {
  User,
  AuthResponse,
  ApiError,
  SigninRequest,
  OkResponse,
  SignupRequest,
  HealthResponse,
  OrderLineInput,
  OrderInput,
  OrderLine,
  Order,
  OrderList,
  PromoProduct,
  PromoBlock,
  PromoBlockList,
};

const endpoints = makeApi([
  {
    method: "get",
    path: "/api/auth/me",
    alias: "Auth_me",
    requestFormat: "json",
    response: AuthResponse,
    errors: [
      {
        status: 401,
        description: `Access is unauthorized.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "post",
    path: "/api/auth/signin",
    alias: "Auth_signin",
    requestFormat: "json",
    parameters: [
      {
        name: "body",
        type: "Body",
        schema: SigninRequest,
      },
    ],
    response: AuthResponse,
    errors: [
      {
        status: 400,
        description: `The server could not understand the request due to invalid syntax.`,
        schema: ApiError,
      },
      {
        status: 401,
        description: `Access is unauthorized.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "post",
    path: "/api/auth/signout",
    alias: "Auth_signout",
    requestFormat: "json",
    response: OkResponse,
    errors: [
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "post",
    path: "/api/auth/signup",
    alias: "Auth_signup",
    requestFormat: "json",
    parameters: [
      {
        name: "body",
        type: "Body",
        schema: SignupRequest,
      },
    ],
    response: AuthResponse,
    errors: [
      {
        status: 400,
        description: `The server could not understand the request due to invalid syntax.`,
        schema: ApiError,
      },
      {
        status: 409,
        description: `The request conflicts with the current state of the server.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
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
  {
    method: "post",
    path: "/api/orders/",
    alias: "Orders_create",
    requestFormat: "json",
    parameters: [
      {
        name: "body",
        type: "Body",
        schema: OrderInput,
      },
    ],
    response: Order,
    errors: [
      {
        status: 400,
        description: `The server could not understand the request due to invalid syntax.`,
        schema: ApiError,
      },
      {
        status: 401,
        description: `Access is unauthorized.`,
        schema: ApiError,
      },
      {
        status: 409,
        description: `The request conflicts with the current state of the server.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "get",
    path: "/api/orders/",
    alias: "Orders_list",
    requestFormat: "json",
    response: OrderList,
    errors: [
      {
        status: 401,
        description: `Access is unauthorized.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "get",
    path: "/api/orders/:id",
    alias: "Orders_get",
    requestFormat: "json",
    parameters: [
      {
        name: "id",
        type: "Path",
        schema: z.string(),
      },
    ],
    response: Order,
    errors: [
      {
        status: 401,
        description: `Access is unauthorized.`,
        schema: ApiError,
      },
      {
        status: 500,
        description: `Server error`,
        schema: ApiError,
      },
    ],
  },
  {
    method: "get",
    path: "/api/promo-blocks",
    alias: "promoBlocks",
    requestFormat: "json",
    response: PromoBlockList,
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
