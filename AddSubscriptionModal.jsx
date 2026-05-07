import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X } from 'lucide-react';
import { addMonths, addYears, format } from 'date-fns';

export default function AddSubscriptionModal({ user, existingSub, onClose, onSaved }) {
  const today = new Date();

  const planDurations = { monthly: 1, quarterly: 3, annual: 12 };

  const [plan, setPlan] = useState(existingSub?.plan || 'monthly');
  const [status, setStatus] = useState(existingSub?.status || 'active');
  const [startDate, setStartDate] = useState(existingSub?.start_date || format(today, 'yyyy-MM-dd'));
  const [expiryDate, setExpiryDate] = useState(
    existingSub?.expiry_date || format(addMonths(today, 1), 'yyyy-MM-dd')
  );
  const [amount, setAmount] = useState(existingSub?.amount_paid || '');
  const [saving, setSaving] = useState(false);

  const handlePlanChange = (p) => {
    setPlan(p);
    const months = planDurations[p];
    setExpiryDate(format(addMonths(new Date(startDate), months), 'yyyy-MM-dd'));
  };

  const handleSave = async () => {
    setSaving(true);
    const data = {
      user_email: user.email,
      plan,
      status,
      start_date: startDate,
      expiry_date: expiryDate,
      amount_paid: amount ? parseFloat(amount) : 0,
    };
    if (existingSub) {
      await base44.entities.Subscription.update(existingSub.id, data);
    } else {
      await base44.entities.Subscription.create(data);
    }
    await base44.entities.AdminLog.create({
      admin_email: 'admin',
      action: existingSub ? 'Update Subscription' : 'Create Subscription',
      target_user: user.email,
      details: `Plan: ${plan}, Expires: ${expiryDate}`,
    });
    setSaving(false);
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-card rounded-2xl border border-border shadow-xl p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-foreground">
            {existingSub ? 'Edit' : 'Add'} Subscription
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}><X className="w-4 h-4" /></Button>
        </div>

        <div className="mb-4 p-3 rounded-lg bg-muted text-sm">
          <span className="text-muted-foreground">User: </span>
          <span className="font-medium text-foreground">{user.email}</span>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground uppercase mb-1.5 block">Plan</Label>
            <Select value={plan} onValueChange={handlePlanChange}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="quarterly">Quarterly (3 months)</SelectItem>
                <SelectItem value="annual">Annual (12 months)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground uppercase mb-1.5 block">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="trial">Trial</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground uppercase mb-1.5 block">Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground uppercase mb-1.5 block">Expiry Date</Label>
              <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
          </div>

          <div>
            <Label className="text-xs text-muted-foreground uppercase mb-1.5 block">Amount Paid ($)</Label>
            <Input
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button onClick={handleSave} className="flex-1" disabled={saving}>
            {saving ? 'Saving...' : 'Save Subscription'}
          </Button>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}