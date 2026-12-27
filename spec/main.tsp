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

@route("/api/health")
@get
op health(): HealthResponse | ErrorResponse;