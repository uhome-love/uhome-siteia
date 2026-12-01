# Conter o gasto do Mapbox

## O que os números mostram
- Novembro: 126.504 carregamentos de mapa (faixa grátis: 50 mil) e 1.462 imagens estáticas.
- Até 18/11 o uso era quase zero. Em 19/11 saltou para ~36 mil num dia e ficou entre 3 mil e 15 mil por dia.
- 19/11 é o dia das mudanças "mapa pré-carregado" na Busca e "mapa com prévia imediata" no Imóvel (as imagens estáticas também começam nesse dia).
- Visitas reais com mapa: ~1.700 por semana. Ou seja, o site está criando muitos mapas por visita, ou alguém de fora está usando a chave.

## Passo 1 — Confirmar a causa (antes de mexer)
- Abrir Busca e Imóvel no navegador de teste (celular e computador) e contar quantos mapas o Mapbox cobra por visita: ao abrir, ao filtrar, ao rolar, ao mudar de página da busca e ao voltar.
- Verificar se o mapa da Busca é destruído e recriado ao mudar filtros ou endereço, e se o mapa do Imóvel carrega sozinho em toda visita (hoje ele começa a 800 px antes de aparecer).

## Passo 2 — Correções no site (sem mudar a aparência)
- Imóvel: mostrar só a imagem estática do mapa (barata) e carregar o mapa interativo apenas quando a pessoa tocar nele.
- Busca: garantir um único mapa por visita; mudar filtro, página ou área move o mesmo mapa, nunca cria outro.
- Celular: mapa da Busca continua só ao tocar em "Mostrar mapa".
- Robôs e testes automáticos não carregam mapa interativo.
- Teste automático que falha se uma visita criar mais de um mapa.

## Passo 3 — Proteger a conta (feito por você no Mapbox, eu passo o passo a passo)
- Restringir a chave aos endereços uhome.com.br e à prévia da Lovable, para ninguém usar de outro site.
- Criar alerta de uso em "Add usage notification" (ex.: 40 mil carregamentos no mês).

## Resultado esperado
- Cerca de 1 mapa por visita à Busca no computador e quase nenhum no Imóvel, ficando dentro da faixa grátis com o movimento atual.
- Depois de você publicar, conferimos no gráfico do Mapbox em 2–3 dias.

## Detalhes técnicos
- `src/components/PropertyMap.tsx`: IntersectionObserver com rootMargin 800px inicia `mapboxgl.Map` em toda visita; trocar por início no clique, mantendo o fundo `styles/v1/.../static`.
- `src/components/SearchMap.tsx`: efeito de criação depende de `[navigate]` e limpa `initRef` no retorno; checar remontagens (Suspense/`mobile`/chaves em `SearchExperience.tsx`, `Search.tsx`) e prender a uma instância.
- Contagem no teste: requisições a `api.mapbox.com/map-sessions` / estilo por visita (Playwright).
- Geocodificação da sincronização Jetimob descartada como causa (1 execução em 30 dias, 6 imóveis sem coordenada).
