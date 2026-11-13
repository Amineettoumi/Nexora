const supabaseLibrary = window.supabase;
const config = window.NEXORA_SUPABASE_CONFIG;
const supabaseurl = "https://pmpdtcvqujxelubtptks.supabase.co";
const anonKey = "sb_publishable_wgRRuhPXQfCY_vXmw2LhqQ_5KrRxmZN";
if (!supabaseLibrary || !config?.url || !config?.anonKey) {
  console.error("Supabase configuration is missing.");
} else {
  window.supabaseClient = supabaseLibrary.createClient(config.url, config.anonKey);
}
