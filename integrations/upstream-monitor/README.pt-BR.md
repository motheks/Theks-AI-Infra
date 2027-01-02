# Monitor de upstream

O GitHub Actions verifica metadados públicos semanalmente (segunda-feira às 09:43 UTC) e por execução manual em `main`. Nenhum código upstream é baixado ou executado. O job cria ou atualiza uma única issue de revisão por projeto quando a referência muda ou a revisão inicial está pendente. Não altera pins, baselines ou releases.

## Escopo

| Repositório oficial | Sinal |
| --- | --- |
| [Ponytail](https://github.com/DietrichGebert/ponytail) | Commit da branch padrão e release estável mais recente; inspiração, sem instalação |
| [Context Mode](https://github.com/mksglu/context-mode) | Commit da branch padrão |
| [AI Memory](https://github.com/akitaonrails/ai-memory) | Commit da branch padrão |
| [OpenAgentsControl](https://github.com/darrenhinde/OpenAgentsControl) | Commit da branch padrão |
| [Vercel skills CLI](https://github.com/vercel-labs/skills) | Commit da branch padrão |

A mudança de commit é um sinal para triagem. Pode não afetar a integração e exige avaliação humana. A [governança de dependências](../dependencies/README.md) já propõe pins de versões estáveis para quatro integrações. Este monitor não duplica essas propostas. Ele não comprova compatibilidade nem audita commits.

## Revisão e baseline

`baselines.json` registra repositório, canal, referência, data de observação e data de revisão. As referências iniciais foram observadas em 2027-01-02 pelos metadados HEAD do GitHub e pela página da última release do Ponytail. São snapshots aguardando revisão (`reviewedAt: null`), sem auditoria. A primeira execução abre issues mesmo quando as referências não mudaram.

1. Sol revisa o intervalo oficial, comportamento, segurança, compatibilidade e documentação pertinente. Registra evidências e escopo na issue.
2. Luna implementa apenas as mudanças aprovadas em uma branch, executa testes e envia um PR para revisão da Sol. Nenhuma atualização de dependência é implícita.
3. Após a revisão, atualize explicitamente o `ref` para a referência exata revisada e `reviewedAt` para a data da revisão em PR. Atualize `observedAt` se registrar nova observação. Faça merge manual e feche a issue após o merge. Uma issue ainda pendente e fechada será reaberta na próxima execução.

Execute localmente sem escrita com `node scripts/upstream-monitor.mjs`. Aplicam-se limites da API pública. Teste com `node --test tests/upstream-monitor.test.mjs`. O modo de issues usa o token existente do repositório apenas no workflow agendado/manual. Ele roda somente em `main`, com leitura de contents e escrita de issues. As consultas públicas upstream não usam o token; apenas as requisições de issues do repositório o utilizam. Não exige segredos adicionais. As execuções são serializadas; issues duplicadas do bot e paginação incompleta falham para revisão manual. Marcadores de terceiros são ignorados.

## Canais e falhas

Cada projeto pode configurar `commit` (SHA completo), `stable` (tag da release estável mais recente, sem draft), `tag` (primeiro resultado da API de tags) ou `prerelease` (primeira pré-release sem draft nas primeiras 20 releases). Cada canal possui baseline própria. Pré-releases são opcionais e nunca promovidas a estáveis. O canal tag compara nomes e não detecta movimentação de tags; use commit para acompanhar a branch. Release configurada ausente, metadados inválidos, timeout, limite de requisições ou falha da API fazem o job falhar. Todas as leituras upstream terminam antes de escrever issues. Uma falha de escrita pode deixar atualizações parciais, reconciliadas na próxima execução. Textos e URLs fornecidos pelo upstream não são copiados para issues.
