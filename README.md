# Banco CLARO • Acessibilidade TEA

Protótipo estático em HTML, CSS e JavaScript para simular o pagamento total ou
mínimo de uma fatura de cartão de crédito, com duas versões: acessível e não
acessível (para comparação).

A página inicial agora é `preview/index.html`, com a experiência imersiva de
entrada (leitura da digital) antes de acessar o banco.

## Executar

Na pasta do projeto:

```sh
python3 -m http.server 8000
```

Abra `http://localhost:8000` no navegador (redireciona para `/preview/`).

## Projeto final de acessibilidade

A versão principal fica em `preview/`. A versão anterior (sem tela de entrada)
permanece disponível em `preview/banco.html`.

- [Documento complementar em PDF](docs/entrega.pdf)
- [Versão editável do documento](docs/entrega.html)

O repositório contém um workflow para publicar a branch `main` no GitHub Pages.
