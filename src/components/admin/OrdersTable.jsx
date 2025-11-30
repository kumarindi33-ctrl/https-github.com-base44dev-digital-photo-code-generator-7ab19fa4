import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, CreditCard, RefreshCw } from 'lucide-react';

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  manual_review: "bg-purple-100 text-purple-800",
};

const paymentColors = {
  pending: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  refunded: "bg-gray-100 text-gray-800",
  bypassed: "bg-blue-100 text-blue-800",
};

export default function OrdersTable({ orders, onViewOrder, onBypassPayment, loading }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No orders found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left p-3 font-medium">Order ID</th>
            <th className="text-left p-3 font-medium">Customer</th>
            <th className="text-left p-3 font-medium">Document</th>
            <th className="text-left p-3 font-medium">AI Status</th>
            <th className="text-left p-3 font-medium">Payment</th>
            <th className="text-left p-3 font-medium">Amount</th>
            <th className="text-left p-3 font-medium">Date</th>
            <th className="text-left p-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((order) => (
            <tr key={order.id} className="hover:bg-gray-50">
              <td className="p-3 font-mono text-xs">{order.id?.slice(0, 8)}...</td>
              <td className="p-3">{order.customer_email}</td>
              <td className="p-3 capitalize">{order.document_type?.replace(/-/g, ' ')}</td>
              <td className="p-3">
                <Badge className={statusColors[order.ai_status] || 'bg-gray-100'}>
                  {order.ai_status}
                </Badge>
              </td>
              <td className="p-3">
                <Badge className={paymentColors[order.payment_status] || 'bg-gray-100'}>
                  {order.payment_status}
                </Badge>
              </td>
              <td className="p-3">£{order.amount_paid?.toFixed(2) || '0.00'}</td>
              <td className="p-3 text-gray-500">
                {order.created_date ? new Date(order.created_date).toLocaleDateString('en-GB') : '-'}
              </td>
              <td className="p-3">
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={() => onViewOrder(order)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                  {order.payment_status === 'pending' && (
                    <Button size="sm" variant="outline" onClick={() => onBypassPayment(order)}>
                      <CreditCard className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}