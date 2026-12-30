import "@typespec/http";
import "@typespec/openapi";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service
@info(#{
  title: "App API",
  version: "1.0.0",
})
namespace App;

model Money {
  amount: int32;
}

model ApiError {
  code: string;
  message: string;
  details?: Record<string>;
}

model HealthResponse {
  status: string;
}

@error
model ErrorResponse {
  ...ApiError;
  @statusCode statusCode: 500;
}

@error
model ValidationError {
  ...ApiError;
  @statusCode statusCode: 400;
}

@error
model UnauthorizedError {
  ...ApiError;
  @statusCode statusCode: 401;
}

@error
model ConflictError {
  ...ApiError;
  @statusCode statusCode: 409;
}

model User {
  id: string;
  email: string;
  createdAt: utcDateTime;
}

model SignupRequest {
  @format("email")
  email: string;

  @minLength(8)
  password: string;
}

model SigninRequest {
  @format("email")
  email: string;

  password: string;
}

model AuthResponse {
  user: User;
}

model OkResponse {
  ok: true;
}

model PromoProduct {
  id: int32;
  slug: string;
  name: string;
  price: int32;
}

model PromoBlock {
  id: int32;
  title: string;
  text: string;
  product: PromoProduct;
}

model PromoBlockList {
  items: PromoBlock[];
}

model OrderLineInput {
  productId: int32;
  quantity: int32;
}

model OrderInput {
  deliveryMethod: "delivery" | "pickup";
  recipientName: string;
  phone: string;
  address?: string;
  items: OrderLineInput[];
}

model OrderLine {
  productId: int32;
  name: string;
  price: int32;
  quantity: int32;
}

model Order {
  id: string;
  status: "paid";
  deliveryMethod: "delivery" | "pickup";
  recipientName: string;
  phone: string;
  address?: string;
  total: int32;
  createdAt: utcDateTime;
  lines: OrderLine[];
}

model OrderList {
  items: Order[];
}

model OrderProblem {
  productId: int32;
  reason: string;
}

model OrderError {
  code: "order_rejected";
  message: string;
  problems: OrderProblem[];
}

@route("/api/health")
@get
op health(): HealthResponse | ErrorResponse;

@route("/api/auth")
namespace Auth {
  @route("/signup")
  @post
  op signup(@body body: SignupRequest): AuthResponse | ValidationError | ConflictError | ErrorResponse;

  @route("/signin")
  @post
  op signin(@body body: SigninRequest): AuthResponse | ValidationError | UnauthorizedError | ErrorResponse;

  @route("/signout")
  @post
  op signout(): OkResponse | ErrorResponse;

  @route("/me")
  @get
  op me(): AuthResponse | UnauthorizedError | ErrorResponse;
}

@route("/api/promo-blocks")
@get
op promoBlocks(): PromoBlockList | ErrorResponse;

@route("/api/orders")
namespace Orders {
  @route("/")
  @post
  op create(
    @body body: OrderInput,
  ): Order | ValidationError | UnauthorizedError | ConflictError | ErrorResponse;

  @route("/")
  @get
  op list(): OrderList | UnauthorizedError | ErrorResponse;

  @route("/{id}")
  @get
  op get(@path id: string): Order | UnauthorizedError | ErrorResponse;
}