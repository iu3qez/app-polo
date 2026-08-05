/*
 * Copyright ©️ 2025 Sebastian Delmont <sd@ham2k.com>
 *
 * This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0.
 * If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React from 'react'

import { useThemedStyles } from '../../../styles/tools/useThemedStyles'
import { H2kEnhancedTextInput } from '../../../ui'

/**
 * MQC Input Component
 *
 * Text input for entering MQC references or grid locators
 * Used in hunting/logging mode to enter the other station's MQC
 */
export default function MQCInput (props) {
  const { textStyle } = props

  const styles = useThemedStyles()

  return (
    <H2kEnhancedTextInput
      {...props}
      keyboard="dumb"
      uppercase={true}
      nospaces={false}  // Allow spaces for multiple refs
      placeholder={'MQC Reference or Grid'}
      textStyle={[textStyle, styles?.text?.callsign]}
    />
  )
}
