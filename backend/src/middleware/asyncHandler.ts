import { Request, Response, NextFunction } from "express";

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

// Express 4 does not catch rejected promises thrown inside async route handlers —
// an unhandled rejection (e.g. a Mongoose ValidationError) crashes the whole process
// instead of just failing the request. Wrapping every handler in this forwards the
// error to next() so the global error handler can turn it into a JSON response.
export const asyncHandler = (fn: AsyncRouteHandler) =>
  (req: Request, res: Response, next: NextFunction): void => {
    fn(req, res, next).catch(next);
  };
