# Banco CLARO • Internet banking acessível

Protótipo estático em HTML, CSS e JavaScript de um internet banking em que a
pessoa paga a fatura do cartão de crédito. Projeto final de SCC0580
(Acessibilidade em Sistemas Computacionais), com foco em pessoas idosas e autistas.

## Executar

Na pasta do projeto:

```sh
python3 -m http.server 8000
```

Abra `http://localhost:8000/preview/`. O VLibras e a fotografia precisam de conexão à internet.

## Caminho feliz

1. `index.html`: apresentação da tarefa. **Abrir banco** leva ao banco.
2. `banco.html`: início → **Pagar fatura** → escolher valor → conferir → comprovante.

O cabeçalho de todas as páginas tem aumento e diminuição da fonte, alto contraste
e tradução para Libras. As preferências ficam salvas no navegador.

## Comparação gravada

Em **Configurações → Recursos de acessibilidade**, a chave liga a versão sem
acessibilidade, que reúne as barreiras dos casos "Problema" das entregas
anteriores. Para preparar uma sessão direto por link:

- `banco.html?modo=acessivel`
- `banco.html?modo=nao-acessivel`

**Reiniciar simulação** devolve a fatura ao estado em aberto entre participantes.

## Documento de entrega

- [PDF de entrega](docs/entrega.pdf)
- [Versão editável](docs/entrega.html)

## Arquivos

| Arquivo | Função |
|---|---|
| `palette.css` | Tokens de cor, normais e de alto contraste |
| `base.css` / `a11y.js` | Cabeçalho, recursos de acessibilidade, configurações e rodapé compartilhados |
| `index.html`, `intro.css` | Boas-vindas e apresentação da tarefa |
| `banco.html`, `banco.css`, `banco.js` | Banco nas versões acessível e sem acessibilidade |
| `docs/entrega.html` / `docs/entrega.pdf` | Documento complementar da entrega |

O workflow em `.github/workflows/static.yml` publica a branch `main` no GitHub Pages.
