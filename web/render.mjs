// Optional integration check. Only select the local files after going offline.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(resolve(process.env.LAUNCHER_DIR || 'out/web-launcher', 'package.json'))
const { chromium, expect } = require('@playwright/test')
const folder = process.env.FALLOUT_DIR
if (!folder) throw Error('Set FALLOUT_DIR to your Fallout installation')
const site = process.env.SITE || 'http://127.0.0.1:8000/'
const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] })
try {
    const page = await browser.newPage({
        locale: 'en-US',
        viewport: { width: 1512, height: 982 },
        deviceScaleFactor: 2,
    })
    await page.goto(site)
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null)
    await page.context().setOffline(true)
    await page.reload()
    await expect(page.locator('#home')).toHaveJSProperty('inert', false)
    page.on('dialog', dialog => dialog.dismiss())
    await page.locator('input[webkitdirectory]').setInputFiles(folder)
    await expect(page.locator('#home')).toHaveJSProperty('inert', false, {timeout:120000})
    await page.click('#play')
    const canvas = page.locator('#game canvas')
    await expect(canvas).toBeVisible({timeout:60000})
    // The logical 640 × 480 image must fill a 2x SDL drawable.
    await expect(canvas).toHaveJSProperty('width', 1280)
    await expect(canvas).toHaveJSProperty('height', 960)
    for (const [width, height] of [[1512, 982], [1512, 740], [900, 800]]) {
        await page.setViewportSize({width, height})
        await expect(page.locator('#game')).toHaveCSS('height', height + 'px')
        for (const target of ['header', 'footer', '.toolbar']) {
            await expect(page.locator(target)).toBeHidden()
        }
        const image = await canvas.boundingBox()
        expect(image.width).toBeCloseTo(Math.min(width, height * 4/3), 1)
        expect(image.width/image.height).toBeCloseTo(4/3, 2)
        expect(2*image.x + image.width).toBeCloseTo(width, 1)
        expect(2*image.y + image.height).toBeCloseTo(height, 1)
    }
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#exit')).toBeVisible()
    await page.click('#exit')
    await expect(page.locator('#play')).toBeEnabled({ timeout: 30000 })
    await page.setViewportSize({width:1280, height:800})
    await page.click('#options summary')
    await page.getByLabel('Resolution').selectOption('1024x768')
    await page.click('#play')
    await expect(canvas).toBeVisible({timeout:60000})
    await expect(canvas).toHaveCSS('width', '1024px')
    await expect(canvas).toHaveCSS('height', '768px')
    await expect(page.locator('header')).toBeHidden()
    await expect(page.locator('.toolbar')).toBeHidden()
    await expect(page.locator('#version')).toBeVisible()
    expect(await page.locator('footer').innerText()).toBe(await page.locator('#version').innerText())
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(800)
    await page.keyboard.press('Shift+Tab')
    await expect(page.locator('#exit')).toBeVisible()
    console.log('HiDPI, viewport fit, launcher return and compact 1024x768 frame passed')
} finally {
    await browser.close()
}
