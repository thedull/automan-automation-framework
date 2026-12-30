import { defineProfile } from '../../core/app-profile.ts';

/**
 * Sauce Demo ("Swag Labs"), the public practice shop.
 * Persona usernames are published on its login page, so they are not secrets.
 * The shared password still comes from the environment, to rehearse the real process.
 */
export default defineProfile({
  name: 'saucedemo',
  displayName: 'Sauce Demo (Swag Labs)',
  baseURL: 'https://www.saucedemo.com',
  allowedHosts: ['www.saucedemo.com'],
  testIdAttribute: 'data-test',
  defaultUser: 'standard',
  signedInPath: '/inventory.html',
  // The session cookie expires 10 minutes after sign-in.
  sessionMaxAgeMinutes: 8,
  // The login page prints the shared demo password; keep it out of recorded evidence.
  redactTestIds: ['login-password'],
  users: {
    standard: {
      description: 'Normal shopper; everything works',
      usernameEnv: 'SAUCE_USERNAME',
      passwordEnv: 'SAUCE_PASSWORD',
    },
    lockedOut: {
      description: 'Account is locked; sign-in must be refused',
      username: 'locked_out_user',
      passwordEnv: 'SAUCE_PASSWORD',
      canSignIn: false,
    },
    problem: {
      description: 'Deliberately broken catalogue and forms',
      username: 'problem_user',
      passwordEnv: 'SAUCE_PASSWORD',
    },
    performanceGlitch: {
      description: 'Slow responses',
      username: 'performance_glitch_user',
      passwordEnv: 'SAUCE_PASSWORD',
    },
    error: {
      description: 'Deliberate errors in cart and checkout',
      username: 'error_user',
      passwordEnv: 'SAUCE_PASSWORD',
    },
    visual: {
      description: 'Deliberate visual defects',
      username: 'visual_user',
      passwordEnv: 'SAUCE_PASSWORD',
    },
  },
  faults: [
    { id: 'problem-user', description: 'Broken images, sorting and form fields', user: 'problem' },
    { id: 'error-user', description: 'Cart and checkout actions fail', user: 'error' },
    { id: 'visual-user', description: 'Layout and price display defects', user: 'visual' },
  ],
});
