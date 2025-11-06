/**
 * Add Client Modal Component
 * 
 * Modal for adding/editing Mautic clients
 */

import React, { useState, useEffect } from 'react';
import { X, Check, Loader, AlertCircle } from 'lucide-react';
import { useClientManagement } from '../../hooks/mautic';
import { isValidUrl } from '../../utils/mautic';

export default function AddClientModal({ isOpen, onClose, onSuccess, editClient = null }) {
    const [formData, setFormData] = useState({
        name: '',
        mauticUrl: '',
        username: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const [testResult, setTestResult] = useState(null);

    const { createClient, updateClient, testConnection, isCreating, isUpdating, isTesting } =
        useClientManagement();

    useEffect(() => {
        if (editClient) {
            setFormData({
                name: editClient.name,
                mauticUrl: editClient.mauticUrl,
                username: editClient.username,
                password: '' // Don't populate password for security
            });
        } else {
            setFormData({
                name: '',
                mauticUrl: '',
                username: '',
                password: ''
            });
        }
        setErrors({});
        setTestResult(null);
    }, [editClient, isOpen]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!formData.mauticUrl.trim()) {
            newErrors.mauticUrl = 'Mautic URL is required';
        } else if (!isValidUrl(formData.mauticUrl)) {
            newErrors.mauticUrl = 'Invalid URL format';
        }

        if (!formData.username.trim()) {
            newErrors.username = 'Username is required';
        }

        if (!editClient && !formData.password.trim()) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleTestConnection = async () => {
        if (!validateForm()) return;

        setTestResult(null);
        const result = await testConnection({
            mauticUrl: formData.mauticUrl,
            username: formData.username,
            password: formData.password
        });

        setTestResult(result);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        const result = editClient
            ? await updateClient(editClient.id, formData)
            : await createClient(formData);

        if (result.success) {
            onSuccess();
            onClose();
        } else {
            setErrors({ submit: result.error });
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">
                        {editClient ? 'Edit Client' : 'Add New Client'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Client Name *
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.name ? 'border-red-500' : 'border-gray-300'
                                }`}
                            placeholder="e.g., My Company"
                        />
                        {errors.name && (
                            <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                        )}
                    </div>

                    {/* Mautic URL */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Mautic URL *
                        </label>
                        <input
                            type="text"
                            name="mauticUrl"
                            value={formData.mauticUrl}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.mauticUrl ? 'border-red-500' : 'border-gray-300'
                                }`}
                            placeholder="https://your-mautic-instance.com"
                        />
                        {errors.mauticUrl && (
                            <p className="mt-1 text-xs text-red-600">{errors.mauticUrl}</p>
                        )}
                    </div>

                    {/* Username */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Username *
                        </label>
                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.username ? 'border-red-500' : 'border-gray-300'
                                }`}
                            placeholder="admin"
                        />
                        {errors.username && (
                            <p className="mt-1 text-xs text-red-600">{errors.username}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Password {!editClient && '*'}
                        </label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.password ? 'border-red-500' : 'border-gray-300'
                                }`}
                            placeholder={editClient ? 'Leave blank to keep current' : '••••••••'}
                        />
                        {errors.password && (
                            <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                        )}
                    </div>

                    {/* Test Connection Result */}
                    {testResult && (
                        <div className={`p-3 rounded-lg flex items-start gap-2 ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                            }`}>
                            {testResult.success ? (
                                <Check className="text-green-600 flex-shrink-0 mt-0.5" size={18} />
                            ) : (
                                <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
                            )}
                            <p className={`text-sm ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                                {testResult.message}
                            </p>
                        </div>
                    )}

                    {/* Submit Error */}
                    {errors.submit && (
                        <div className="p-3 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2">
                            <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={18} />
                            <p className="text-sm text-red-800">{errors.submit}</p>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="button"
                            onClick={handleTestConnection}
                            disabled={isTesting}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {isTesting && <Loader className="animate-spin" size={16} />}
                            Test Connection
                        </button>
                        <button
                            type="submit"
                            disabled={isCreating || isUpdating}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {(isCreating || isUpdating) && <Loader className="animate-spin" size={16} />}
                            {editClient ? 'Update' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}