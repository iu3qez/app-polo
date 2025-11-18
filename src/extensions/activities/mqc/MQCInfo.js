/**
 * MQC (Mountain QRP Club) Award Extension - Info & Metadata
 *
 * Mountain QRP Club gestisce 4 diplomi per attivazioni QRP (max 5W) da montagne italiane:
 * - WXM: Watt per Miglio (efficienza energetica)
 * - DVI: Diploma Valichi Italiani (passi montani)
 * - DRI: Diploma Rifugi Italiani (rifugi e bivacchi)
 * - DRES: Diploma Radio e Storia (siti storici)
 *
 * Reference Format: PREFIX-REG###
 * Examples: DRES-LO123, WXM-PM456, DRI-AA001
 *
 * Website: https://www.mountainqrp.it/
 * Contact: iq3qc@mountainqrp.it
 *
 * @phase MVP (Phase 1)
 * @author [Your Name]
 * @created 2025-11-18
 */

export const Info = {
  // Extension identification
  key: 'mqc',
  icon: 'summit', // Using mountain icon (or 'mountain-community' if available)

  // Display names
  name: 'Mountain QRP Club',
  shortName: 'MQC',
  nameWithArticle: 'an MQC', // "I'm activating an MQC reference"

  // Double contact terminology (Reference-to-Reference)
  doubleContact: 'Reference-to-Reference',
  shortNameDoubleContact: 'R2R',

  // Reference to club website
  infoURL: 'https://www.mountainqrp.it/',

  // Reference types
  huntingType: 'mqc',           // For contacts WITH MQC stations
  activationType: 'mqcActivation', // For activating an MQC reference

  // UI placeholders and labels
  descriptionPlaceholder: 'Enter MQC reference (e.g., DRES-LO123)',
  unknownReferenceName: 'Unknown MQC Reference',
  referenceLabel: 'MQC Reference',

  // Reference validation
  // Format: PREFIX-REG### where:
  //   PREFIX = WXM | DVI | DRI | DRES
  //   REG = 2 letter Italian region code (e.g., LO, PM, TR, AA)
  //   ### = 3 digit number
  referenceRegex: /^(?:WXM|DVI|DRI|DRES)-[A-Z]{2}[0-9]{3}$/i,

  // MQC Diplomas
  diplomas: {
    WXM: {
      name: 'Watt per Miglio',
      nameEn: 'Watt per Mile',
      description: 'Diploma efficienza energetica',
      color: '#FF6B35' // Orange
    },
    DVI: {
      name: 'Diploma Valichi Italiani',
      nameEn: 'Italian Passes Award',
      description: 'Passi e valichi montani',
      color: '#4ECDC4' // Teal
    },
    DRI: {
      name: 'Diploma Rifugi Italiani',
      nameEn: 'Italian Refuges Award',
      description: 'Rifugi, bivacchi e casere',
      color: '#95E1D3' // Mint
    },
    DRES: {
      name: 'Diploma Radio e Storia',
      nameEn: 'Radio and History Award',
      description: 'Siti storici e culturali',
      color: '#F38181' // Pink
    }
  },

  // QRP Requirement
  qrp: {
    required: true,
    maxPowerWatts: 5,
    warningMessage: '⚠️ ATTENZIONE: Le attivazioni MQC richiedono potenza massima di 5W (QRP).',
    warningMessageEn: '⚠️ WARNING: MQC activations require maximum 5W power (QRP).'
  },

  // Regional codes (Italian regions for reference validation)
  regionCodes: {
    'AA': 'Valle d\'Aosta',
    'PM': 'Piemonte',
    'LI': 'Liguria',
    'LO': 'Lombardia',
    'TR': 'Trentino Alto Adige',
    'VN': 'Veneto',
    'FV': 'Friuli Venezia Giulia',
    'EM': 'Emilia Romagna',
    'TO': 'Toscana',
    'UM': 'Umbria',
    'MR': 'Marche',
    'LA': 'Lazio',
    'AB': 'Abruzzo',
    'MO': 'Molise',
    'CA': 'Campania',
    'PU': 'Puglia',
    'BA': 'Basilicata',
    'CL': 'Calabria',
    'SI': 'Sicilia',
    'SA': 'Sardegna'
  }
}

/**
 * Parse MQC reference string and extract components
 * @param {string} ref - Reference string (e.g., "DRES-LO123")
 * @returns {object|null} - Parsed components or null if invalid
 */
export function parseMQCReference (ref) {
  if (!ref || typeof ref !== 'string') return null

  const match = ref.trim().toUpperCase().match(/^(WXM|DVI|DRI|DRES)-([A-Z]{2})([0-9]{3})$/)
  if (!match) return null

  const [, diploma, region, number] = match

  return {
    full: `${diploma}-${region}${number}`,
    diploma,
    diplomaName: Info.diplomas[diploma]?.name || diploma,
    region,
    regionName: Info.regionCodes[region] || region,
    number,
    color: Info.diplomas[diploma]?.color || '#999'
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

/**
 * Extract diploma type from reference
 * @param {string} ref - Reference (e.g., "DRES-LO123")
 * @returns {string|null} - Diploma code (WXM, DVI, DRI, DRES) or null
 */
export function getDiplomaFromReference (ref) {
  const parsed = parseMQCReference(ref)
  return parsed?.diploma || null
}

/**
 * Get color for diploma type (for UI badges)
 * @param {string} diploma - Diploma code
 * @returns {string} - Hex color
 */
export function getDiplomaColor (diploma) {
  return Info.diplomas[diploma]?.color || '#999999'
}

export default Info
