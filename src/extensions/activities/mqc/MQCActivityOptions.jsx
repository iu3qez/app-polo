/*
 * Copyright ©️ 2025 Sebastian Delmont <sd@ham2k.com>
 *
 * This Source Code Form is subject to the terms of the Mozilla Public License, v. 2.0.
 * If a copy of the MPL was not distributed with this file, You can obtain one at https://mozilla.org/MPL/2.0/.
 */

import React, { useState, useMemo, useCallback } from 'react'

import { filterRefs, replaceRefs } from '@ham2k/lib-qson-tools'

import { H2kButton, H2kListRow, H2kListSection, H2kSimpleTextInput, H2kText } from '../../../ui'

import { Info } from './MQCInfo'
import { MQCListItem } from './MQCListItem'

/**
 * MQC Activity Options Screen
 *
 * Phase 1 MVP: Portable mode only (grid locator input)
 *
 * User enters their grid locator (e.g., JN45mp) which will be used
 * as MY_SIG_INFO in ADIF export: MY_SIG=MQC, MY_SIG_INFO=JN45mp
 *
 * Future: Phase 2 will add reference selection from CSV database
 */
export function MQCActivityOptions ({ styles, operation, settings, refs: allRefs, setRefs }) {
  const activityRefs = useMemo(() => filterRefs(allRefs, Info.activationType).filter(ref => ref.ref), [allRefs])

  const title = useMemo(() => {
    if (activityRefs?.length === 0) return 'MQC Portable Activation'
    else return 'Activating MQC:'
  }, [activityRefs])

  const [grid, setGrid] = useState('')
  const [name, setName] = useState('')

  const handleAddPortable = useCallback((gridLocator, locationName) => {
    const cleanGrid = gridLocator?.trim().toUpperCase()
    if (!cleanGrid) return

    const data = {
      type: Info.activationType,
      ref: cleanGrid,  // Grid locator used as reference
      name: locationName?.trim() || '',
      grid: cleanGrid
    }

    setRefs(replaceRefs(allRefs, Info.activationType, [...activityRefs.filter(r => r.ref !== data.ref), data]))

    // Clear inputs after adding
    setGrid('')
    setName('')
  }, [activityRefs, allRefs, setRefs])

  const handleRemoveReference = useCallback((ref) => {
    setRefs(replaceRefs(allRefs, Info.activationType, activityRefs.filter(r => r.ref !== ref)))
  }, [activityRefs, allRefs, setRefs])

  return (
    <>
      {/* Current activation */}
      <H2kListSection title={title}>
        {activityRefs.length === 0 ? (
          <H2kListRow>
            <H2kText style={{ color: styles.theme.colors.onSurfaceDisabled }}>
              No activation set. Add your grid locator below.
            </H2kText>
          </H2kListRow>
        ) : (
          activityRefs.map((ref) => (
            <MQCListItem
              key={ref.ref}
              activityRef={ref}
              styles={styles}
              onRemoveReference={handleRemoveReference}
            />
          ))
        )}
      </H2kListSection>

      {/* QRP Warning */}
      <H2kListSection>
        <H2kListRow>
          <H2kText style={{ color: styles.theme.colors.warning }}>
            {Info.qrp.warningMessage}
          </H2kText>
        </H2kListRow>
      </H2kListSection>

      {/* Add portable activation */}
      <H2kListSection title="Add Portable Activation">
        <H2kListRow style={{ paddingBottom: styles.oneSpace * 1 }}>
          <H2kSimpleTextInput
            label="Grid Locator"
            placeholder="JN45mp"
            value={grid}
            onChangeText={text => setGrid(text)}
            autoCapitalize="characters"
          />
        </H2kListRow>
        <H2kListRow style={{ paddingBottom: styles.oneSpace * 1 }}>
          <H2kSimpleTextInput
            label="Location Name (Optional)"
            placeholder="Monte Rosa, Rifugio XYZ, etc."
            value={name}
            onChangeText={text => setName(text)}
          />
        </H2kListRow>
        <H2kListRow>
          <H2kButton
            icon="plus-circle"
            mode="contained"
            disabled={!grid || grid.trim().length < 4}
            onPress={() => handleAddPortable(grid, name)}
          >
            Add MQC Portable
          </H2kButton>
        </H2kListRow>
      </H2kListSection>

      {/* Future Phase 2 hint */}
      <H2kListSection>
        <H2kListRow>
          <H2kText style={{ fontSize: styles.normalFontSize * 0.9, color: styles.theme.colors.onSurfaceDisabled }}>
            📍 In Phase 2: Reference selection from nearby locations will be added
          </H2kText>
        </H2kListRow>
      </H2kListSection>
    </>
  )
}
