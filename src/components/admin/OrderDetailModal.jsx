import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from '@/api/base44Client';

export default function OrderDetailModal({ order, open, onClose, onUpdate }) {
  const [adminNotes, setAdminNotes] = useState(order?.admin_notes || '');
  const [saving, setSaving] = useState(false);

  if (!order) return null;

  const handleBypassPayment = async () => {
    setSaving(true);
    await base44.entities.PhotoOrder.update(order.id, {
      payment_status: 'bypassed',
      admin_bypass: true,
      admin_notes: adminNotes
    });
    setSaving(false);
    onUpdate();
    onClose();
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    await base44.entities.PhotoOrder.update(order.id, { admin_notes: adminNotes });
    setSaving(false);
    onUpdate();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Order Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Order ID:</span>
              <p className="font-mono">{order.id}</p>
            </div>
            <div>
              <span className="text-gray-500">Customer:</span>
              <p>{order.customer_email}</p>
            </div>
            <div>
              <span className="text-gray-500">Document Type:</span>
              <p className="capitalize">{order.document_type?.replace(/-/g, ' ')}</p>
            </div>
            <div>
              <span className="text-gray-500">Package:</span>
              <p className="capitalize">{order.package_selected || '-'}</p>
            </div>
          </div>

          {/* Status Badges */}
          <div className="flex gap-2">
            <Badge className={order.ai_status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
              AI: {order.ai_status}
            </Badge>
            <Badge className={order.payment_status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
              Payment: {order.payment_status}
            </Badge>
            {order.admin_bypass && (
              <Badge className="bg-blue-100 text-blue-800">Admin Bypass</Badge>
            )}
          </div>

          {/* Digital Code */}
          {order.digital_code && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <span className="text-gray-500 text-sm">Digital Code:</span>
              <p className="font-mono font-bold text-lg text-blue-600">{order.digital_code}</p>
            </div>
          )}

          {/* Payment Info */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-gray-500">Amount:</span>
                <p className="font-bold">£{order.amount_paid?.toFixed(2) || '0.00'}</p>
              </div>
              <div>
                <span className="text-gray-500">Stripe ID:</span>
                <p className="font-mono text-xs">{order.stripe_payment_intent_id || '-'}</p>
              </div>
            </div>
          </div>

          {/* Issues */}
          {order.issues_detected && order.issues_detected.length > 0 && (
            <div className="p-3 bg-red-50 rounded-lg">
              <span className="text-gray-500 text-sm">Issues Detected:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {order.issues_detected.map((issue, i) => (
                  <Badge key={i} className="bg-red-100 text-red-800">{issue}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Photo Preview */}
          {order.watermark_photo_url && (
            <div>
              <span className="text-gray-500 text-sm">Photo Preview:</span>
              <img 
                src={order.watermark_photo_url} 
                alt="Preview" 
                className="mt-2 max-w-[200px] rounded-lg border"
              />
            </div>
          )}

          {/* Admin Notes */}
          <div>
            <span className="text-gray-500 text-sm">Admin Notes:</span>
            <Textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add internal notes..."
              className="mt-1"
            />
            <Button size="sm" onClick={handleSaveNotes} disabled={saving} className="mt-2">
              Save Notes
            </Button>
          </div>

          {/* Actions */}
          {order.payment_status === 'pending' && (
            <div className="pt-4 border-t">
              <Button 
                onClick={handleBypassPayment} 
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                Bypass Payment & Generate Code
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}