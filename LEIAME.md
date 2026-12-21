# Pintar: app de pintura para iPad (PWA)

App de colorir para criança, instalável na tela inicial do iPad, em tela cheia e offline.
Sem login, sem anúncios e sem nenhum acesso à internet além dos próprios arquivos do app.
As pinturas ficam só no iPad (IndexedDB).

## Estrutura

```
app/                      tudo que é publicado
  index.html              telas
  css/app.css             visual
  js/app.js               navegação, galeria, salvamento
  js/pintura.js           pincel, lápis, spray, borracha, desfazer, Apple Pencil
  js/banco.js             IndexedDB (pinturas salvas)
  sw.js                   funcionamento offline
  manifest.webmanifest    instalação na tela inicial
  icones/                 ícone do app
  desenhos/
    lista.json            GERADO automaticamente, não editar
    fadas/                uma pasta por categoria
      _info.json          nome, emoji, cor e ordem do botão (opcional)
      fada.svg ...
ferramentas/
  gerar-lista.mjs         lê as pastas e gera desenhos/lista.json
  criar-desenhos-teste.mjs  recria os desenhos de teste (não precisa usar)
.github/workflows/publicar.yml  publica no GitHub Pages a cada envio
```

## Adicionar desenhos

1. Coloque o arquivo na pasta da categoria, por exemplo `app/desenhos/animais/leao.svg`.
   - SVG ou PNG, contorno preto e fundo transparente.
   - Formato deitado 4:3 (ex.: 1600×1200) aproveita melhor a tela; outros formatos também funcionam.
   - SVG precisa ter `width` e `height` na tag `<svg>`.
   - O nome do arquivo vira o nome do desenho (`leao-bravo.svg` → "Leao bravo").
2. Nova categoria: crie uma pasta nova (ex.: `app/desenhos/dinossauros/`) e, se quiser,
   um `_info.json`:
   ```json
   { "nome": "Dinossauros", "emoji": "🦕", "cor": "#26a69a", "ordem": 6 }
   ```
3. No GitHub, a lista é gerada sozinha ao enviar. Testando no computador, rode antes:
   `node ferramentas/gerar-lista.mjs`

Arquivos e pastas que começam com `_` ou `.` são ignorados.

## Testar no computador

```
node ferramentas/gerar-lista.mjs
cd app && python3 -m http.server 8000
```
Abra http://localhost:8000. No iPad, pela rede de casa (http://IP-do-computador:8000), o app abre e
pinta, mas **não** funciona offline: o iPad só ativa o modo offline em endereço https.

## Publicar no GitHub Pages (recomendado)

1. Envie esta pasta para um repositório no GitHub (branch `main`).
2. No repositório: Settings → Pages → Source: **GitHub Actions**.
3. Cada envio publica o app em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Instalar no iPad

1. Abra o endereço no **Safari**.
2. Botão Compartilhar → **Adicionar à Tela de Início**.
3. Abra pelo ícone "Pintar" uma vez com internet, navegue pelas categorias, e pronto: depois funciona offline.

Desenhos novos aparecem na próxima vez que o app abrir com internet.

## Para deixar ela "presa" no app

Ajustes → Acessibilidade → **Acesso Guiado**: ligue e defina um código. Abra o app e dê
três cliques no botão lateral (ou no botão de início) para travar o iPad nele. Para sair, três
cliques de novo e o código.

## Uso

- Toque no desenho para pintar. O contorno preto nunca é apagado, nem pela borracha.
- Funciona com dedo e Apple Pencil (a pressão do Pencil muda a espessura; a palma da mão é ignorada).
- Desfazer volta até 10 passos.
- Salva sozinho ao sair do desenho, ao fechar ou minimizar o app, e alguns segundos depois de cada traço.
- Meus desenhos: toque para continuar pintando; **segure 1 segundo** para apagar (pede confirmação).

## Trocar a paleta

As cores estão no início de `app/js/app.js` (`const CORES = [...]`), na ordem em que aparecem.

## Observações

- As pinturas ficam guardadas no app instalado. Se o app for removido da tela inicial, elas são apagadas junto.
- Ao mudar algum arquivo do app (não os desenhos), troque `pintar-v1` em `app/sw.js` para `pintar-v2` etc.
