import { defineConfig } from 'orval'

/** Contrato da API do Backend_Server, mantido no frontend: docs/openapi/openapi.yaml. */
const openapiTarget = './docs/openapi/openapi.yaml'

/**
 * Layout padrão Orval (clean-safe):
 *   src/api/custom-fetcher.ts     → manual
 *   src/api/generated/            → só código gerado (workspace)
 *     models/                     → tipos TS
 *     zod/                        → schemas Zod
 *     <tag>.ts                    → hooks react-query
 */
export default defineConfig({
  api: {
    input: {
      target: openapiTarget,
    },
    output: {
      workspace: './src/api/generated',
      mode: 'tags',
      target: './endpoints.ts',
      schemas: './models',
      client: 'react-query',
      clean: true,
      namingConvention: 'kebab-case',
      // X-Client-Id é header obrigatório nos endpoints de autenticação da API.
      headers: true,
      override: {
        mutator: {
          // Relativo ao workspace (generated/) - ficheiro manual fica em src/api/
          path: '../custom-fetcher.ts',
          name: 'useCustomFetch',
        },
      },
    },
    hooks: {
      afterAllFilesWrite: 'prettier --write',
    },
  },
  apiZod: {
    input: {
      target: openapiTarget,
    },
    output: {
      mode: 'tags',
      target: './src/api/generated/zod/endpoints.ts',
      client: 'zod',
      clean: true,
      namingConvention: 'kebab-case',
    },
    hooks: {
      afterAllFilesWrite: 'prettier --write',
    },
  },
})
