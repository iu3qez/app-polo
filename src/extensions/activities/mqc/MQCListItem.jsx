/*
 * Copyright ©️ 2025 Sebastian Delmont <sd@ham2k.com>
 *
 * This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0.
 * If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React from 'react'

import { H2kListItem } from '../../../ui'

import { Info } from './MQCInfo'

/**
 * MQC List Item - Display for MQC reference/portable activation
 *
 * Shows in:
 * - Activity options screen (current activation)
 * - QSO list (when logging)
 *
 * Phase 1 MVP: Displays grid locator + optional name
 */
export function MQCListItem ({ activityRef, style, styles, onPress, onRemoveReference }) {
  const title = activityRef?.name
    ? `${Info.shortName} ${activityRef.ref}: ${activityRef.name}`
    : `${Info.shortName} ${activityRef.ref}`

  return (
    <H2kListItem
      style={{ paddingRight: styles.oneSpace * 1 }}
      titlePrimary={`${Info.shortName} ${activityRef?.ref}`}
      titleSecondary={activityRef?.name}
      description={activityRef?.grid ? `Grid: ${activityRef.grid}` : ''}
      onPress={onPress}
      leftIcon={Info.icon}
      rightIcon={onRemoveReference && 'minus-circle-outline'}
      onPressRight={onRemoveReference && (() => onRemoveReference(activityRef.ref))}
    />
  )
}
