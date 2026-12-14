import { io, Socket } from 'socket.io-client';
import { supabase } from './supabase';

export async function connectSocket(): Promise<Socket> {
  const { data } = await supabase.auth.getSession();
  return io(process.env.NEXT_PUBLIC_API_URL!, {
    auth: { token: data.session?.access_token },
    reconnection: true,
  });
}