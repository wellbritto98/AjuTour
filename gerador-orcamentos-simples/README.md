## Gerador de Orçamentos Simples (offline)

Protótipo de aplicação **web offline (PWA)** para pequenos negócios e prestadores de serviço.

### Funcionalidades

- Cadastro de clientes (local)
- Criação/edição de orçamentos com itens
- Cálculo automático (subtotal, desconto, acréscimo, total)
- Exportação de orçamento em PDF (offline)
- Persistência local via `localStorage`

### Como rodar

Abra o arquivo `index.html` no navegador **ou** sirva a pasta com um servidor estático.

Exemplo com Python:

```bash
python3 -m http.server 8080 --directory gerador-orcamentos-simples
```

Depois acesse `http://localhost:8080`.

### Observações

- Para funcionamento offline, o navegador precisa permitir **Service Worker** (recomendado usar via `http://localhost`).
- Tudo é salvo localmente no navegador (não há login e não há backend).

