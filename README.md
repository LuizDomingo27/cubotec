# Cubotec

Cubo mágico com símbolos de tecnologia, no navegador. O projeto está na **entrega 1**: um protótipo com três visuais, para escolher um.

## Rodar o protótipo

Precisa do Node.js 24.

```powershell
npm ci
```

```powershell
npm run prototipo
```

Abre no navegador do computador. Para ver no celular, na mesma rede Wi-Fi, use o endereço `Network` que aparece no terminal, seguido de `/prototipo-visual.html`.

Os visuais também abrem direto: `?visual=escuro`, `?visual=claro` ou `?visual=colorido`.

## Verificar

| Comando                | O que faz                 |
| ---------------------- | ------------------------- |
| `npm test`             | Testes das regras do cubo |
| `npm run typecheck`    | Tipos                     |
| `npm run lint`         | Padrões de código         |
| `npm run format:check` | Formatação                |

## Pastas

- `src/domain/`: regras do cubo, sem depender de tela.
- `src/presentation/prototipo-visual/`: protótipo descartável, apagado depois da escolha.
- `tests/`: testes automáticos.
- `docs/decisoes.md`: o que foi decidido e por quê.
- `CONTEXT.md`: o significado de cada termo do jogo.
- `regras.md`: como o trabalho é feito.
