# Gerador de Orçamentos Simples (moderno, offline)

Projeto **separado** do site atual, feito com tecnologias atuais:

- **Vite + React + TypeScript**
- **MUI** (biblioteca de componentes)
- **PWA offline** com `vite-plugin-pwa` (Workbox)
- **Persistência local** via **IndexedDB** (Dexie)
- **Geração de PDF** via **jsPDF + AutoTable**

## Requisitos

- Node.js 20+ (recomendado)

## Rodar em desenvolvimento

```bash
cd /workspace/gerador-orcamentos-simples-modern
npm install
npm run dev
```

## Build/preview (simula produção + PWA)

```bash
npm run build
npm run preview
```

## Dados

Tudo é salvo **localmente no navegador** (IndexedDB). Não existe login e não há backend.

