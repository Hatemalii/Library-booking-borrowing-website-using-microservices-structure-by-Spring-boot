import { apiClient } from "./client";
import { jwtDecode } from "jwt-decode";

export interface AuthResponse {
  token: string;
  email: string;
  role: string;
}

export interface DecodedToken {
  sub: string;        // email
  role: string;
  userId: number;
  name?: string;
  exp: number;
}

export interface CurrentUser {
  id: number;
  email: string;
  name: string;
  role: "MEMBER" | "LIBRARIAN" | "ADMIN";
}

export function decodeToken(token: string): CurrentUser {
  const decoded = jwtDecode<DecodedToken>(token);
  return {
    id: decoded.userId,
    email: decoded.sub,
    name: decoded.name || decoded.sub.split("@")[0],
    role: decoded.role as CurrentUser["role"],
  };
}

export async function loginRequest(email: string, password: string): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>("/auth/login", { email, password });
  return res.data;
}

export async function registerRequest(
  firstName: string,
  lastName: string,
  email: string,
  password: string
): Promise<AuthResponse> {
  const res = await apiClient.post<AuthResponse>("/auth/register", { 
    firstName, 
    lastName, 
    email, 
    password 
  });
  return res.data;
}
