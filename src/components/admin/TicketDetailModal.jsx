import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { base44 } from '@/api/base44Client';

export default function TicketDetailModal({ ticket, open, onClose, onUpdate }) {
  const [status, setStatus] = useState(ticket?.status || 'open');
  const [priority, setPriority] = useState(ticket?.priority || 'medium');
  const [adminNotes, setAdminNotes] = useState(ticket?.admin_notes || '');
  const [saving, setSaving] = useState(false);

  if (!ticket) return null;

  const handleSave = async () => {
    setSaving(true);
    await base44.entities.SupportTicket.update(ticket.id, {
      status,
      priority,
      admin_notes: adminNotes
    });
    setSaving(false);
    onUpdate();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Support Ticket Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Ticket Info */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Ticket ID:</span>
              <p className="font-mono">{ticket.id}</p>
            </div>
            <div>
              <span className="text-gray-500">Customer:</span>
              <p>{ticket.customer_email}</p>
            </div>
            <div>
              <span className="text-gray-500">Category:</span>
              <p className="capitalize">{ticket.issue_category}</p>
            </div>
            <div>
              <span className="text-gray-500">Linked Order:</span>
              <p className="font-mono text-xs">{ticket.photo_order_id || '-'}</p>
            </div>
          </div>

          {/* Issue Description */}
          <div className="p-3 bg-gray-50 rounded-lg">
            <span className="text-gray-500 text-sm">Issue Description:</span>
            <p className="mt-1">{ticket.issue_description}</p>
          </div>

          {/* Status & Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-gray-500 text-sm">Status:</span>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <span className="text-gray-500 text-sm">Priority:</span>
              <Select value={priority} onValueChange={setPriority}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Customer Messages */}
          {ticket.customer_messages && ticket.customer_messages.length > 0 && (
            <div>
              <span className="text-gray-500 text-sm">Message History:</span>
              <div className="mt-2 space-y-2 max-h-48 overflow-y-auto">
                {ticket.customer_messages.map((msg, i) => (
                  <div key={i} className={`p-2 rounded-lg text-sm ${msg.sender === 'admin' ? 'bg-blue-50 ml-4' : 'bg-gray-50 mr-4'}`}>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{msg.sender}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p>{msg.message}</p>
                  </div>
                ))}
              </div>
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
          </div>

          {/* Actions */}
          <div className="pt-4 border-t flex gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
              Save Changes
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}