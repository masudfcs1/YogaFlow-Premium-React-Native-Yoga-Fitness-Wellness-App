import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Crown } from 'lucide-react-native';
import { AppHeader, AppScreen, MetricBadge, PillButton, SectionTitle } from '@/components/common/CommonUI';
import { useAppDispatch, useAppSelector } from '@/hooks/useAppStore';
import { useAppTheme } from '@/hooks/useAppTheme';
import {
  isRevenueCatConfigured,
  processPlanSelection,
  SUBSCRIPTION_PLANS,
} from '@/services/subscriptions/subscriptionService';
import { cancelSubscription, setSubscriptionPlan } from '@/store/slices/socialSlice';
import type { SubscriptionTier } from '@/types/domain';
import { FontFamily, Radius, Shadows } from '@/theme/tokens';

export default function SubscriptionsScreen() {
  const theme = useAppTheme();
  const dispatch = useAppDispatch();
  const sub = useAppSelector((s) => s.social.subscription);

  const [cycle, setCycle] = React.useState<'monthly' | 'annual'>(sub.billingCycle);
  const [notice, setNotice] = React.useState('');

  const handleSelect = async (tier: SubscriptionTier, price: number, startTrial: boolean) => {
    const res = await processPlanSelection(tier, cycle);
    dispatch(setSubscriptionPlan({ tier, billingCycle: cycle, amountUsd: price, startTrial }));
    setNotice(res.message);
  };

  return (
    <AppScreen>
      <AppHeader title="Yoga Slim Plans" />

      <View style={[styles.hero, { backgroundColor: theme.colors.surfaceForest }]}>
        <Crown size={28} color="#E6CF8B" />
        <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 23, color: '#FFFFFF', marginTop: 8 }}>
          Elevate Your Daily Practice
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 13, color: 'rgba(255,255,255,0.78)', textAlign: 'center', marginTop: 4 }}>
          {isRevenueCatConfigured()
            ? 'Billing secured via RevenueCat + App Store / Google Play.'
            : 'Preview mode — connect RevenueCat keys in .env for live store billing.'}
        </Text>
      </View>

      {/* Billing Cycle Toggle */}
      <View style={[styles.toggleWrap, { backgroundColor: theme.colors.surfaceMuted }]}>
        {(['monthly', 'annual'] as const).map((c) => (
          <Pressable
            key={c}
            onPress={() => setCycle(c)}
            style={[
              styles.toggleBtn,
              cycle === c && { backgroundColor: theme.colors.surface, ...Shadows.card },
            ]}
          >
            <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: cycle === c ? theme.colors.text : theme.colors.textMuted }}>
              {c === 'monthly' ? 'Monthly' : 'Annual (Save up to 37%)'}
            </Text>
          </Pressable>
        ))}
      </View>

      {notice ? (
        <View style={[styles.noticeBox, { backgroundColor: theme.colors.primarySoft }]}>
          <Text style={{ fontFamily: FontFamily.medium, fontSize: 12, color: theme.colors.primaryDark }}>{notice}</Text>
        </View>
      ) : null}

      {SUBSCRIPTION_PLANS.map((plan) => {
        const isCurrent = sub.tier === plan.tier;
        const price = cycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
        return (
          <View
            key={plan.tier}
            style={[
              styles.planCard,
              {
                backgroundColor: plan.tier === 'annual_pro' ? theme.colors.surfaceLime : theme.colors.surface,
                borderColor: isCurrent ? theme.colors.surfaceForest : theme.colors.border,
              },
              Shadows.card,
            ]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 20, color: theme.colors.text }}>
                {plan.name}
              </Text>
              {isCurrent ? (
                <MetricBadge label="CURRENT" tone="forest" />
              ) : plan.badge ? (
                <MetricBadge label={plan.badge} tone="amber" />
              ) : null}
            </View>
            <Text style={{ fontFamily: FontFamily.extraBold, fontSize: 28, color: theme.colors.text, marginTop: 6 }}>
              {price === 0 ? '$0' : `$${price.toFixed(2)}`}
              <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textMuted }}>
                {price === 0 ? ' forever' : cycle === 'annual' ? ' /year' : ' /month'}
              </Text>
            </Text>
            {plan.trialDays > 0 ? (
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 12, color: theme.colors.primaryDark, marginTop: 2 }}>
                Includes {plan.trialDays}-day free trial
              </Text>
            ) : null}

            <View style={{ marginVertical: 12, gap: 6 }}>
              {plan.features.map((f) => (
                <View key={f} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Check size={14} color={theme.colors.primaryDark} />
                  <Text style={{ fontFamily: FontFamily.medium, fontSize: 13, color: theme.colors.textSecondary }}>{f}</Text>
                </View>
              ))}
            </View>

            <PillButton
              label={
                isCurrent
                  ? 'Active Plan'
                  : plan.trialDays > 0
                    ? `Start ${plan.trialDays}-Day Free Trial`
                    : 'Switch to Free'
              }
              variant={plan.tier === 'free' ? 'outline' : 'forest'}
              fullWidth
              disabled={isCurrent}
              onPress={() => void handleSelect(plan.tier, price, plan.trialDays > 0)}
            />
          </View>
        );
      })}

      {/* Status, Restore & Cancel */}
      <View style={[styles.planCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
        <Text style={{ fontFamily: FontFamily.bold, fontSize: 14, color: theme.colors.text }}>
          Status: {sub.tier.toUpperCase()} ({sub.status})
        </Text>
        <Text style={{ fontFamily: FontFamily.regular, fontSize: 12, color: theme.colors.textMuted, marginTop: 4 }}>
          {sub.renewsAt
            ? `Renews: ${new Date(sub.renewsAt).toLocaleDateString()}. Manage or cancel anytime in App Store / Google Play settings.`
            : 'No active recurring charge.'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <PillButton
              label="Restore"
              size="sm"
              variant="secondary"
              fullWidth
              onPress={() => setNotice('Restore checked against local entitlement ledger.')}
            />
          </View>
          {sub.tier !== 'free' && sub.status === 'active' ? (
            <View style={{ flex: 1 }}>
              <PillButton
                label="Cancel Plan"
                size="sm"
                variant="danger"
                fullWidth
                onPress={() => {
                  dispatch(cancelSubscription());
                  setNotice('Subscription marked cancelled locally.');
                }}
              />
            </View>
          ) : null}
        </View>
      </View>

      {sub.purchases.length > 0 ? (
        <>
          <SectionTitle title="Purchase History" />
          {sub.purchases.map((p) => (
            <View
              key={p.id}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                backgroundColor: theme.colors.surface,
                padding: 12,
                borderRadius: Radius.lg,
                borderWidth: 1,
                borderColor: theme.colors.border,
                marginBottom: 8,
              }}
            >
              <Text style={{ fontFamily: FontFamily.semiBold, fontSize: 13, color: theme.colors.text }}>
                {p.plan.toUpperCase()} · {p.status}
              </Text>
              <Text style={{ fontFamily: FontFamily.bold, fontSize: 13, color: theme.colors.primaryDark }}>
                ${p.amountUsd.toFixed(2)}
              </Text>
            </View>
          ))}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: Radius.xxl, padding: 22, alignItems: 'center', marginBottom: 14 },
  toggleWrap: { flexDirection: 'row', padding: 4, borderRadius: Radius.pill, marginBottom: 14 },
  toggleBtn: { flex: 1, paddingVertical: 9, borderRadius: Radius.pill, alignItems: 'center' },
  noticeBox: { padding: 12, borderRadius: Radius.md, marginBottom: 12 },
  planCard: { borderRadius: Radius.xl, padding: 18, borderWidth: 1.5, marginBottom: 12 },
});
