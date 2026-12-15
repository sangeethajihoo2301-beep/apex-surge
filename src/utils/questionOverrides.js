/**
 * src/utils/questionOverrides.js
 *
 * Bridge to src/services/questionOverrideService.js.
 * Guarantees zero edit reversion across all components, hooks, and static imports.
 */

import {
  LOCAL_STORAGE_KEY as CUSTOM_QUESTION_OVERRIDES_KEY,
  LEGACY_STORAGE_KEY as LEGACY_QUESTION_OVERRIDES_KEY,
  deriveQuestionKey as getQuestionKey,
  getOverridesSync as getQuestionOverrides,
  saveQuestionOverride as saveSingleQuestionOverride,
  deepMergeOverrides,
  deepMergeOverrides as applyQuestionOverrides,
  removeQuestionOverride,
} from "../services/questionOverrideService.js";

export {
  CUSTOM_QUESTION_OVERRIDES_KEY,
  LEGACY_QUESTION_OVERRIDES_KEY,
  getQuestionKey,
  getQuestionOverrides,
  saveSingleQuestionOverride,
  deepMergeOverrides,
  applyQuestionOverrides,
  removeQuestionOverride,
};

export default {
  CUSTOM_QUESTION_OVERRIDES_KEY,
  LEGACY_QUESTION_OVERRIDES_KEY,
  getQuestionKey,
  getQuestionOverrides,
  saveSingleQuestionOverride,
  applyQuestionOverrides,
  removeQuestionOverride,
};
