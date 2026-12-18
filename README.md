# Rio Futevôlei — Cachorrinho Na Rede Produções

Jogo de futevôlei no navegador. Cada pasta é uma versão:

| Pasta | Porta | O que é |
|---|---|---|
| Rio Futevôlei | 8765 | 1.x, primeira versão |
| Rio Futevôlei 2.0 | 8766 | editor de golpes |
| Rio Futevôlei 3.0 | 8767 | balanceamento |
| Rio Futevôlei 4.0 | 8768 | Tilt + Modo História |
| Rio Futevôlei 5.0 | 8769 | Colagem, celular, Modo Evento |
| **Rio Futevôlei 5.2** | 8770 | **versão padrão (atual)** — cópia da 5.0 de 17/12/2026 com as novidades seguintes |
| Segunda Feira | 8769 | cópia da 5.0 (usa a mesma porta da 5.0) |

Para jogar: dentro da pasta, `powershell -ExecutionPolicy Bypass -File serve.ps1 -Port <porta>` e abra `http://localhost:<porta>/`.
Para abrir a versão padrão: `Rio Futevôlei 5.2/Abrir Rio Futevolei 5.2.bat` (porta 8770).
As pastas `Restauracao ...` são backups locais e não vão para o GitHub.
