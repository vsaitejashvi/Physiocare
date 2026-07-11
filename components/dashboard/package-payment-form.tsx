'use client';

import React, { useState, useTransition } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { IndianRupee, CreditCard, Calendar, BadgePercent, CheckCircle2, ChevronRight, Info } from 'lucide-react';
import { recordPaymentAndPackage } from '@/app/actions/booking';

interface PackagePaymentFormProps {
  bookingId: string;
}

const SINGLE_SESSION_PRICE = 300;
const PACKAGE_RATE_PER_DAY = 250;

export default function PackagePaymentForm({ bookingId }: PackagePaymentFormProps) {
  const [isPending, startTransition] = useTransition();
  const [pkgType, setPkgType] = useState<'SINGLE' | 'PACKAGE'>('PACKAGE');
  const [customDays, setCustomDays] = useState<number>(10);
  const [paymentMode, setPaymentMode] = useState<'ONLINE' | 'CASH' | 'CARD' | 'OTHER'>('ONLINE');
  const [utr, setUtr] = useState<string>('');
  
  // Custom manual override for final billing amount
  const [overrideAmount, setOverrideAmount] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Price computations
  const totalDays = pkgType === 'SINGLE' ? 1 : customDays;
  
  // Package presets pricing, custom days pricing uses flat PACKAGE_RATE_PER_DAY
  let basePrice = SINGLE_SESSION_PRICE;
  if (pkgType === 'PACKAGE') {
    if (customDays === 10) basePrice = 2500;
    else if (customDays === 15) basePrice = 3500;
    else basePrice = customDays * PACKAGE_RATE_PER_DAY;
  }

  const normalCost = totalDays * SINGLE_SESSION_PRICE;
  const packagePrice = basePrice;
  const discountAmount = normalCost - packagePrice;
  const finalAmount = overrideAmount !== '' ? Number(overrideAmount) : packagePrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (pkgType === 'PACKAGE' && (customDays < 2 || isNaN(customDays))) {
      setErrorMsg('Please specify a valid package length of at least 2 days.');
      return;
    }

    if (paymentMode === 'ONLINE' && !utr.trim()) {
      setErrorMsg('Please fill in the UTR / Transaction Reference number for online payments.');
      return;
    }
    if (paymentMode === 'CARD' && !utr.trim()) {
      setErrorMsg('Please fill in the Card reference or last 4 digits.');
      return;
    }
    if (paymentMode === 'OTHER' && !utr.trim()) {
      setErrorMsg('Please specify custom details for this payment.');
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append('type', pkgType);
      formData.append('total_days', String(totalDays));
      formData.append('price', String(packagePrice));
      formData.append('amount', String(finalAmount));
      formData.append('mode', paymentMode);
      formData.append('utr_reference', paymentMode !== 'CASH' ? utr : '');

      const res = await recordPaymentAndPackage(bookingId, formData);
      if (!res.success) {
        setErrorMsg(res.message || 'Failed to record package details.');
      }
    });
  };

  return (
    <Card className="border-border shadow-lg overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 border-b border-border">
        <div className="flex items-center gap-2">
          <BadgePercent className="w-5 h-5 text-primary" />
          <CardTitle>Consultation & Treatment Billing</CardTitle>
        </div>
        <CardDescription>
          Record initial session completion and select the payment package details to generate follow-up dates.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Package Selection Option */}
          <div className="space-y-3">
            <Label className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">Treatment Plan Option</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Single Session Card */}
              <div 
                onClick={() => {
                  setPkgType('SINGLE');
                  setOverrideAmount('');
                }}
                className={`cursor-pointer rounded-xl border p-4 transition-all flex items-start gap-3 hover:border-primary/50 ${
                  pkgType === 'SINGLE' 
                    ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                    : 'border-border bg-card'
                }`}
              >
                <div className={`rounded-full p-1.5 shrink-0 mt-0.5 ${pkgType === 'SINGLE' ? 'bg-primary/20 text-primary' : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800'}`}>
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Single Session Consultation</p>
                  <p className="text-xs text-zinc-500">Pay-as-you-go standard visit. ₹300 per treatment session.</p>
                  <p className="font-semibold text-primary text-sm mt-1.5">₹300 / session</p>
                </div>
              </div>

              {/* Package Treatment Card */}
              <div 
                onClick={() => {
                  setPkgType('PACKAGE');
                  setOverrideAmount('');
                }}
                className={`cursor-pointer rounded-xl border p-4 transition-all flex items-start gap-3 hover:border-primary/50 ${
                  pkgType === 'PACKAGE' 
                    ? 'border-primary bg-primary/5 ring-1 ring-primary' 
                    : 'border-border bg-card'
                }`}
              >
                <div className={`rounded-full p-1.5 shrink-0 mt-0.5 ${pkgType === 'PACKAGE' ? 'bg-primary/20 text-primary' : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800'}`}>
                  <BadgePercent className="w-4 h-4" />
                </div>
                <div className="space-y-1 w-full">
                  <p className="font-bold text-sm text-zinc-900 dark:text-zinc-100">Multi-Session Package</p>
                  <p className="text-xs text-zinc-500">Discounted rate of ₹250/day. High-volume care programs.</p>
                  <p className="font-semibold text-primary text-sm mt-1.5">Starting at ₹250 / session</p>
                </div>
              </div>

            </div>
          </div>

          {/* Package Days Configurator */}
          {pkgType === 'PACKAGE' && (
            <div className="p-4 rounded-xl border border-border bg-primary/5 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <Label className="text-sm font-semibold text-zinc-800 dark:text-zinc-300">Package Duration (Days)</Label>
                  <p className="text-xs text-zinc-500">Choose a preset program or enter a custom day amount.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    type="button" 
                    variant={customDays === 10 ? 'default' : 'outline'}
                    size="sm"
                    className="h-8 rounded-lg"
                    onClick={() => { setCustomDays(10); setOverrideAmount(''); }}
                  >
                    10 Days (₹2,500)
                  </Button>
                  <Button 
                    type="button" 
                    variant={customDays === 15 ? 'default' : 'outline'}
                    size="sm"
                    className="h-8 rounded-lg"
                    onClick={() => { setCustomDays(15); setOverrideAmount(''); }}
                  >
                    15 Days (₹3,500)
                  </Button>
                  <div className="flex items-center gap-1 bg-background border border-border rounded-lg px-2 py-1 h-8 w-24">
                    <input
                      type="number"
                      min="2"
                      max="90"
                      value={customDays}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setCustomDays(isNaN(val) ? 0 : val);
                        setOverrideAmount('');
                      }}
                      className="w-full text-sm font-medium focus:outline-none bg-transparent text-foreground"
                    />
                    <span className="text-xs text-zinc-400 shrink-0">days</span>
                  </div>
                </div>
              </div>

              {/* Volume Discount Box */}
              {customDays > 0 && (
                <div className="grid grid-cols-3 gap-2 p-3 bg-card border border-border rounded-lg text-center divide-x divide-border text-xs">
                  <div>
                    <p className="text-zinc-500">Regular Cost</p>
                    <p className="font-semibold text-zinc-555 line-through">₹{normalCost}</p>
                  </div>
                  <div>
                    <p className="text-zinc-550">Package Cost</p>
                    <p className="font-bold text-primary">₹{packagePrice}</p>
                  </div>
                  <div>
                    <p className="text-zinc-550">Saved Discount</p>
                    <p className="font-bold text-secondary flex items-center justify-center gap-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ₹{discountAmount} ({Math.round((discountAmount / normalCost) * 100)}%)
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Payment Capture Fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-zinc-100 dark:border-zinc-900 pt-5">
            
            {/* Amount Paid (Pre-filled, editable) */}
            <div className="space-y-1.5">
              <Label htmlFor="amount" className="flex items-center gap-1 text-sm font-semibold">
                <IndianRupee className="w-3.5 h-3.5 text-zinc-450" />
                Amount Received (₹)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-zinc-400 text-sm">₹</span>
                <Input
                  id="amount"
                  type="number"
                  placeholder={String(packagePrice)}
                  value={overrideAmount}
                  onChange={(e) => setOverrideAmount(e.target.value)}
                  className="pl-7 h-10"
                />
              </div>
              <p className="text-[10px] text-zinc-450 flex items-center gap-1">
                <Info className="w-3 h-3 text-zinc-400" />
                Leave blank to charge default calculated rate.
              </p>
            </div>

            {/* Payment Mode */}
            <div className="space-y-1.5">
              <Label className="flex items-center gap-1 text-sm font-semibold">
                <CreditCard className="w-3.5 h-3.5 text-zinc-450" />
                Payment Mode
              </Label>
              <div className="grid grid-cols-4 gap-1 p-1 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg h-10">
                <button
                  type="button"
                  onClick={() => { setPaymentMode('ONLINE'); setUtr(''); setErrorMsg(null); }}
                  className={`text-[10px] sm:text-xs font-semibold rounded-md transition-all ${
                    paymentMode === 'ONLINE' 
                      ? 'bg-card text-primary shadow-sm border border-border' 
                      : 'text-zinc-555'
                  }`}
                >
                  Online
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentMode('CASH'); setUtr(''); setErrorMsg(null); }}
                  className={`text-[10px] sm:text-xs font-semibold rounded-md transition-all ${
                    paymentMode === 'CASH' 
                      ? 'bg-card text-primary shadow-sm border border-border' 
                      : 'text-zinc-555'
                  }`}
                >
                  Cash
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentMode('CARD'); setUtr(''); setErrorMsg(null); }}
                  className={`text-[10px] sm:text-xs font-semibold rounded-md transition-all ${
                    paymentMode === 'CARD' 
                      ? 'bg-card text-primary shadow-sm border border-border' 
                      : 'text-zinc-555'
                  }`}
                >
                  Card
                </button>
                <button
                  type="button"
                  onClick={() => { setPaymentMode('OTHER'); setUtr(''); setErrorMsg(null); }}
                  className={`text-[10px] sm:text-xs font-semibold rounded-md transition-all ${
                    paymentMode === 'OTHER' 
                      ? 'bg-card text-primary shadow-sm border border-border' 
                      : 'text-zinc-555'
                  }`}
                >
                  Other
                </button>
              </div>
            </div>

            {/* Dynamic reference box */}
            <div className="space-y-1.5">
              <Label htmlFor="utr" className="text-sm font-semibold">
                {paymentMode === 'ONLINE' && 'UTR / Ref Number'}
                {paymentMode === 'CARD' && 'Card Last 4 Digits / Ref'}
                {paymentMode === 'OTHER' && 'Payment Details / Label'}
                {paymentMode === 'CASH' && 'Reference (Optional)'}
              </Label>
              <Input
                id="utr"
                type="text"
                placeholder={
                  paymentMode === 'ONLINE' ? 'e.g. 123456789012' :
                  paymentMode === 'CARD' ? 'e.g. 4321 or Ref: CARD' :
                  paymentMode === 'OTHER' ? 'e.g. coupon, check details...' :
                  'Not applicable for Cash'
                }
                disabled={paymentMode === 'CASH'}
                value={utr}
                onChange={(e) => setUtr(e.target.value)}
                className={`h-10 ${paymentMode === 'CASH' ? 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 text-zinc-400 cursor-not-allowed' : ''}`}
                required={paymentMode !== 'CASH'}
              />
            </div>

          </div>

          {errorMsg && (
            <div className="p-3 text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-450 border border-rose-200/50 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Form Action Submit */}
          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 text-white font-semibold shadow-md shadow-primary/10 h-11 cursor-pointer"
            disabled={isPending}
          >
            {isPending ? 'Saving Billing Info...' : 'Record Payment & Generate Follow-Ups'}
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>

        </form>
      </CardContent>
    </Card>
  );
}
