# Estoque+

Sistema web de controle de estoque para comércio, desenvolvido como projeto acadêmico da disciplina de Práticas Profissionais do curso de Análise e Desenvolvimento de Sistemas.

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Prisma ORM**
- **PostgreSQL**
- **Recharts** (gráficos interativos)
- **bcryptjs** (hash de senha)
- **lucide-react** (ícones)

## Funcionalidades

- **Dashboard** com cards de resumo e gráficos interativos (movimentações dos últimos 7 dias e distribuição por categoria)
- **CRUD de Produtos** com busca, filtros e alertas de estoque baixo
- **Movimentações** de entrada e saída de estoque
- **Gestão de Usuários** (apenas para perfil Gerente)
- **Relatórios** com exportação em CSV
- **Auditoria** com log de todas as ações do sistema
- **RBAC** com dois perfis: Gerente (acesso total) e Operacional (acesso restrito)
- **Modo Escuro** com toggle persistente na sidebar

## Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm

## Instalação

```bash
# Clonar o repositório
git clone https://github.com/porcin0/Estoque-Mais.git
cd Estoque+

# Instalar dependências
npm install

# Copiar variáveis de ambiente
cp .env.example .env
```


## Banco de Dados

```bash
# Criar as tabelas no banco
npx prisma migrate dev --name init

# Popular com dados de teste
npm run db:seed

# Abrir interface visual do banco (opcional)
npm run db:studio
```

## Rodar localmente

```bash
npm run dev
```

Acesse `http://localhost:3000/login`.

## Credenciais de teste

| Perfil       | E-mail                   | Senha       |
|-------------|--------------------------|-------------|
| Gerente     | admin@estoqueplus.com    | admin123    |
| Operacional | operador@estoqueplus.com | operador123 |

## Estrutura do projeto

```
src/
├── app/
│   ├── (dashboard)/     # páginas protegidas (layout com sidebar)
│   │   ├── page.tsx     # dashboard com gráficos
│   │   ├── produtos/    # CRUD de produtos
│   │   ├── movimentacoes/ # entrada/saída de estoque
│   │   ├── usuarios/    # gestão de usuários (admin)
│   │   ├── relatorios/  # relatórios com exportação CSV
│   │   └── auditoria/   # logs de auditoria
│   ├── login/           # página de login
│   └── api/             # rotas da API REST
├── components/          # sidebar, header, theme-provider
├── lib/                 # prisma, auth (JWT), audit
└── middleware.ts        # proteção de rotas
prisma/
├── schema.prisma        # modelo do banco
└── seed.ts              # dados de teste
docs/                    # documentação do projeto
```


O comando de build já inclui `prisma generate`:
```bash
npm run build
```

Após o deploy, rode as migrations e o seed contra o banco de produção:
```bash
DATABASE_URL="url-do-banco-de-producao" npx prisma db push
DATABASE_URL="url-do-banco-de-producao" npm run db:seed
```

## Versionamento

| Tag    | Descrição |
|--------|-----------|
| `v2.0` | Dark Mode + Gráficos no Dashboard |

## Documentação

- [Guia do Usuário](docs/guia_do_usuario.md)
- [Acompanhamento da Iteração 1](docs/acompanhamento_iteracao1.md)
- [Diagrama de Implantação](docs/diagrama_implantacao.md)
- [Consultas SQL para Demonstração](docs/consultas_banco_demo.sql)
