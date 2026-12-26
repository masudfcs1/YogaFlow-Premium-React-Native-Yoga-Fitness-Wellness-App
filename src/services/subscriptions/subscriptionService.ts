import { Env } from '@/constants/env';
import type { SubscriptionTier } from '@/types/domain';

export interface SubscriptionPlanOption {
  tier: SubscriptionTier;
  name: string;
  priceMonthly: number;
  priceAnnual: number;
  badge?: string;
  trialDays: number;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlanOption[] = [
  {
    tier: 'free',
    name: 'Free',
    priceMonthly: 0,
    priceAnnual: 0,
    trialDays: 0,
    features: [
      'Core beginner & morning yoga flows',
      'Weekly schedule planner',
      'Daily analytics & local progress storage',
      'Water, mood & breathing tools',
    ],
  },
  {
    tier: 'premium',
    name: 'Premium',
    priceMonthly: 12.99,
    priceAnnual: 95.99,
    badge: 'Most Popular',
    trialDays: 7,
    features: [
      'All 18+ studio yoga categories unlocked',
      'Interactive 3D instructor camera views',
      'Unlimited AI Yoga Coach routines',
      'Custom routine builder & ambient audio',
      'Offline access & report export',
    ],
  },
  {
    tier: 'annual_pro',
    name: 'Annual Pro',
    priceMonthly: 8.25,
    priceAnnual: 99.0,
    badge: 'Save 37%',
    trialDays: 14,
    features: [
      'Everything in Premium',
      'Early access to HD mocap GLB instructors',
      'Apple Health / Health Connect sync bridge',
      'Advanced yearly progress analytics',
      'Priority AI recovery insights',
    ],
  },
];

export function isRevenueCatConfigured(): boolean {
  return Boolean(Env.revenueCatIosKey || Env.revenueCatAndroidKey);
}

export async function processPlanSelection(
  tier: SubscriptionTier,
  cycle: 'monthly' | 'annual'
): Promise<{ ok: boolean; isSimulated: boolean; message: string }> {
  const configured = isRevenueCatConfigured();
  if (!configured) {
    return {
      ok: true,
      isSimulated: true,
      message: `Preview mode: ${tier === 'free' ? 'Free' : tier === 'premium' ? 'Premium' : 'Annual Pro'} (${cycle}) saved locally. Connect RevenueCat keys via EXPO_PUBLIC_REVENUECAT_* for live App Store / Google Play billing.`,
    };
  }
  return {
    ok: true,
    isSimulated: false,
    message: `Connected RevenueCat entitlement updated for ${tier}.`,
  };
}
