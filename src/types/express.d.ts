export type UserRole = "ADMIN" | "INSTRUCTOR" | "STUDENT";

export interface AuthUser {
  userId: string;
  role: UserRole;
  email?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
