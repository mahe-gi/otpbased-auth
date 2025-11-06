/**
 * Services Page
 * 
 * Provides access to integrated third-party services:
 * - Drop Cowboy: Ringless voicemail & AI voice analytics dashboard
 * - Mautic: Marketing automation & CRM platform
 */

import React, { useState } from 'react';
import { DropCowboyDashboard } from '../components/dropCowboy';
import { MauticDashboard } from '../components/mautic';

export default function Services() {
    const [selectedService, setSelectedService] = useState('dropcowboy');

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Service Navigation */}
            <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-gray-500 py-4">Services:</span>
                        <nav className="flex space-x-4" aria-label="Services">
                            <button
                                onClick={() => setSelectedService('dropcowboy')}
                                className={`
                  flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-sm transition-colors
                  ${selectedService === 'dropcowboy'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                `}
                            >
                                <span className="text-lg">🎙️</span>
                                <span>Drop Cowboy</span>
                            </button>

                            <button
                                onClick={() => setSelectedService('mautic')}
                                className={`
                  flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-sm transition-colors
                  ${selectedService === 'mautic'
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }
                `}
                            >
                                <span className="text-lg">📧</span>
                                <span>Mautic</span>
                            </button>
                        </nav>
                    </div>
                </div>
            </div>

            {/* Service Content */}
            <div>
                {selectedService === 'dropcowboy' && <DropCowboyDashboard />}

                {selectedService === 'mautic' && <MauticDashboard />}
            </div>
        </div>
    );
}
