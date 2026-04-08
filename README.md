# Ecommerce API - Full Stack

Este projeto é uma plataforma de e-commerce robusta desenvolvida com **Laravel** (Backend) e **React** (Frontend). O sistema gerencia produtos, pedidos e usuários, utilizando **Sanctum** para autenticação segura e um middleware customizado para controle administrativo.

## Tecnologias e Ferramentas

* **Backend:** PHP >= 8.1 / Framework Laravel
* **Frontend:** React (Create React App)
* **Banco de Dados:** MySQL (via XAMPP)
* **Autenticação:** Laravel Sanctum
* **Segurança:** Middleware Customizado (`isAdmin`)

##  Arquitetura do Projeto

O sistema segue o padrão **MVC (Model-View-Controller)**, funcionando como uma API RESTful:
* **Models:** Representam as entidades `Produto`, `Pedido` e `User`.
* **Controllers:** Gerenciam a lógica de negócio e as regras de estoque.
* **Sanctum:** Garante que apenas usuários autenticados acessem dados sensíveis.

---

## Documentação de Rotas (Resumo)

### Rotas de Cliente (Requer Token Sanctum)
| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| **GET** | `/api/user` | Retorna o perfil do usuário autenticado. |
| **POST** | `/api/pedidos` | Cria um novo pedido no sistema. |
| **GET** | `/api/pedidos` | Lista todos os pedidos do usuário. |

### Rotas de Admin (Requer Token + isAdmin)
| Método | Endpoint | Descrição |
| :--- | :--- | :--- |
| **POST** | `/api/produtos` | Cadastra um novo produto no estoque. |
| **PUT** | `/api/produtos/{id}` | Atualiza um produto existente. |
| **DELETE** | `/api/produtos/{id}` | Remove um produto do catálogo. |

---

Como Rodar o Projeto

Siga estes passos exatamente para garantir que o sistema funcione corretamente em sua máquina.

### 1. Preparar o Banco de Dados
1.  Certifique-se de que o **XAMPP** está aberto.
2.  Ative os módulos **Apache** e **MySQL** (botão Start).
3.  No seu navegador, acesse `localhost/phpmyadmin` e crie um banco de dados chamado `ecommerce_db`.

### 2. Iniciar o Backend (Laravel)
Abra um terminal na pasta raiz do projeto:

```bash
# Entrar na pasta do projeto
cd ecommerce-api

# Instalar dependências do PHP
composer install

# Configurar as tabelas no banco de dados
php artisan migrate

# Iniciar o servidor do Laravel
php artisan serve
URL da API: http://127.0.0.1:8000

Iniciar o Frontend (React)
Abra um segundo terminal e navegue até a pasta do frontend:

Bash
# Navegar até a pasta do frontend
cd ecommerce-api/frontend

# Instalar dependências do Node
npm install

# Iniciar o servidor de desenvolvimento
npm start
URL do Frontend: http://localhost:3000
