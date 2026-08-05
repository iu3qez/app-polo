/**
 * MQC (Mountain QRP Club) Award Extension - Main Extension File
 *
 * This extension enables support for Mountain QRP Club Award activations and hunting.
 *
 * Phase 1 (MVP) Implementation:
 * - Portable mode: Grid locator only activation
 * - Basic logging for activator and hunter modes
 * - ADIF export with SIG/MY_SIG fields (MY_SIG_INFO = grid or ref)
 * - Permissive reference validation (legacy + new + grid)
 *
 * Future Phases:
 * - Phase 2: CSV database with reference lookup and nearby search
 * - Phase 3: MQC spot cluster integration (PHP API)
 *
 * @phase MVP (Phase 1) - Portable mode only
 * @author Claude + IU3QEZ
 * @created 2025-11-18
 */

import { filterRefs, findRef } from '@ham2k/lib-qson-tools'

import { Info } from './MQCInfo'
import { MQCActivityOptions } from './MQCActivityOptions'
import { MQCLoggingControl } from './MQCLoggingControl'
// import { MQCPostSelfSpot } from './MQCPostSelfSpot'  // Phase 3
// import { MQCPostOtherSpot } from './MQCPostOtherSpot'  // Phase 3

// =============================================================================
// EXTENSION DEFINITION
// =============================================================================

const Extension = {
  ...Info,

  // Extension category (for grouping in settings)
  category: 'locationBased',

  // Enable by default? (false = user must enable in settings)
  enabledByDefault: false,

  // Always enabled? (true = cannot be disabled)
  alwaysEnabled: false,

  // Hook priority (lower = earlier execution)
  priority: 0,

  /**
   * Called when extension is activated (on app start or when enabled)
   * Register hooks here and load any data files
   */
  onActivationDispatch: ({ registerHook }) => async (dispatch) => {
    // Register activity hook (UI components, spot handling)
    registerHook('activity', { hook: ActivityHook })

    // Register reference handlers (for both hunting and activation)
    registerHook(`ref:${Info.huntingType}`, { hook: ReferenceHandler })
    registerHook(`ref:${Info.activationType}`, { hook: ReferenceHandler })

    // TODO Phase 2: Register and load data file
    // registerMQCDataFile()
    // await dispatch(loadDataFile('mqc-all-references', { noticesInsteadOfFetch: true }))

    console.log('[MQC] Extension activated')
  },

  /**
   * Called when extension is deactivated (when disabled by user)
   * Clean up any resources here
   */
  onDeactivationDispatch: () => async (dispatch) => {
    // TODO Phase 2: Remove data file when deactivated
    // await dispatch(removeDataFile('mqc-all-references'))

    console.log('[MQC] Extension deactivated')
  }
}

// =============================================================================
// LOGGING CONTROLS
// Separate controls for activator (R2R) and hunter modes
// =============================================================================

const HunterLoggingControl = {
  key: `${Info.key}/hunter`,
  order: 10,
  icon: Info.icon,
  label: ({ operation, qso }) => {
    const parts = [Info.shortName]
    if (findRef(qso, Info.huntingType)) parts.unshift('✓')
    return parts.join(' ')
  },
  InputComponent: MQCLoggingControl,
  optionType: 'optional'
}

const ActivatorLoggingControl = {
  key: `${Info.key}/activator`,
  order: 10,
  icon: Info.icon,
  label: ({ operation, qso }) => {
    const parts = [Info.shortNameDoubleContact]  // R2R
    if (findRef(qso, Info.huntingType)) parts.unshift('✓')
    return parts.join(' ')
  },
  InputComponent: MQCLoggingControl,
  optionType: 'optional'  // R2R is optional
}

// =============================================================================
// ACTIVITY HOOK
// Defines UI components and behaviors for the activity
// =============================================================================

const ActivityHook = {
  ...Info,

  // Main exchange panel (for contests - not needed for MQC)
  MainExchangePanel: null,

  /**
   * Logging controls to show during QSO entry
   * Returns different controls based on whether user is activating or hunting
   *
   * @param {object} operation - Current operation
   * @param {object} settings - App settings
   * @returns {array} - Array of logging control components
   */
  loggingControls: ({ operation, settings }) => {
    const isActivating = !!findRef(operation, Info.activationType)

    if (isActivating) {
      // Activator mode: Show control for logging R2R contacts
      return [ActivatorLoggingControl]
    } else {
      // Hunter mode: Show control for logging MQC references we contact
      return [HunterLoggingControl]
    }
  },

  /**
   * Activity options screen (for adding/managing references in operation)
   * User navigates here from operation settings to add MQC references
   */
  Options: MQCActivityOptions,

  /**
   * Post self-spot function (for activators to announce their activation)
   * TODO Phase 3: Implement when MQC API is available
   */
  // postSelfSpot: MQCPostSelfSpot,

  /**
   * Post other-spot function (for spotting someone else's activation)
   * TODO Phase 3: Implement when MQC API is available
   */
  // postOtherSpot: MQCPostOtherSpot,

  /**
   * General hunting type (for determining what we're hunting)
   * @returns {string} - Hunting type key
   */
  generalHuntingType: ({ operation, settings }) => Info.huntingType
}

