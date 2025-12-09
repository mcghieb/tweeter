import { AuthenticatedRequest } from "tweeter-shared";
import { AuthService } from "../../model/service/AuthService";

function handleError(error: unknown): never {
  const errorMessage = error instanceof Error ? error.message : String(error);
  if (errorMessage.startsWith('[')) {
    throw new Error(errorMessage);
  }
  throw new Error('[InternalServerError] ' + errorMessage);
}

export function authenticatedLambda<TRequest extends AuthenticatedRequest, TResponse>(
  handler: (request: TRequest) => Promise<TResponse>
): (request: TRequest) => Promise<TResponse> {
  return async (request: TRequest): Promise<TResponse> => {
    try {
      const authService = new AuthService();
      await authService.checkAuthentication(request.token);
      return await handler(request);
    } catch (error) {
      handleError(error);
    }
  };
}

export function lambda<TRequest, TResponse>(
  handler: (request: TRequest) => Promise<TResponse>
): (request: TRequest) => Promise<TResponse> {
  return async (request: TRequest): Promise<TResponse> => {
    try {
      return await handler(request);
    } catch (error) {
      handleError(error);
    }
  };
}

export function authenticatedLambdaWithAlias<TRequest extends AuthenticatedRequest, TResponse>(
  handler: (request: TRequest, currentUserAlias: string) => Promise<TResponse>
): (request: TRequest) => Promise<TResponse> {
  return async (request: TRequest): Promise<TResponse> => {
    try {
      const authService = new AuthService();
      await authService.checkAuthentication(request.token);
      const currentUserAlias = await authService.getAlias(request.token);
      return await handler(request, currentUserAlias);
    } catch (error) {
      handleError(error);
    }
  };
}
