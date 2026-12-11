import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();
    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let error = "Internal Server Error";
    let message: string | string[] = "An unexpected error occurred.";

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const body = exception.getResponse();
      error = exception.name;
      if (typeof body === "string") {
        message = body;
      } else if (
        typeof body === "object" &&
        body !== null &&
        "message" in body
      ) {
        if ("error" in body && typeof body.error === "string")
          error = body.error;
        const detail = body.message;
        if (typeof detail === "string" || Array.isArray(detail))
          message = detail;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        statusCode = HttpStatus.CONFLICT;
        error = "Conflict";
        message = "A record with the same unique value already exists.";
      } else if (exception.code === "P2003") {
        statusCode = HttpStatus.BAD_REQUEST;
        error = "Bad Request";
        message = "A referenced record does not exist.";
      } else if (exception.code === "P2025") {
        statusCode = HttpStatus.NOT_FOUND;
        error = "Not Found";
        message = "The requested record was not found.";
      } else {
        this.logger.error("Unhandled Prisma request error.", exception);
      }
    } else {
      this.logger.error("Unhandled API exception.", exception);
    }

    response.status(statusCode).json({
      statusCode,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}
