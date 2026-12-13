import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

function isErrorWithMessage(data: unknown): data is { message: string } {
  return (
    typeof data === 'object' &&
    data !== null &&
    'message' in data &&
    typeof (data as { message: unknown }).message === 'string'
  );
}

export function extractApiErrorMessage(
  error: FetchBaseQueryError | SerializedError | unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (isFetchBaseQueryError(error)) {
    if (error.status === 'FETCH_ERROR') {
      return 'Unable to reach the server. Please check your internet connection.';
    }
    if (error.status === 'TIMEOUT_ERROR') {
      return 'The request timed out. Please try again.';
    }
    if (isErrorWithMessage(error.data) && error.data.message.trim().length > 0) {
      return error.data.message;
    }
    if (typeof error.data === 'string' && error.data.trim().length > 0) {
      return error.data;
    }
    return fallback;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = (error as SerializedError).message;
    if (typeof msg === 'string' && msg.trim().length > 0) {
      return msg;
    }
  }

  return fallback;
}
