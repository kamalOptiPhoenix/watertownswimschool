import { expect, test } from '@playwright/test'

const BASE = 'http://localhost:3000'

test.describe('Public site', () => {
  test('sends security headers', async ({ request }) => {
    const res = await request.get(`${BASE}/this-page-does-not-exist`)
    const headers = res.headers()
    expect(headers['x-content-type-options']).toBe('nosniff')
    expect(headers['x-frame-options']).toBe('SAMEORIGIN')
    expect(headers['strict-transport-security']).toContain('max-age=')
    expect(headers['x-powered-by']).toBeUndefined()
  })

  test('returns 404 for unknown pages', async ({ request }) => {
    const res = await request.get(`${BASE}/this-page-does-not-exist`)
    expect(res.status()).toBe(404)
  })

  test('admin login page loads', async ({ page }) => {
    await page.goto(`${BASE}/admin/login`)
    await expect(page.locator('input[type="email"], input[name="email"]').first()).toBeVisible()
  })
})
