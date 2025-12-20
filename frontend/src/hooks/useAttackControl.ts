// DEPRECATED: Backend does not support attack control endpoints.
// This hook is no longer used. Attack simulation is handled locally in ControlsPage.
// 
// Per backend API documentation, the only supported control endpoint is:
// - POST /api/control/block-ip
//
// If attack control is needed, the backend must implement:
// - POST /api/control/start-attack
// - POST /api/control/stop-attack
//
// For now, this file is kept for reference but should not be imported.

import { useState, useCallback } from 'react';
import type { AttackConfig, AttackResponse } from '../types';

export function useAttackControl() {
  const [loading] = useState(false);
  const [error] = useState<Error | null>(null);

  const startAttack = useCallback(async (_config: AttackConfig): Promise<AttackResponse | null> => {
    console.warn('⚠️ useAttackControl is deprecated - backend does not support attack control');
    return { success: false, message: 'Backend does not support attack control' };
  }, []);

  const stopAttack = useCallback(async (): Promise<AttackResponse | null> => {
    console.warn('⚠️ useAttackControl is deprecated - backend does not support attack control');
    return { success: false, message: 'Backend does not support attack control' };
  }, []);

  const resetAttack = useCallback(async (): Promise<AttackResponse | null> => {
    console.warn('⚠️ useAttackControl is deprecated - backend does not support attack control');
    return { success: false, message: 'Backend does not support attack control' };
  }, []);

  return {
    startAttack,
    stopAttack,
    resetAttack,
    loading,
    error,
  };
}

