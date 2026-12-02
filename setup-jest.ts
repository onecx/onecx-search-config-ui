// setup-jest.ts
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone'

const globalObj = globalThis as any
const options = globalObj.ngJest?.testEnvironmentOptions || {}

setupZoneTestEnv(options as any)

// Prevent jsdom postMessage timeouts from firing after a test environment is destroyed.
Object.defineProperty(globalThis.window, 'postMessage', {
  configurable: true,
  value: jest.fn()
})

if (globalObj.ngJest) {
  delete globalObj.ngJest
}

/* eslint-disable @typescript-eslint/no-empty-function */
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

/* fixes a bug with jsdom: ignoring this error message in log */
const originalConsoleError = console.error
type Err = { message: string }
console.error = (message, ...optionalParams) => {
  try {
    if (message?.includes('Error: Could not parse CSS stylesheet')) return
  } catch (err) {
    ;(err as Err).message = `Error in console.error`
    return
  }
  originalConsoleError(message, ...optionalParams)
}

/* Mock matchMedia for tests */
Object.defineProperty(globalThis, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn()
  }))
})

globalThis.matchMedia =
  globalThis.matchMedia ||
  function () {
    return {
      addListener: () => {},
      removeListener: () => {}
    }
  }

// @ts-expect-error https://thymikee.github.io/jest-preset-angular/docs/getting-started/test-environment
globalThis.ngJest = {
  testEnvironmentOptions: {
    errorOnUnknownElements: true,
    errorOnUnknownProperties: true
  }
}
