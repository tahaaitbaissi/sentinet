import React, { useEffect, useState } from 'react';
import { AlertTriangle, Shield, X } from 'lucide-react';
import type { Alert } from '../../types';

interface AttackOverlayProps {
    alert: Alert | null;
    onDismiss: () => void;
}

export const AttackOverlay: React.FC<AttackOverlayProps> = ({ alert, onDismiss }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [countdown, setCountdown] = useState(10);

    useEffect(() => {
        if (alert) {
            setIsVisible(true);
            setCountdown(10);

            // Auto-dismiss after 10 seconds
            const dismissTimer = setTimeout(() => {
                setIsVisible(false);
                setTimeout(onDismiss, 300); // Wait for animation
            }, 10000);

            // Countdown timer
            const countdownInterval = setInterval(() => {
                setCountdown((prev) => Math.max(0, prev - 1));
            }, 1000);

            return () => {
                clearTimeout(dismissTimer);
                clearInterval(countdownInterval);
            };
        }
    }, [alert, onDismiss]);

    if (!alert) return null;

    const handleDismiss = () => {
        setIsVisible(false);
        setTimeout(onDismiss, 300);
    };

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
            onClick={handleDismiss}
        >
            {/* Pulsing red overlay background */}
            <div
                className="absolute inset-0 bg-red-900/80"
                style={{
                    animation: 'pulse-red 1.5s ease-in-out infinite',
                }}
            />

            {/* Alert Card */}
            <div
                className={`relative bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full mx-4 transform transition-all duration-300 ${isVisible ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
                    }`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={handleDismiss}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X size={24} />
                </button>

                {/* Alert Header */}
                <div className="text-center mb-6">
                    <div
                        className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-4"
                        style={{
                            animation: 'pulse-scale 1s ease-in-out infinite',
                        }}
                    >
                        <AlertTriangle className="w-10 h-10 text-red-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-red-600 mb-2">
                        🚨 ATTACK DETECTED
                    </h2>
                    <p className="text-gray-500 text-sm">
                        Auto-dismiss in {countdown}s • Click anywhere to close
                    </p>
                </div>

                {/* Attack Details */}
                <div className="space-y-4 mb-6">
                    {/* Attack Type */}
                    <div className="bg-red-50 rounded-xl p-4 border-2 border-red-200">
                        <div className="text-sm text-red-600 font-medium mb-1">Attack Type</div>
                        <div className="text-2xl font-bold text-red-700">
                            {alert.attack_type || alert.type || 'DDoS Attack'}
                        </div>
                    </div>

                    {/* Attacker & Target */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                            <div className="text-sm text-gray-500 font-medium mb-1">Attacker</div>
                            <div className="text-lg font-bold text-gray-800 font-mono">
                                {alert.source_ip || alert.source || 'Unknown'}
                            </div>
                        </div>
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
                            <div className="text-sm text-gray-500 font-medium mb-1">Target</div>
                            <div className="text-lg font-bold text-gray-800 font-mono">
                                {alert.destination_ip || alert.destination || 'Unknown'}
                            </div>
                        </div>
                    </div>

                    {/* Severity */}
                    <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border border-gray-200">
                        <div>
                            <div className="text-sm text-gray-500 font-medium">Severity</div>
                            <div className={`text-lg font-bold ${alert.severity === 'critical' ? 'text-red-600' :
                                    alert.severity === 'warning' ? 'text-orange-600' : 'text-blue-600'
                                }`}>
                                {alert.severity?.toUpperCase() || 'CRITICAL'}
                            </div>
                        </div>
                        <div className={`px-4 py-2 rounded-full text-sm font-bold ${alert.severity === 'critical' ? 'bg-red-100 text-red-700' :
                                alert.severity === 'warning' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                            {alert.severity?.toUpperCase()}
                        </div>
                    </div>
                </div>

                {/* Action Taken */}
                <div className="bg-green-50 rounded-xl p-4 border-2 border-green-200 flex items-center gap-4">
                    <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                            <Shield className="w-6 h-6 text-green-600" />
                        </div>
                    </div>
                    <div>
                        <div className="text-sm text-green-600 font-medium">Action Taken</div>
                        <div className="text-xl font-bold text-green-700">
                            ✓ {alert.action || 'BLOCKED'}
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS Animations */}
            <style>{`
        @keyframes pulse-red {
          0%, 100% { opacity: 0.8; }
          50% { opacity: 0.6; }
        }
        @keyframes pulse-scale {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
      `}</style>
        </div>
    );
};

export default AttackOverlay;
