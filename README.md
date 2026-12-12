# NØXEN — Free Fire Tools

Site estático + Netlify Functions para consultar endpoints documentados do projeto comunitário `PHUCLOC83/api-ff`.

## O que está integrado
- Craftland: consulta de mapa por código (`craftlandInfo`)
- Craftland: perfil do criador por UID (`craftlandProfile`)
- Conta (`account`)
- Estatísticas (`playerstats`)
- Lista de desejos (`wishlistitems`)
- Guilda (`guildInfo`)

A interface não fabrica campos nem imagens. O endpoint de mapa exemplificado no README do provedor não documenta uma URL de capa; se a API não retornar imagem, o site não tem como exibi-la.

## Publicar na Netlify
1. Extraia o ZIP.
2. Envie a pasta para um repositório GitHub (ou use o deploy manual da Netlify, se a opção estiver disponível na sua conta).
3. Na Netlify, escolha **Add new site → Import an existing project** e conecte o repositório.
4. Build command: deixe vazio. Publish directory: `.`. Functions directory: `netlify/functions` (já definido em `netlify.toml`).
5. Publique. Não precisa configurar API key para o provedor documentado neste projeto.
6. Abra o domínio Netlify e teste **Consultar mapa**.

## Testar uma consulta
O site chama sua própria função:
`/.netlify/functions/api/craftlandInfo?region=BR&map_code=%23L21J53`

A função encaminha para:
`https://free-ff-api-src-5plp.onrender.com/api/v1/craftlandInfo?region=BR&map_code=%23L21J53`

Atenção: o README do provedor exemplifica `map_code` com um código longo (ex.: `2D1AA949...`). O código curto `#L21J53` pode não ser aceito por esse endpoint. A integração envia o código digitado sem remover o `#`, devidamente codificado na URL.

## Configuração opcional
A função usa `FREEFIRE_API_BASE` com o host documentado como padrão. Se o provedor mudar, crie uma variável de ambiente na Netlify:
- Key: `FREEFIRE_API_BASE`
- Value: `https://NOVO-HOST`
Depois faça novo deploy.

## Limitações importantes
- A API é de terceiro e pode ficar indisponível, dormir por inatividade, impor limites ou mudar sem aviso.
- O site não tem banco de dados: histórico é salvo no `localStorage` do navegador e não sincroniza entre dispositivos.
- Sem endpoint documentado de busca global de mapas; a pesquisa é por código.
- A API precisa retornar uma imagem para que o site possa mostrar uma capa. O exemplo documentado não contém campo de capa.
- Não há garantia de que todos os endpoints continuem operacionais; teste após publicar.

## Arquivos
- `index.html`, `styles.css`, `app.js`: frontend responsivo.
- `netlify/functions/api.js`: proxy/backend com allowlist, validação e timeout.
- `netlify.toml`: configuração de publicação e roteamento.
