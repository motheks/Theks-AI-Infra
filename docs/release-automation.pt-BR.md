# Automação de releases

O Release Please roda nos pushes para `main`. Sem configuração do App, usa `GITHUB_TOKEN`, e o GitHub pode exigir aprovação do workflow da PR por um mantenedor. Nesse modo não ocorre merge automático.

## Configuração única

1. Crie um GitHub App do proprietário e instale-o somente em `motheks/Theks-AI-Infra`. Conceda **Contents** e **Pull requests** com leitura e escrita, **Issues** com leitura e escrita e **Checks** somente leitura. Não são necessárias permissões de organização ou administração.
2. Em Settings → Secrets and variables → Actions, crie a variável `RELEASE_APP_ID` com o App ID e o secret `RELEASE_APP_PRIVATE_KEY` com a chave privada PEM do App. Guarde a chave no GitHub Secrets. Nunca a envie no chat ou em commits.
3. Mantenha o ruleset ativo da branch padrão exigindo `Theks validation` do GitHub Actions (integration ID 15368), sem bypass para o App. O workflow verifica essa regra antes do merge. Mantenha checks estritos. A opção de auto-merge do repositório pode permanecer desativada.

O token do App é temporário, limitado ao repositório e às permissões solicitadas, e revogado pela action ao fim do job. O job de release usa o App para criar ou atualizar PRs e iniciar o CI normal. Se faltar um dos valores de configuração, usa `GITHUB_TOKEN`; se a criação do token falhar com a configuração presente, o job falha de forma visível.

Após o sucesso do PR quality gate, um workflow da branch padrão verifica o autor App exato, a branch de release no mesmo repositório, a base main, os três arquivos modificados esperados, as alterações exclusivas de versão e a preservação do histórico do changelog. Verifica o resultado obrigatório para o SHA exato e faz merge pela API com esse SHA esperado. O GitHub continua aplicando todas as regras. Nenhum código da PR é executado ou extraído com o token do App. Outras PRs e releases antigas de `github-actions[bot]` ficam fora da automação. Mudanças no formato da release exigem revisão manual.

Para uma PR antiga criada com `GITHUB_TOKEN` aguardando aprovação, um mantenedor pode selecionar **Approve workflows to run**, aguardar **Theks validation** e revisar e fazer merge normalmente. Configurar o App não altera retroativamente o autor de PRs existentes.

O monitor de dependências também usa essas credenciais do App para enviar a branch e criar a PR de proposta. Ele nunca faz merge. Sem o App, usa `GITHUB_TOKEN`, e o workflow pode exigir aprovação manual.