// =============================================================================
// REFERENCE HANDLER
// Handles reference decoration, ADIF export, and other ref-specific logic
// =============================================================================

const ReferenceHandler = {
  ...Info,

  /**
   * Decorate reference with additional data (synchronous version)
   * For MVP: Portable mode (grid only) or simple ref
   *
   * @param {object} ref - Reference object { type, ref, name, grid, ... }
   * @returns {object} - Decorated reference
   */
  decorateRef: (ref) => {
    if (!ref.ref) return ref

    return {
      ...ref,
      program: Info.shortName,
      label: ref.name
        ? `${Info.shortName} ${ref.ref}: ${ref.name}`
        : `${Info.shortName} ${ref.ref}`,
      shortLabel: `${Info.shortName} ${ref.ref}`
    }
  },

  /**
   * Decorate reference with database lookup (async version)
   * TODO Phase 2: Implement when database is available
   *
   * @param {object} ref - Reference object
   * @returns {function} - Async dispatch function
   */
  decorateRefWithDispatch: (ref) => async (dispatch) => {
    if (!ref.ref) return ref

    // TODO Phase 2: Lookup reference in database
    // const data = await mqcFindOneByReference(ref.ref)
    // if (data) {
    //   return {
    //     ...ref,
    //     name: data.name,
    //     grid: data.grid,
    //     lat: data.lat,
    //     lon: data.lon,
    //     altitude: data.altitude,
    //     region: data.region,
    //     diploma: data.diploma,
    //     accuracy: LOCATION_ACCURACY.REASONABLE,
    //     label: `${Info.shortName} ${ref.ref}: ${data.name}`,
    //     shortLabel: `${Info.shortName} ${ref.ref}`,
    //     program: Info.shortName
    //   }
    // }

    // Fallback to synchronous decoration
    return ReferenceHandler.decorateRef(ref)
  },

  /**
   * Short description for display in operation title
   * Example: "DRES-LO123"
   *
   * @param {object} operation - Operation object
   * @returns {string} - Short description
   */
  shortDescription: (operation) => {
    const refs = filterRefs(operation, Info.activationType)
    if (refs.length === 0) return ''
    if (refs.length === 1) return refs[0].ref
    return `${refs.length} MQC refs`
  },

  /**
   * Full description for display
   * Example: "DRES-LO123 • Rifugio Monte Rosa"
   *
   * @param {object} operation - Operation object
   * @returns {string} - Full description
   */
  description: (operation) => {
    const refs = filterRefs(operation, Info.activationType)
    if (refs.length === 0) return ''
    if (refs.length === 1) {
      const ref = refs[0]
      return ref.name ? `${ref.ref} • ${ref.name}` : ref.ref
    }
    return refs.map(r => r.ref).join(', ')
  },

  /**
   * Icon to show in QSO list
   * @returns {string} - Icon name
   */
  iconForQSO: Info.icon,

  /**
   * Suggest operation title based on reference
   * Used when creating a new operation
   *
   * @param {object} ref - Reference object
   * @returns {object} - Title suggestion { at, subtitle }
   */
  suggestOperationTitle: ({ ref }) => {
    return {
      at: ref.ref,
      subtitle: ref.name || ref.diplomaName || ''
    }
  },

  /**
   * ADIF fields to export for each QSO
   *
   * For MQC Award:
   * - MY_SIG_INFO can be: reference (DRES-LO123) OR grid locator (JN45mp) in portable mode
   * - Follows GMA pattern: always use activationRef.ref as MY_SIG_INFO
   *
   * @param {object} qso - QSO object
   * @param {object} operation - Operation object
   * @returns {array} - Array of ADIF field objects
   */
  adifFieldsForOneQSO: ({ qso, operation }) => {
    const fields = []

    // Check if we're activating an MQC reference (or portable with grid)
    const activationRef = findRef(operation, Info.activationType)
    if (activationRef && activationRef.ref) {
      // Export MY_SIG and MY_SIG_INFO for our activation
      // In portable mode: ref = grid locator (e.g., "JN45mp")
      // With reference: ref = reference code (e.g., "DRES-LO123")
      fields.push({ MY_SIG: 'MQC' })
      fields.push({ MY_SIG_INFO: activationRef.ref })
    }

    // Check if we contacted an MQC reference
    const huntingRef = findRef(qso, Info.huntingType)
    if (huntingRef && huntingRef.ref) {
      // Export SIG and SIG_INFO for the station we contacted
      fields.push({ SIG: 'MQC' })
      fields.push({ SIG_INFO: huntingRef.ref })
    }

    return fields
  }

  /**
   * TODO Phase 4: Implement scoring system
   * scoring: {
   *   activates: 'once',
   *   qsosToActivate: 10,
   *   uniquePer: ['band', 'mode', 'ref'],
   *   ...
   * }
   */

  /**
   * TODO Phase 2: Implement template system for quick setup
   * extractTemplate: ({ ref, operation }) => { ... }
   * updateFromTemplateWithDispatch: ({ ref, operation }) => { ... }
   */
}

// =============================================================================
// EXPORT
// =============================================================================

export default Extension
