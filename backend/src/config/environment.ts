/**
 * environment.ts — Typed environment variable validation
 *
 * Uses a simple manual approach (no additional deps) for clarity.
 * All required env vars are documented here.
 */

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    console.warn(`[ENV] ${key} is not set — using default`);
    return "";
  }
  return value;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  NODE_ENV: optional("NODE_ENV", "development"),
  PORT: parseInt(optional("PORT", "5000"), 10),

  JWT_SECRET: optional("JWT_SECRET", "dev-secret-change-in-production"),
  JWT_EXPIRES_IN: optional("JWT_EXPIRES_IN", "7d"),

  DATABASE_URL: optional("DATABASE_URL", ""),
  DB_HOST: optional("DB_HOST", "localhost"),
  DB_PORT: parseInt(optional("DB_PORT", "5432"), 10),
  DB_NAME: optional("DB_NAME", "wastewise_db"),
  DB_USER: optional("DB_USER", "postgres"),
  DB_PASSWORD: optional("DB_PASSWORD", ""),

  API_KEY: optional("API_KEY", "wastewise-demo-key"),

  MQTT_BROKER_URL: optional("MQTT_BROKER_URL", "mqtt://localhost:1883"),
  MQTT_USERNAME: optional("MQTT_USERNAME", ""),
  MQTT_PASSWORD: optional("MQTT_PASSWORD", ""),

  AI_SERVICE_URL: optional("AI_SERVICE_URL", "http://localhost:8000"),

  GSM_ENABLED: optional("GSM_ENABLED", "false") === "true",
  GSM_API_KEY: optional("GSM_API_KEY", ""),
  GSM_SENDER_ID: optional("GSM_SENDER_ID", "WASTEWISE"),

  FRONTEND_URL: optional("FRONTEND_URL", "http://localhost:5173"),

  SUPABASE_URL: optional("SUPABASE_URL", ""),
  SUPABASE_ANON_KEY: optional("SUPABASE_ANON_KEY", ""),
  AUTHORITY_SIGNUP_EMAILS: optional("AUTHORITY_SIGNUP_EMAILS", ""),
  ADMIN_SIGNUP_EMAILS: optional("ADMIN_SIGNUP_EMAILS", ""),

  // Google OAuth settings (optional)
  GOOGLE_CLIENT_ID: optional("GOOGLE_CLIENT_ID", ""),
  GOOGLE_CLIENT_SECRET: optional("GOOGLE_CLIENT_SECRET", ""),
  GOOGLE_REDIRECT_URI: optional("GOOGLE_REDIRECT_URI", ""),
} as const;

export type Env = typeof env;

// Log configuration on startup (never log secrets)
export function logEnvConfig(): void {
  console.log(`[ENV] NODE_ENV      = ${env.NODE_ENV}`);
  console.log(`[ENV] PORT          = ${env.PORT}`);
  console.log(`[ENV] DB_HOST       = ${env.DB_HOST}:${env.DB_PORT}/${env.DB_NAME}`);
  console.log(`[ENV] MQTT          = ${env.MQTT_BROKER_URL}`);
  console.log(`[ENV] AI_SERVICE    = ${env.AI_SERVICE_URL}`);
  console.log(`[ENV] GSM_ENABLED   = ${env.GSM_ENABLED}`);
  console.log(`[ENV] FRONTEND_URL  = ${env.FRONTEND_URL}`);
  console.log(`[ENV] SUPABASE      = ${env.SUPABASE_URL ? "configured" : "not configured"}`);
}
