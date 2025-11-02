// src/app/types/jwt-response.ts
export interface JwtResponse {
  token: string;
  type: string;
  email: string;
  role: string;
  id: number;
}
