import { createClient } from '@/lib/supabase/server';

export async function getCurrentProfile() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return data;
}

export async function getCurrentBusiness() {
  const supabase = createClient();
  const profile = await getCurrentProfile();
  if (!profile) return null;

  let query = supabase.from('businesses').select('*');
  if (profile.role !== 'super_admin') {
    query = query.eq('id', profile.business_id);
  }

  const { data } = await query.limit(1).maybeSingle();
  return data;
}
