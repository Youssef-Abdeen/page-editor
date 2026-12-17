import { useState } from 'react';
import type { StripeProduct } from '@/types/api';
import { isValidAmount, resolveAmount } from '@/modules/donations/model/amount';
import {
  campaignFrequencyLabel,
  campaignPrice,
  initialCampaignInterval,
  isCampaignEmailValid,
} from '@/modules/donations/model/checkout';

/** The donation widget's state and the values derived from it. */
export function useCampaignDonation(id: string, product: StripeProduct | null) {
  // The platform reads the signed-in user here. The demo has no accounts: every visitor is a guest.
  const user = null as { email: string } | null;

  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [checkoutFailed, setCheckoutFailed] = useState(false);
  const [checkoutAttempt, setCheckoutAttempt] = useState(0);
  const [guestEmail, setGuestEmail] = useState('');
  const [guestMode, setGuestMode] = useState<'prompt' | 'guest'>('prompt');
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot-password' | 'verify-email' | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [donationMode, setDonationMode] = useState<'payment' | 'subscription'>('payment');
  const [donationInterval, setDonationInterval] = useState<'month' | 'week' | 'year'>('month');

  // The donor's mode and interval start from the product once per campaign; a refetch keeps their pick.
  const [seededFor, setSeededFor] = useState<string | null>(null);
  if (product && seededFor !== id) {
    setSeededFor(id);
    setDonationMode(product.mode);
    setDonationInterval((current) => initialCampaignInterval(product.interval, current));
  }

  const resolvedAmount = resolveAmount(customAmount, selectedAmount);
  const amountValid = isValidAmount(resolvedAmount);
  const emailValid = isCampaignEmailValid(!!user, guestMode, guestEmail);
  const canProceed = amountValid && emailValid;

  const donorEmail = user?.email ?? guestEmail;
  const isRecurring = donationMode === 'subscription';
  const freqLabel = campaignFrequencyLabel(donationMode, donationInterval);

  const customPrice = campaignPrice(product, resolvedAmount, donationMode, donationInterval);

  return {
    user,
    selectedAmount, setSelectedAmount,
    customAmount, setCustomAmount,
    checkoutFailed, setCheckoutFailed,
    checkoutAttempt, setCheckoutAttempt,
    guestEmail, setGuestEmail,
    guestMode, setGuestMode,
    authMode, setAuthMode,
    registeredEmail, setRegisteredEmail,
    showCheckout, setShowCheckout,
    donationMode, setDonationMode,
    donationInterval, setDonationInterval,
    resolvedAmount, amountValid, canProceed,
    donorEmail, isRecurring, freqLabel, customPrice,
  };
}

export type CampaignDonation = ReturnType<typeof useCampaignDonation>;
