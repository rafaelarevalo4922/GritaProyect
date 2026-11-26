/**
 * Map recommendation `code` → next-intl key under `action.*`.
 * Codes and i18n keys diverge for a few actions (see config/recommendations.json).
 */
const ACTION_MESSAGE_KEYS: Record<string, string> = {
  immediate_precautions: "immediate_precautions",
  call_civil_defense_if_unsafe_feeling: "call_civil_defense",
  engineer_review: "engineer_review",
  monitor_cracks_monthly: "monitor_cracks",
  maintenance_tips: "maintenance_tips",
  discuss_reinforcement: "discuss_reinforcement",
  recheck_reminder: "recheck_reminder",
};

export function actionMessageKey(code: string): string {
  return ACTION_MESSAGE_KEYS[code] ?? code;
}
