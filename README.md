# 🛠️ Service Schedule Pro

Aplicativo web para **autônomos e pequenas empresas de manutenção de ar-condicionado e refrigeração**, focado em **agendamento, despacho e organização de serviços**.

Construído com **Next.js 15 + Firebase (Auth + Firestore)**, pronto para ser usado como produto final ou base de white-label.

---

## ✨ Principais Funcionalidades

- 👤 Autenticação com email e senha (Firebase Auth)
- 🗓️ Dashboard com próximos atendimentos e visão geral do dia
- 📅 Calendário de agendamentos (mensal/diário)
- 📋 Cadastro e gestão de clientes
- ✅ Controle de status dos serviços (pendente, confirmado, concluído, cancelado)
- 📝 Detalhes de cada atendimento (cliente, endereço, data/hora, tipo de serviço, observações)
- 🔍 Busca e filtros por cliente, status e data
- 📊 Indicadores básicos (quantidade de serviços, etc.)
- 🌐 Interface em Português (Brasil), preparada para i18n

---

## 🧱 Stack Técnica

- **Next.js 15** (App Router)
- **React 19**
- **TypeScript**
- **Firebase**
  - Authentication (Email/Password)
  - Firestore (banco de dados)
- **Tailwind CSS + shadcn/ui** (componentes de interface)

---

## 📦 Requisitos

Antes de começar, você precisa de:

- Node.js 18 ou superior
- npm ou yarn
- Conta gratuita no [Firebase](https://firebase.google.com/)
- Um projeto criado no Firebase

---

## 🚀 Como Rodar Localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/MarcosN7/Service-Schedule-Pro.git
cd Service-Schedule-Pro-main

Se você recebeu um .zip, basta extrair e entrar na pasta.

2. Instalar dependências
bash
npm install
3. Configurar o Firebase
Crie um arquivo .env.local na raiz do projeto com as variáveis:

bash
NEXT_PUBLIC_FIREBASE_API_KEY=SEU_API_KEY_AQUI
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=seu-projeto
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=SEU_MESSAGING_ID
NEXT_PUBLIC_FIREBASE_APP_ID=SEU_APP_ID
Como obter esses valores:

Acesse o Firebase Console

Vá em Configurações do projeto → Geral

Em "Seus apps", selecione o app Web (</>)

Copie os valores de firebaseConfig e cole nas variáveis acima (sem aspas, sem vírgulas)

Importante: .env.local NÃO vai para o Git.
Cada comprador/usuário cria e usa suas próprias credenciais.

4. Configurar Firestore Rules
No Firebase Console:

Vá em Firestore Database → Rules

Substitua o conteúdo atual por:

javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    match /agendamentos/{docId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }

    match /clientes/{docId} {
      allow read: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
  }
}
Clique em Publicar

5. Rodar o projeto
bash
npm run dev
Abra em:
👉 http://localhost:3000 (ou a porta indicada no terminal)

🧑‍💻 Como Usar
Cadastro & Login
Acesse a página de cadastro

Informe nome, email e senha

Após criar a conta, será redirecionado para o dashboard

Agendamentos
Criar um novo atendimento

Definir cliente, endereço, data/hora, tipo de serviço e observações

Atualizar status (pendente, confirmado, concluído, cancelado)

Visualizar no calendário e na lista

Clientes
Cadastro de clientes

Edição de dados

Associação entre clientes e agendamentos

🛡️ Segurança
Firebase Authentication controla login/sessão

Firestore Rules restringem cada documento ao userId do dono

Nenhuma credencial sensível é commitada no repositório

Cada comprador configura seu próprio projeto Firebase

Antes de usar em produção, recomenda-se:

Revisar as regras do Firestore

Habilitar proteção de enumeração de email no Firebase Authentication

Usar senhas fortes e 2FA na conta Firebase

🧾 Licença / Uso
Este projeto foi pensado como:

Template para técnicos/autônomos de HVAC/Refrigeração

Base para revenda/white-label (cada comprador cria seu próprio Firebase)

Material educacional para estudar Next.js + Firebase

Consulte o vendedor para detalhes de licença (uso pessoal, comercial, white-label, etc.).

