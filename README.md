# Gestão MEI — Sistema Completo para Microempreendedores

Sistema full stack desenvolvido para gerenciamento completo de MEI (Microempreendedor Individual), com backend em Node.js + SQLite e frontend mobile em React Native/Expo.

O aplicativo permite controlar vendas, estoque, clientes, produtos, financeiro e emissão/importação de NF-e através de QR Code em tempo real.

---

# Funcionalidades

## Autenticação
- Login com JWT
- Cadastro de usuários
- Multiusuário
- Níveis de acesso:
  - Administrador
  - Funcionário
- Proteção de rotas

---

## Dashboard Inteligente
- Total de vendas
- Quantidade de pedidos
- Total de clientes
- Total de produtos
- Controle do limite MEI
- Alertas automáticos de faturamento

---

## Gestão de Clientes
- Cadastro de clientes
- Edição de clientes
- Exclusão de clientes
- Nome
- Telefone
- E-mail
- CPF
- Endereço

---

## Gestão de Produtos
- Cadastro de produtos
- Código de barras
- Categorias
- Controle de estoque
- Estoque mínimo
- Atualização automática de quantidade

---

## Controle de Estoque
- Entrada de estoque
- Saída de estoque
- Histórico de movimentações
- Alertas de estoque baixo
- Baixa automática ao realizar vendas

---

## Vendas
- Cadastro de vendas
- Controle de quantidade
- Métodos de pagamento
- Atualização automática do estoque

---

## Scanner QR Code NF-e
- Leitura de QR Code pela câmera
- Importação automática de NF-e
- Interpretação XML
- Cadastro automático de produtos
- Salvamento de notas fiscais

---

## Financeiro
- Controle de receitas
- Controle de despesas
- Categorias financeiras

---

## Relatórios
- Geração de PDF
- Relatório completo de vendas

---

# Tecnologias Utilizadas

## Backend
- Node.js
- Express
- SQLite
- JWT
- Bcrypt
- PDFKit
- Axios
- XML2JS

## Frontend
- React Native
- Expo
- React Navigation
- Expo Camera
- Axios

---

# Estrutura do Projeto

```bash
gestao_mei/
│
├── backend/
│   ├── server.js
│   ├── database.sqlite
│
├── frontend/
│   ├── App.js
│   ├── src/
│       ├── screens/
│       ├── services/
```

---

# Como Rodar o Projeto

## Backend

```bash
cd backend
npm install
node server.js
```

Servidor:

```txt
http://localhost:3000
```

---

## Frontend

```bash
cd frontend
npm install
npx expo start
```

---

# Usuário Administrador

```txt
E-mail: admin@admin.com
Senha: 123456
```

---

# Objetivo do Projeto

Criar uma plataforma moderna e completa para pequenos negócios e MEIs controlarem suas operações diretamente pelo celular, com praticidade, automação e controle financeiro integrado.  git add .
git commit -m "README corrigido"
git push

