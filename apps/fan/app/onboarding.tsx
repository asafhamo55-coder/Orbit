import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';
import type { ActivationQr, Plan, PortEligibility } from '@orbit/domain';
import { Screen } from '@/components/Screen';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { SignalBars } from '@/components/SignalBars';
import { useTenant } from '@/providers/tenant';
import { services } from '@/lib/services';
import { useAsync } from '@/lib/use-async';

type Step = 'account' | 'verify' | 'plan' | 'port' | 'checkout' | 'esim' | 'done';

const FIELD = 'rounded-2xl border border-muted/30 bg-void px-4 py-3.5 text-ivory';

function fmt(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

/**
 * Two-audience, eSIM-only Day-1 onboarding: account → OTP verify → pick a flat
 * plan → bring-your-number (port-in) → checkout (flat price) → eSIM QR
 * activation. Everything mock, shaped after the real vendors (Twilio, Stripe,
 * SM-DP+).
 */
export default function Onboarding() {
  const { t } = useTranslation();
  const router = useRouter();
  const { tenant } = useTenant();
  const plans = useAsync(() => services.catalog.plans(tenant.id), [tenant.id]);

  const [step, setStep] = useState<Step>('account');
  const [busy, setBusy] = useState(false);
  const [destination, setDestination] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [code, setCode] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [msisdn, setMsisdn] = useState('');
  const [elig, setElig] = useState<PortEligibility | null>(null);
  const [qr, setQr] = useState<ActivationQr | null>(null);

  async function startSignup() {
    setBusy(true);
    const channel = destination.includes('@') ? 'email' : 'sms';
    const ch = await services.auth.startSignup({ channel, destination });
    setChallengeId(ch.id);
    setBusy(false);
    setStep('verify');
  }

  async function verify() {
    setBusy(true);
    const res = await services.auth.verifyOtp(challengeId, code);
    setBusy(false);
    if (res.ok) setStep('plan');
  }

  async function checkPort() {
    setBusy(true);
    setElig(await services.portability.checkEligibility(msisdn));
    setBusy(false);
  }

  async function checkout() {
    setBusy(true);
    const session = await services.checkout.createSession(tenant.id, plan!.id);
    await services.checkout.confirm(session.id, 'pm_mock_visa');
    const issued = await services.activation.issueEsim(tenant.id);
    setQr(issued);
    setBusy(false);
    setStep('esim');
  }

  return (
    <Screen>
      <View className="mb-6 flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-ivory">{tenant.displayName}</Text>
        <SignalBars color="#FF2E97" />
      </View>
      <StepDots step={step} />

      {step === 'account' ? (
        <View className="gap-4">
          <Text className="text-lg font-bold text-ivory">Create your account</Text>
          <Text className="text-sm text-muted">Email or phone — we'll send a code. No store, no paperwork.</Text>
          <TextInput
            value={destination}
            onChangeText={setDestination}
            placeholder="you@email.com or +1 555…"
            placeholderTextColor="#9A8CB8"
            autoCapitalize="none"
            className={FIELD}
          />
          <Button label="Send code" onPress={startSignup} loading={busy} disabled={destination.length < 5} />
        </View>
      ) : null}

      {step === 'verify' ? (
        <View className="gap-4">
          <Text className="text-lg font-bold text-ivory">Enter the 6-digit code</Text>
          <Text className="text-sm text-muted">Sent to {destination} (any 6 digits work in this demo).</Text>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="••••••"
            placeholderTextColor="#9A8CB8"
            keyboardType="number-pad"
            maxLength={6}
            className={`${FIELD} text-center text-2xl tracking-[8px]`}
          />
          <Button label="Verify" onPress={verify} loading={busy} disabled={code.length !== 6} />
        </View>
      ) : null}

      {step === 'plan' ? (
        <View className="gap-3">
          <Text className="text-lg font-bold text-ivory">Pick your plan</Text>
          <Text className="text-sm text-muted">One flat price. No overage, ever.</Text>
          {plans.data?.map((p) => (
            <View
              key={p.id}
              className={`rounded-2xl border p-4 ${plan?.id === p.id ? 'border-magenta bg-panel/80' : 'border-muted/20'}`}
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-bold text-ivory">{p.name}</Text>
                <Text className="text-xl font-bold text-ivory">{fmt(p.priceMonthly, p.currency)}<Text className="text-xs text-muted">/mo</Text></Text>
              </View>
              <Text className="mt-1 text-xs text-muted">
                {p.allowances.dataGb === 'unlimited' ? '∞ data' : `${p.allowances.dataGb}GB`} · unlimited talk & text
              </Text>
              <View className="mt-3">
                <Button label={plan?.id === p.id ? 'Selected' : 'Choose'} variant={plan?.id === p.id ? 'primary' : 'outline'} onPress={() => setPlan(p)} />
              </View>
            </View>
          ))}
          <Button label="Continue" onPress={() => setStep('port')} disabled={!plan} />
        </View>
      ) : null}

      {step === 'port' ? (
        <View className="gap-4">
          <Text className="text-lg font-bold text-ivory">Bring your number?</Text>
          <Text className="text-sm text-muted">Keep your number and your phone. eSIM — nothing to ship.</Text>
          <TextInput
            value={msisdn}
            onChangeText={setMsisdn}
            placeholder="+1 555 010 0000"
            placeholderTextColor="#9A8CB8"
            className={FIELD}
          />
          {elig ? (
            <View className="rounded-2xl border border-cyan/30 bg-cyan/10 p-3">
              <Pill tone="ok">{elig.eligible ? 'eligible' : 'not eligible'}</Pill>
              <Text className="mt-1 text-sm text-ivory">Current carrier: {elig.currentCarrier}</Text>
            </View>
          ) : (
            <Button label="Check my number" variant="outline" onPress={checkPort} loading={busy} disabled={msisdn.length < 6} />
          )}
          <Button label={elig ? 'Port this number & continue' : 'Get a new number instead'} onPress={() => setStep('checkout')} />
        </View>
      ) : null}

      {step === 'checkout' ? (
        <View className="gap-4">
          <Text className="text-lg font-bold text-ivory">Checkout</Text>
          <View className="rounded-2xl border border-muted/20 bg-panel/80 p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-ivory">{plan?.name}</Text>
              <Text className="font-bold text-ivory">{plan ? fmt(plan.priceMonthly, plan.currency) : ''}/mo</Text>
            </View>
            <View className="mt-2 flex-row gap-2">
              <Pill tone="ok">flat price</Pill>
              <Pill tone="muted">cancel anytime</Pill>
            </View>
          </View>
          <View className="rounded-2xl border border-muted/20 p-4">
            <Text className="text-xs uppercase text-muted">Payment method</Text>
            <Text className="mt-1 text-ivory">Visa •••• 4242 (demo)</Text>
          </View>
          <Button label={`Pay ${plan ? fmt(plan.priceMonthly, plan.currency) : ''} & activate`} onPress={checkout} loading={busy} />
        </View>
      ) : null}

      {step === 'esim' && qr ? (
        <View className="items-center gap-4">
          <Text className="text-lg font-bold text-ivory">Activate your eSIM</Text>
          <Text className="text-center text-sm text-muted">Scan to install over the air — done in minutes.</Text>
          <View className="rounded-3xl bg-ivory p-5">
            <QRCode value={qr.lpaString} size={200} backgroundColor="#F2ECFF" color="#0B0614" />
          </View>
          <Text className="text-center font-mono text-[11px] text-muted">{qr.lpaString}</Text>
          <Button label="I've activated — enter the app" onPress={() => setStep('done')} />
        </View>
      ) : null}

      {step === 'done' ? (
        <View className="items-center gap-4 py-6">
          <SignalBars color="#18E0FF" />
          <Text className="text-center text-2xl font-bold text-ivory">You're in. Welcome to {tenant.artist.name}.</Text>
          <Text className="text-center text-sm text-muted">{tenant.artist.tagline}</Text>
          <Button label="Open my member card" onPress={() => router.replace('/(tabs)')} />
        </View>
      ) : null}
    </Screen>
  );
}

const STEPS: Step[] = ['account', 'verify', 'plan', 'port', 'checkout', 'esim', 'done'];
function StepDots({ step }: { step: Step }) {
  const idx = STEPS.indexOf(step);
  return (
    <View className="mb-6 flex-row gap-1.5">
      {STEPS.map((s, i) => (
        <View key={s} className={`h-1.5 flex-1 rounded-full ${i <= idx ? 'bg-magenta' : 'bg-muted/25'}`} />
      ))}
    </View>
  );
}
