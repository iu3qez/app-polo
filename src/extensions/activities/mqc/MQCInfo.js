/**
 * MQC (Mountain QRP Club) Award Extension - Info & Metadata
 *
 * Mountain QRP Club Award (unified from 2026)
 * - Single MQC Award (replaces previous separate diplomas)
 * - Legacy references (WXM-*, DVI-*, DRI-*, DRES-*) remain valid
 * - New references: free-form field
 * - Portable mode: activation with grid locator only
 *
 * Reference Format: Flexible (legacy or new)
 * Examples: DRES-LO123, MQC-001, JN45mp (portable)
 *
 * Website: https://www.mountainqrp.it/
 * Contact: iq3qc@mountainqrp.it
 *
 * @phase MVP (Phase 1) - Portable mode only
 * @author Claude + IU3QEZ
 * @created 2025-11-18
 */

export const Info = {
  // Extension identification
  key: 'mqc',
  icon: 'summit',

  // Display names
  name: 'MQC Award',
  shortName: 'MQC',
  nameWithArticle: 'an MQC',

  // Double contact terminology (Reference-to-Reference)
  doubleContact: 'Reference-to-Reference',
  shortNameDoubleContact: 'R2R',

  // Reference to club website
  infoURL: 'https://www.mountainqrp.it/',

  // Reference types
  huntingType: 'mqc',           // For contacts WITH MQC stations
  activationType: 'mqcActivation', // For activating MQC

  // UI placeholders and labels
  descriptionPlaceholder: 'Enter MQC reference or grid',
  unknownReferenceName: 'Unknown MQC Reference',
  referenceLabel: 'MQC Reference',

  // Reference validation - Permissive (Option C)
  // Accepts: legacy refs, new refs, grid locators
  // Format: 3-20 alphanumeric characters plus dash
  // Examples:
  //   ✅ DRES-LO123 (legacy)
  //   ✅ MQC-001 (new format)
  //   ✅ JN45mp (grid locator)
  //   ✅ MB-2025 (free-form)
  referenceRegex: /^[A-Z0-9-]{3,20}$/i,

  // QRP Requirement
  qrp: {
    required: true,
    maxPowerWatts: 5,
    warningMessage: '⚠️ ATTENZIONE: Le attivazioni MQC richiedono potenza massima di 5W (QRP).',
    warningMessageEn: '⚠️ WARNING: MQC activations require maximum 5W power (QRP).'
  }
}

/**
 * Validate MQC reference format
 * @param {string} ref - Reference to validate
 * @returns {boolean} - True if valid
 */
export function isValidMQCReference (ref) {
  return Info.referenceRegex.test(ref)
}

export default Info
