import { ComponentProps, useContext } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import ContextProvider from 'frontend/state/ContextProvider'
import Stores from './index'

type StoreState = ComponentProps<typeof ContextProvider.Provider>['value']

const meta = {
  title: 'Patterns/Stores page',
  component: Stores,
  parameters: { layout: 'fullscreen' }
} satisfies Meta<typeof Stores>

export default meta

type Story = StoryObj<typeof meta>

const withStores = (
  overrides: (context: StoreState) => Partial<StoreState>
): Story => ({
  decorators: [
    (Story) => {
      const context = useContext(ContextProvider)
      const enabled = {
        ...context,
        steam: { ...context.steam, enabled: true },
        zoom: { ...context.zoom, enabled: true }
      }
      return (
        <ContextProvider.Provider value={{ ...enabled, ...overrides(enabled) }}>
          <Story />
        </ContextProvider.Provider>
      )
    }
  ]
})

export const SomeConnected = withStores(({ epic, itchio }) => ({
  epic: { ...epic, username: 'EpicPlayer' },
  itchio: { ...itchio, username: 'ItchPlayer' }
}))

export const NoneConnected = withStores(() => ({}))
