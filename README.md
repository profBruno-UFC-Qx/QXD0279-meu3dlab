# :checkered_flag: Meu 3D Lab

Marketplace de uso de impressoras 3D. Quem tem uma impressora parada anuncia o uso dela, e quem precisa imprimir algo pontual contrata, sem precisar comprar uma.

## Funcionalidades

- **Usuário não logado:** vê a página inicial, a lista e os detalhes das impressoras.
- **Usuário comum:** anuncia e gerencia suas impressoras, contrata impressoras de outros usuários e acompanha os pedidos feitos e recebidos.
- **Administrador:** faz tudo o que o usuário comum faz, consulta os usuários e vê um painel com os totais de usuários e impressões.

## Tecnologias

- **Frontend:** Vue 3, TypeScript, Vite, Quasar, Pinia e Vue Router
- **Backend:** Node.js, Express 5, TypeScript, TypeORM, PostgreSQL e Zod

## Como executar

Com Docker e Docker Compose v2 instalados, na raiz do repositório:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

A aplicação abre em http://localhost:5173 e a documentação da API em http://localhost:3000/docs. As contas de teste estão em [`ENTREGA.md`](ENTREGA.md#key-credenciais-de-acesso-para-teste).

## Autor

Lucas Almeida - 495 000

> A proposta do projeto está em [`PROPOSTA.md`](PROPOSTA.md) e a documentação de entrega final em [`ENTREGA.md`](ENTREGA.md).
