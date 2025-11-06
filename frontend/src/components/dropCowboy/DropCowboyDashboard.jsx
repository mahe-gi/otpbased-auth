/**
 * Drop Cowboy Dashboard Container Component
 * 
 * Clean, modular implementation of Drop Cowboy dashboard
 * Uses custom hooks and service layer for separation of concerns
 */

import React, { useState, useEffect } from 'react';
import { Activity, AlertCircle, RefreshCw } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { toast } from 'react-toastify';
import MetricsCards from './MetricsCards';
import RecordsTable from './RecordsTable';
import ErrorBoundary from './ErrorBoundary';
import { useMetrics, useSyncLogs, useManualFetch } from '../../hooks/dropCowboy/useDropCowboy';
import { extractUniqueClients } from '../../utils/dropCowboy/helpers';

/**
 * Main Drop Cowboy Dashboard Component
 * Embeddable in the main app's Services page
 * 
 * @param {Array} clientCampaigns - Optional: Filter to specific campaign IDs for a client
 * @param {String} clientName - Optional: Display client name in header
 */
export default function DropCowboyDashboard({ clientCampaigns = null, clientName = null }) {
    const [clientFilter, setClientFilter] = useState('All');
    const [clientOptions, setClientOptions] = useState(['All']);

    // Use custom hooks for data fetching - pass campaign filter if provided
    const initialFilters = clientCampaigns ? { campaignIds: clientCampaigns } : {};
    const { metrics, loading, error, refetch: refetchMetrics, setFilters, filters } = useMetrics(initialFilters);
    const { syncLogs, refetch: refetchSyncLogs } = useSyncLogs(10);
    const { triggerFetch, isFetching, error: fetchError } = useManualFetch();

    // Extract unique clients when metrics change
    useEffect(() => {
        if (metrics?.campaigns) {
            const clients = extractUniqueClients(metrics.campaigns);
            setClientOptions(clients);
        }
    }, [metrics]);

    // Auto-refresh data every 50 minutes
    useEffect(() => {
        const interval = setInterval(() => {
            refetchMetrics();
            refetchSyncLogs();
        }, 50 * 60 * 1000);
        return () => clearInterval(interval);
    }, [refetchMetrics, refetchSyncLogs]);

    // Handle manual SFTP fetch
    const handleFetchNow = async () => {
        toast.info('Starting SFTP sync... This may take 30-60 seconds.', { autoClose: 3000 });

        const result = await triggerFetch();

        if (result.success) {
            // Reload data after successful fetch
            await refetchMetrics();
            await refetchSyncLogs();

            if (result.data?.warning) {
                toast.warning(result.data.warning, { autoClose: 5000 });
            } else if (result.data?.filesDownloaded > 0) {
                toast.success(`Successfully fetched ${result.data.filesDownloaded} files from SFTP!`, { autoClose: 5000 });
            } else {
                toast.info('Sync completed - using existing data.', { autoClose: 3000 });
            }
        } else {
            toast.error('Failed to fetch data: ' + (result.error || 'Unknown error'), { autoClose: 5000 });
        }
    };

    // Handle date filter changes
    const handleFilterChange = (newFilters) => {
        setFilters({ ...filters, ...newFilters });
    };

    // Filter campaigns by client
    const filteredCampaigns = metrics?.campaigns?.filter(
        c => clientFilter === 'All' || c.client === clientFilter
    ) || [];

    return (
        <ErrorBoundary>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                {/* Page Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900">Drop Cowboy Dashboard</h1>
                </div>

                {/* Error Messages */}
                {(error || fetchError) && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start">
                        <AlertCircle className="text-red-600 mr-3 flex-shrink-0 mt-0.5" size={18} />
                        <p className="text-sm text-red-800 leading-relaxed">
                            {error || fetchError}
                        </p>
                    </div>
                )}

                {/* Minimal Action Bar */}
                <div className="mb-6 flex items-center justify-between gap-4 bg-white p-3 rounded-lg shadow-sm border border-gray-200">
                    <div className="flex items-center gap-4">
                        {/* Client Filter */}
                        {clientOptions.length > 1 && (
                            <select
                                value={clientFilter}
                                onChange={(e) => setClientFilter(e.target.value)}
                                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            >
                                {clientOptions.map(client => (
                                    <option key={client} value={client}>{client}</option>
                                ))}
                            </select>
                        )}

                        {/* Last Sync Info - Compact */}
                        {syncLogs.length > 0 && syncLogs[0] && (
                            <div className="text-xs text-gray-500">
                                Last sync: {format(parseISO(syncLogs[0].timestamp), 'MMM dd, h:mm a')}
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleFetchNow}
                            disabled={isFetching}
                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
                            {isFetching ? 'Fetching...' : 'Fetch from SFTP'}
                        </button>
                    </div>
                </div>

                {/* Loading State */}
                {loading && !metrics ? (
                    <div className="flex items-center justify-center h-96">
                        <div className="text-center">
                            <Activity className="animate-spin mx-auto mb-4 text-blue-600" size={40} />
                            <p className="text-gray-600 text-sm font-medium">Loading dashboard...</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {/* Metrics Cards */}
                        <MetricsCards metrics={metrics} />

                        {/* All Records Table */}
                        <RecordsTable campaigns={filteredCampaigns} />
                    </div>
                )}
            </div>
        </ErrorBoundary>
    );
}