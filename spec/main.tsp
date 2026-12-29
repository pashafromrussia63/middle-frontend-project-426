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

@route("/api/health")
@get
op health(): HealthResponse | ErrorResponse;

@route("/api/auth")
namespace Auth {
  @route("/signup")
  @post
  op signup(
    @body body: SignupRequest,
  ): AuthResponse | ValidationError | ConflictError | ErrorResponse;

  @route("/signin")
  @post
  op signin(
    @body body: SigninRequest,
  ): AuthResponse | ValidationError | UnauthorizedError | ErrorResponse;

  @route("/signout")
  @post
  op signout(): OkResponse | ErrorResponse;

  @route("/me")
  @get
  op me(): AuthResponse | UnauthorizedError | ErrorResponse;
}

@route("/api/account")
@get
op account(): AuthResponse | UnauthorizedError | ErrorResponse;

model Category {
  id: string;
  slug: string;
  name: string;
}

model Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: int32;
  imageUrl: string | null;
  available: boolean;
  categoryId: string;
  categorySlug: string;
}

model CatalogResponse {
  items: Product[];
  total: int32;
  page: int32;
  pageSize: int32;
  totalPages: int32;
  categories: Category[];
}

@route("/api/catalog")
@get
op catalog(
  @query category?: string,
  @query priceMin?: int32,
  @query priceMax?: int32,
  @query available?: boolean,
  @query search?: string,
  @query page?: int32,
  @query pageSize?: int32,
): CatalogResponse | ValidationError | ErrorResponse;

@route("/api/categories")
@get
op categories(): Category[] | ErrorResponse;