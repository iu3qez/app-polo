/**
 * MQC (Mountain QRP Club) Award Extension - Main Extension File
 *
 * This extension enables support for Mountain QRP Club activations and hunting.
 *
 * Phase 1 (MVP) Implementation:
 * - Manual reference entry
 * - Basic logging for activator and hunter modes
 * - ADIF export with SIG/MY_SIG fields
 * - Support for all 4 MQC diplomas (WXM, DVI, DRI, DRES)
 * - Reference validation
 *
 * Future Phases:
 * - Phase 2: Database integration with reference lookup
 * - Phase 3: MQC spot cluster integration
 * - Phase 4: Statistics and achievements
 *
 * @phase MVP (Phase 1)
 * @author [Your Name]
 * @created 2025-11-18
 */

import { Info } from './MQCInfo'
// import { MQCActivityOptions } from './MQCActivityOptions'
// import { MQCActivatorLoggingControl } from './MQCLoggingControl'
// import { MQCHunterLoggingControl } from './MQCHunterLoggingControl'
// import { MQCPostSelfSpot } from './MQCPostSelfSpot'
// import { MQCPostOtherSpot } from './MQCPostOtherSpot'

import { findRef, filterRefs } from '../../../tools/refTools'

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
      // Activator mode: Show control for logging contacts WITH other stations
      // return [MQCActivatorLoggingControl]
      return [] // TODO: Uncomment when component is ready
    } else {
      // Hunter mode: Show control for logging MQC references we contact
      // return [MQCHunterLoggingControl]
      return [] // TODO: Uncomment when component is ready
    }
  },

  /**
   * Activity options screen (for adding/managing references in operation)
   * User navigates here from operation settings to add MQC references
   */
  // Options: MQCActivityOptions, // TODO: Uncomment when component is ready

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
   * Used for manual entry in Phase 1 MVP
   *
   * @param {object} ref - Reference object { type, ref, name, ... }
   * @returns {object} - Decorated reference
   */
  decorateRef: (ref) => {
    if (!ref.ref) return ref

    // Parse reference to extract diploma and region
    const match = ref.ref.match(/^(WXM|DVI|DRI|DRES)-([A-Z]{2})([0-9]{3})$/i)
    if (!match) return ref

    const [, diploma, region] = match
    const diplomaName = Info.diplomas[diploma]?.name || diploma
    const regionName = Info.regionCodes[region] || region

    return {
      ...ref,
      program: Info.shortName,
      diploma,
      diplomaName,
      region,
      regionName,
      label: ref.name
        ? `${Info.shortName} ${ref.ref}: ${ref.name}`
        : `${Info.shortName} ${ref.ref}`,
      shortLabel: `${Info.shortName} ${ref.ref}`,
      color: Info.diplomas[diploma]?.color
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
  suggestOperationTitle: (ref) => {
    return {
      at: ref.ref,
      subtitle: ref.name || ref.diplomaName || ''
    }
  },

  /**
   * ADIF fields to export for each QSO
   * This is CRITICAL for proper ADIF export
   *
   * @param {object} qso - QSO object
   * @param {object} operation - Operation object
   * @returns {array} - Array of ADIF field objects
   */
  adifFieldsForOneQSO: ({ qso, operation }) => {
    const fields = []

    // Check if we're activating an MQC reference
    const activationRef = findRef(operation, Info.activationType)
    if (activationRef) {
      // Export MY_SIG and MY_SIG_INFO for our activation
      fields.push({ MY_SIG: 'MQC' })
      fields.push({ MY_SIG_INFO: activationRef.ref })

      // Optional: Add diploma-specific field
      if (activationRef.diploma) {
        fields.push({ MY_SIG_INFO_INTL: activationRef.diplomaName })
      }
    }

    // Check if we contacted an MQC reference
    const huntingRef = findRef(qso, Info.huntingType)
    if (huntingRef) {
      // Export SIG and SIG_INFO for the station we contacted
      fields.push({ SIG: 'MQC' })
      fields.push({ SIG_INFO: huntingRef.ref })

      // Optional: Add diploma-specific field
      if (huntingRef.diploma) {
        fields.push({ SIG_INFO_INTL: huntingRef.diplomaName })
      }
    }

    // QRP power indicator (if activating)
    if (activationRef && operation.power && operation.power <= Info.qrp.maxPowerWatts) {
      // Power already set in operation, ADIF exporter will handle TX_PWR
      // We could add a comment here if needed:
      // fields.push({ COMMENT: 'QRP MQC activation' })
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
