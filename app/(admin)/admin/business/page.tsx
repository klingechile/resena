import { redirect } from 'next/navigation';
import { BusinessForm } from '@/components/admin/business-form';
import { getCurrentBusiness } from '@/lib/data';

export default async function BusinessPage() {
  const business = await getCurrentBusiness();
  if (!business) redirect('/admin/onboarding');
  return <BusinessForm business={business} />;
}
