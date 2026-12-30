// Run against a local server or Pages in a fresh, disposable browser context.
// Synthetic fixtures only. No Fallout installation is required.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFile } from 'node:fs/promises'

const require = createRequire(resolve(process.env.LAUNCHER_DIR || 'out/web-launcher', 'package.json'))
const { chromium, expect } = require('@playwright/test')
const { zipSync, unzipSync } = require('fflate')
const site = process.env.SITE || 'http://127.0.0.1:8000/'
const browser = await chromium.launch({ channel: 'chrome' })
try {
    const page = await browser.newPage({ locale: 'en-US' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('dialog', dialog => dialog.accept())
    await page.goto(site)
    await expect(page).toHaveTitle('Fallout: Community Edition — Portarium')
    await expect(page.locator('h1')).toHaveText('Fallout')
    await expect(page.locator('#home')).toHaveJSProperty('inert', false)
    await page.evaluate(async () => {
        localStorage.setItem('fallout1-ce-settings', JSON.stringify({ resolution: '800x600', scale: true }))
        // Simulate an existing legacy IDBFS slot before the new adapter starts.
        await new Promise((resolve,reject) => {
            const path = '/game/DATA/SAVEGAME'
            const request = indexedDB.open(path, 21)
            request.onupgradeneeded = () => {
                const db = request.result
                const files = db.createObjectStore('FILE_DATA')
                files.createIndex('timestamp', 'timestamp')
                const timestamp = new Date()
                files.put({timestamp,mode:0o40777},path+'/SLOT09')
                files.put({timestamp,mode:0o100666,contents:Uint8Array.of(9)},path+'/SLOT09/SAVE.DAT')
            }
            request.onerror = () => reject(request.error)
            request.onsuccess = () => { request.result.close(); resolve() }
        })
        const dir = await (await navigator.storage.getDirectory()).getDirectoryHandle('fallout1', { create: true })
        async function write(parent, name, data) {
            const handle = await parent.getFileHandle(name, { create: true })
            const stream = await handle.createWritable()
            await stream.write(data)
            await stream.close()
        }
        await write(dir, 'MASTER.DAT', 'a')
        await write(await dir.getDirectoryHandle('DATA', { create: true }), 'test', 'b')
        await write(dir, 'manifest.json', JSON.stringify({ files: [
            {path:'MASTER.DAT',size:1},{path:'DATA/test',size:1}
        ] }))
    })
    await page.reload()
    await expect(page.locator('#play')).toBeEnabled()
    await page.click('#options summary')
    await expect(page.getByLabel('Resolution')).toHaveValue('800x600')
    await expect(page.getByLabel('Double pixels')).toBeChecked()
    for (const [setting, hint] of [['Resolution', '640 × 480'], ['Display', 'Stretch'], ['Double pixels', '2 × 2']]) {
        await page.getByText(setting, { exact: true }).hover()
        await expect(page.getByRole('tooltip')).toContainText(hint)
    }
    await page.keyboard.press('Escape')
    await expect(page.getByRole('tooltip')).toHaveCount(0)
    await page.click('#saves summary')
    await expect(page.locator('#saved')).toContainText('SLOT09')
    for (const n of [1,2]) {
        await page.locator('#backup').setInputFiles({
            name:'save.zip',mimeType:'application/zip',
            buffer:Buffer.from(zipSync({'SLOT01/SAVE.DAT':Uint8Array.of(n)}))
        })
        await expect(page.locator('#saved')).toContainText('SLOT0'+n)
    }
    await page.reload()
    await page.click('#saves summary')
    await expect(page.locator('#saved')).toContainText('SLOT02')
    const pending=page.waitForEvent('download')
    await page.click('#export')
    const archive=unzipSync(await readFile(await (await pending).path()))
    expect(archive['SLOT01/SAVE.DAT'][0]).toBe(1)
    expect(archive['SLOT02/SAVE.DAT'][0]).toBe(2)
    expect(archive['SLOT09/SAVE.DAT'][0]).toBe(9)
    expect(errors).toEqual([])
    console.log('Legacy installation, settings, IDBFS and ZIP round trip passed')
} finally {
    await browser.close()
}
