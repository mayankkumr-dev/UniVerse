import { supabase } from "./supabase";

/**
 * Fetch the user's public IP address using a free API.
 * Falls back gracefully if the API is unreachable.
 */
export async function getPublicIP(): Promise<string | null> {
  try {
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.ip ?? null;
  } catch {
    return null;
  }
}

/**
 * Log an IP address event (signup or login) for a user.
 */
export async function logIPEvent(
  userId: string,
  eventType: "signup" | "login"
): Promise<void> {
  const ip = await getPublicIP();
  if (!ip) return;

  try {
    await supabase.from("ip_logs").insert({
      user_id: userId,
      ip_address: ip,
      event_type: eventType,
      user_agent: navigator.userAgent,
    });
  } catch (err) {
    console.error("Failed to log IP:", err);
  }
}

/**
 * Check if the current user's IP is banned.
 * Returns the banned record if found, null otherwise.
 */
export async function checkIPBanned(): Promise<boolean> {
  const ip = await getPublicIP();
  if (!ip) return false;

  try {
    const { data } = await supabase
      .from("banned_ips")
      .select("id")
      .eq("ip_address", ip)
      .limit(1);
    return (data && data.length > 0) ?? false;
  } catch {
    return false;
  }
}
