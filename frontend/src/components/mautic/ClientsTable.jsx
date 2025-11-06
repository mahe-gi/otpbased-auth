/**
 * Clients Table Component
 * 
 * Displays all Mautic clients with management actions
 */

import React from 'react';
import { Edit, Trash2, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import { useClientManagement } from '../../hooks/mautic';
import { formatDateTime } from '../../utils/mautic';

export default function ClientsTable({ clients, onEdit, onRefresh }) {
  const { deleteClient, isDeleting } = useClientManagement();

  const handleDelete = async (clientId, clientName) => {
    if (!window.confirm(`Are you sure you want to delete "${clientName}"? This will also delete all associated contacts, emails, and segments.`)) {
      return;
    }

    const result = await deleteClient(clientId);
    
    if (result.success) {
      alert('Client deleted successfully!');
      onRefresh();
    } else {
      alert('Failed to delete client: ' + result.error);
    }
  };

  if (!clients || clients.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <p className="text-gray-500">No clients configured yet. Add your first Mautic client to get started.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Mautic Clients</h3>
        <p className="text-sm text-gray-600 mt-1">Manage your Mautic instance connections</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Client Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Mautic URL
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Username
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Stats
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Last Sync
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {clients.map((client) => (
              <tr key={client.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{client.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <a
                    href={client.mauticUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                  >
                    {client.mauticUrl}
                    <ExternalLink size={12} />
                  </a>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{client.username}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {client.isActive ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      <CheckCircle size={12} />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      <XCircle size={12} />
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-gray-600">
                        {client._count?.contacts || 0} contacts
                      </span>
                      <span className="text-xs text-gray-600">
                        {client._count?.emails || 0} emails
                      </span>
                      <span className="text-xs text-gray-600">
                        {client._count?.segments || 0} segments
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-500">
                    {client.lastSyncAt ? formatDateTime(client.lastSyncAt) : 'Never'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => onEdit(client)}
                      className="text-blue-600 hover:text-blue-900 p-1.5 hover:bg-blue-50 rounded transition-colors"
                      title="Edit client"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(client.id, client.name)}
                      disabled={isDeleting}
                      className="text-red-600 hover:text-red-900 p-1.5 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                      title="Delete client"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
