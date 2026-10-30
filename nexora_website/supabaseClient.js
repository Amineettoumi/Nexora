const supabaseLibrary = window.supabase;
const config = window.NEXORA_SUPABASE_CONFIG;

if (!supabaseLibrary || !config?.url || !config?.anonKey) {
  console.error("Supabase configuration is missing.");
} else {
  window.supabaseClient = supabaseLibrary.createClient(config.url, config.anonKey);
}
