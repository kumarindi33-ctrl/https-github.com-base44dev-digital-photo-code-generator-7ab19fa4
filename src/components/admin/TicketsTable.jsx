import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, RefreshCw } from 'lucide-react';

const statusColors = {
  open: "bg-red-100 text-red-800",
  "in-progress": "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  closed: "bg-gray-100 text-gray-800",
};

const priorityColors = {
  low: "bg-blue-100 text-blue-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
};

export default function TicketsTable({ tickets, onViewTicket, loading }) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!tickets || tickets.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No support tickets found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="text-left p-3 font-medium">Ticket ID</th>
            <th className="text-left p-3 font-medium">Customer</th>
            <th className="text-left p-3 font-medium">Category</th>
            <th className="text-left p-3 font-medium">Priority</th>
            <th className="text-left p-3 font-medium">Status</th>
            <th className="text-left p-3 font-medium">Assigned</th>
            <th className="text-left p-3 font-medium">Date</th>
            <th className="text-left p-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="hover:bg-gray-50">
              <td className="p-3 font-mono text-xs">{ticket.id?.slice(0, 8)}...</td>
              <td className="p-3">{ticket.customer_email}</td>
              <td className="p-3 capitalize">{ticket.issue_category}</td>
              <td className="p-3">
                <Badge className={priorityColors[ticket.priority] || 'bg-gray-100'}>
                  {ticket.priority}
                </Badge>
              </td>
              <td className="p-3">
                <Badge className={statusColors[ticket.status] || 'bg-gray-100'}>
                  {ticket.status}
                </Badge>
              </td>
              <td className="p-3">{ticket.admin_assigned || '-'}</td>
              <td className="p-3 text-gray-500">
                {ticket.created_date ? new Date(ticket.created_date).toLocaleDateString('en-GB') : '-'}
              </td>
              <td className="p-3">
                <Button size="sm" variant="outline" onClick={() => onViewTicket(ticket)}>
                  <Eye className="w-4 h-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}