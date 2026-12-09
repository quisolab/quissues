# Política de segurança

O Quissues existe para mostrar falhas de segurança e como corrigi-las. Por isso, levamos a sério qualquer falha no
próprio Quissues.

## Como reportar uma vulnerabilidade

**Não abra uma issue pública** e não comente a falha em pull requests, redes sociais ou grupos. Uma issue pública avisa
todo mundo antes da correção.

Reporte de forma privada, por um destes caminhos:

1. **GitHub:** na aba **Security** do repositório, clique em **Report a vulnerability**. Só os mantenedores veem.
2. **E-mail:** [contato@quisolab.com](mailto:contato@quisolab.com), com o assunto "Vulnerabilidade no Quissues".

Inclua, se puder:

- o que a falha permite fazer (ex.: ler dados de outra pessoa, entrar no `/admin` sem senha);
- o passo a passo para reproduzir;
- a página ou rota afetada;
- como você acha que dá para corrigir (opcional).

## O que esperar

- Resposta confirmando o recebimento em até **3 dias úteis**.
- Avaliação e plano de correção em até **10 dias úteis**, com atualizações enquanto a gente trabalha nisso.
- Depois da correção no ar, a gente combina com você a divulgação e, se quiser, dá o crédito pela descoberta.

## Regras para testar

- Teste só no seu ambiente local (veja o [CONTRIBUTING.md](CONTRIBUTING.md)) ou com o mínimo de impacto no site no ar.
- Não acesse, altere ou apague dados de outras pessoas além do necessário para provar a falha.
- Não faça ataques de negação de serviço, spam nos formulários nem engenharia social.

## Versões cobertas

Só a versão atual, a que está no ar e na branch `main`.
