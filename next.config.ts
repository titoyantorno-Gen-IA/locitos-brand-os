import type { NextConfig } from 'next'

// Turbopack não suportado em darwin/arm64 sem bindings nativos instalados.
// Usar --webpack até instalar @next/swc-darwin-arm64 ou upgrade do ambiente.
const nextConfig: NextConfig = {}

export default nextConfig
