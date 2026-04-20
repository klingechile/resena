import { redirect } from 'next/navigation';
import { QrCard } from '@/components/admin/qr-card';
import { getCurrentBusiness } from '@/lib/data';

export default async function QrPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect('/admin/onboarding');
  return <QrCard token={business.qr_token} />;
}
