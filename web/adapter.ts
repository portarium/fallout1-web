import { mount, language, falloutAdapter } from '@portarium/web-launcher'
import metadata from './portarium.json'
import cover from './fallout.webp'

declare const PORT_BUILD: { source: string; version: string; engine: string }

mount(
    document.querySelector('#app')!,
    falloutAdapter('fallout1', language, metadata, cover, PORT_BUILD),
)
