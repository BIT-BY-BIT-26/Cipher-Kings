'use client';

import { useRouter } from 'next/navigation';
import { WalletAuthModal } from '@/app/components/wallet-auth-modal';

export default function AuthPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <WalletAuthModal
        open={true}
        onClose={() => router.push('/')}
        onSuccess={() => router.push('/dashboard')}
      />
    </div>
  );
}
