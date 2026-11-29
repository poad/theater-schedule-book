import { createClient } from '@neon/neon-js/supabase';

const authUrl = import.meta.env.VITE_NEON_AUTH_URL?.trim();
const dataApiUrl = import.meta.env.VITE_NEON_DATA_API_URL?.trim();

if (!authUrl || !dataApiUrl) {
  throw new Error('Set both VITE_NEON_AUTH_URL and VITE_NEON_DATA_API_URL.');
}

export const neon = createClient({
  auth: { url: authUrl },
  dataApi: { url: dataApiUrl },
});
export default neon;
