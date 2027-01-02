# Theks AI Infra

[English](README.md) · [Contribuição](CONTRIBUTING.md) · [Segurança](SECURITY.md) · [Licença Apache 2.0](LICENSE)

Infraestrutura compartilhada de engenharia de software assistida por IA. Nosso propósito é transformar agentes de desenvolvimento em colaboradores responsáveis, que compreendem o projeto, verificam evidências, respeitam seus limites e evoluem o conhecimento sem que o desenvolvedor tenha de repetir instruções a cada sessão.

## O que fazemos

- **Descoberta de projeto:** identificar a stack, versões, banco de dados, arquitetura, testes e regras de negócio; propor especialistas somente onde fizer sentido.
- **Clean Code:** nossa skill autoral para implementação, refatoração e revisão de software sustentável.
- **Análise de causa raiz:** investigar regressões com evidências do Git e propor testes para evitar recorrências.
- **Documentação oficial:** verificar APIs, comportamento e compatibilidade conforme a versão real de linguagens, frameworks e bancos.
- **Gestão de contexto:** manter a documentação e os agentes alinhados ao código, sem duplicar fontes de verdade.
- **Eficiência:** reduzir leituras repetidas, saídas extensas e delegações desnecessárias, preservando evidências e testes.
- **Revisão:** aplicar critérios técnicos, segurança, testes e aprovação antes de concluir alterações críticas.

## Como funciona

Orca ADE/OpenCode executam as sessões; o OpenAgentsControl coordena os agentes existentes. Nossas skills e comandos de projeto padronizam o fluxo e a CLI instala/atualiza as ferramentas compartilhadas. Agentes especialistas e regras de negócio ficam no projeto correspondente, não no repositório global. Context Mode otimiza o contexto quando instalado e autorizado.

## Objetivos

1. Padronizar a qualidade e o processo de engenharia em qualquer projeto.
2. Evitar que a IA repita erros e perca conhecimento a cada nova sessão.
3. Garantir que decisões técnicas sejam verificáveis, apoiadas por documentação oficial e código.
4. Simplificar instalação, atualização e diagnóstico dos ambientes de desenvolvimento.
5. Diminuir o consumo desnecessário de tokens sem comprometer a qualidade.

## Situação atual

A versão 0.4.0 oferece sete skills, uma CLI de instalação/atualização e os comandos `/theks-onboard` e `/theks-sync`. O onboarding analisa e propõe alterações de configuração; é necessário aprovar a criação dos agentes e verificar o funcionamento real no projeto. A instalação base foi validada no Linux com OpenCode V2; os novos fluxos precisam de validação no host. A memória persistente do Fabio Akita tem piloto opcional para Linux/WSL: o instalador prepara o binário versionado e verifica o SHA-256 oficial, mas ainda não ativa servidor, MCP ou captura de sessões.

Veja [instalação e uso](README.md#automated-opencode-setup-v040), [especialistas](README.md#project-specific-specialists), [skills](README.md#contents) e [piloto de memória](integrations/memory/README.md). O repositório agora é público: a instalação por HTTPS não exige chave SSH ou conta GitHub. O pacote ainda não foi publicado no npm.

```bash
npx --yes --package=git+https://github.com/motheks/Theks-AI-Infra.git#main -- theks-ai-infra install
```

Quem instalou a versão privada por SSH deve executar `install` uma vez para registrar a origem HTTPS (preserve alterações locais antes disso) e conferir `npx skills list --global`. Para atualizar, use o mesmo comando com `update`.

## Como contribuir

Abra uma issue ou um pull request com o problema, a proposta, os testes e as referências oficiais relevantes. Os PRs passam por validações automatizadas no GitHub Actions e revisão do mantenedor, sem aprovação automática. Não inclua credenciais, informações de clientes, cópias de código privado, dados de produção ou memórias de outros projetos.

## Licença

Apache 2.0 para o conteúdo original do projeto. Materiais e ferramentas de terceiros mantêm suas próprias licenças. A Clean Code foi desenvolvida por Matheus (@motheks). Consulte [NOTICE](NOTICE).

## Atualizações de dependências

O manifesto central fixa versões do AI Memory, Context Mode e Skills CLI. OpenAgentsControl é acompanhado sem modificar a instalação de cada projeto. O workflow diário propõe versões novas e alterações do manifesto em PR, sem mudar os pins ativos da main nem fazer merge automático. Veja [governança de dependências](integrations/dependencies/README.md).

## Segurança operacional (prévia de descoberta)
Após instalar, use a mesma chamada npx com `theks-ai-infra configure` para declarar dev/staging/prod/mixed/unknown e acesso à produção. `security scan` inventaria apenas presença de marcadores locais e nomes de variáveis selecionadas; `security status` mostra a declaração. Sem segredos, sondagens de rede, alterações de serviços ou bloqueios técnicos. DEV tem autonomia rotineira; operações sensíveis exigem destino verificado. O perfil editável pelo usuário não é uma barreira de segurança.

Managed Runners (prévia): `run discover`, `run init --adapter=laravel --plan`, `run init --adapter=laravel`, `run migrate --plan`. Manifesto reutilizável sem sobrescrita. Execução bloqueada até validação efetiva do destino. Toda migration deve ser comunicada antes e reportada depois.

## Architecture Guard

O guard é somente leitura e avalia arquivos de código rastreados pelo Git. Use `node bin/theks-ai-infra.mjs architecture scan` para consultar linhas e frequência de alterações. Para limitar a leitura, use `--changed --base=REF` ou repita `--path=PATH` para arquivos específicos. Para comparar, use `architecture check --base=REF` ou `--baseline=FILE`. `architecture report --json` produz um snapshot que pode ser salvo por redirecionamento e usado como baseline. `--strict` exige comparação e só falha por crescimento acima do limiar configurado. Tamanho e frequência isolados geram avisos. Configure limites com `--config=FILE` e consulte a seção Architecture Guard do README principal para opções e limitações. A avaliação contextual de responsabilidades e consumidores continua obrigatória. A orientação de reutilização se inspira em Ponytail, de DietrichGebert, sem instalação automática.
