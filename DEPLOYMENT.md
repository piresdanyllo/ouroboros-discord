# 🚀 Deployment Guide - Ouroboros Discord Bot

## Visão Geral

Este documento descreve como colocar o bot em produção de forma contínua.

### Arquitetura Recomendada

```
GitHub → GitHub Actions (CI/CD) → Docker Registry → Cloud (AWS/Azure/GCP)
```

---

## 1️⃣ Preparação Inicial

### 1.1 Configurar Variáveis de Ambiente

1. Copie `.env.example` para `.env`:
```bash
cp .env.example .env
```

2. Configure com seus valores reais:
   - `DISCORD_TOKEN` - Token do bot (Developer Portal)
   - `CLIENT_ID` - ID da aplicação
   - `GUILD_ID` - ID da guild (para testes)
   - `ROTATION_CHANNEL_ID` - ID do canal de rotação
   - Outras configurações conforme necessário

⚠️ **NUNCA faça commit do `.env` no repositório!**

### 1.2 Configurar GitHub Secrets

No repositório GitHub, vá para **Settings → Secrets and variables → Actions** e adicione:

```
DISCORD_TOKEN=seu_token_aqui
REGISTRY_TOKEN=seu_token_do_registry (se usar)
DEPLOYMENT_KEY=sua_chave_ssh (se precisar)
```

---

## 2️⃣ Opção A: Deploy com Docker + GitHub Actions

### 2.1 Construir Localmente

```bash
# Build da imagem Docker
docker build -t ouroboros-discord-bot:latest .

# Testar localmente com docker-compose
docker-compose up -d

# Ver logs
docker-compose logs -f bot

# Parar
docker-compose down
```

### 2.2 Deploy em AWS ECR (Elastic Container Registry)

```bash
# 1. Criar repositório ECR
aws ecr create-repository --repository-name ouroboros-discord-bot

# 2. Fazer login no ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com

# 3. Build e push
docker build -t ouroboros-discord-bot:latest .
docker tag ouroboros-discord-bot:latest YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/ouroboros-discord-bot:latest
docker push YOUR_AWS_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/ouroboros-discord-bot:latest

# 4. Usar em ECS ou EC2
```

### 2.3 Deploy em Azure Container Registry

```bash
# 1. Criar registro
az acr create --resource-group myResourceGroup --name ouroboros --sku Basic

# 2. Build e push
az acr build --registry ouroboros --image ouroboros-discord-bot:latest .

# 3. Deploy em Azure Container Instances
az container create --resource-group myResourceGroup \
  --name ouroboros-bot \
  --image ouroboros.azurecr.io/ouroboros-discord-bot:latest \
  --environment-variables DISCORD_TOKEN=value NODE_ENV=production \
  --restart-policy Always
```

### 2.4 Deploy em Google Cloud Run

```bash
# 1. Configurar cloud build
gcloud builds submit --tag gcr.io/PROJECT_ID/ouroboros-discord-bot

# 2. Deploy no Cloud Run
gcloud run deploy ouroboros-bot \
  --image gcr.io/PROJECT_ID/ouroboros-discord-bot \
  --platform managed \
  --region us-central1 \
  --set-env-vars DISCORD_TOKEN=value,NODE_ENV=production \
  --memory 512Mi
```

---

## 3️⃣ Opção B: Deploy com Node.js + PM2

### 3.1 Configuração no Servidor

```bash
# 1. SSH no servidor
ssh user@your-server.com

# 2. Clonar repositório
git clone https://github.com/seu-usuario/ouroboros-discord-bot.git
cd ouroboros-discord-bot

# 3. Instalar dependências
npm install

# 4. Build
npm run build

# 5. Instalar PM2 globalmente
npm install -g pm2

# 6. Iniciar com PM2
pm2 start ecosystem.config.js --env production

# 7. Salvar lista de processos
pm2 save

# 8. Configurar PM2 para iniciar ao boot
pm2 startup systemd -u $(whoami) --hp /home/$(whoami)
```

### 3.2 Monitoramento com PM2

```bash
# Ver status
pm2 status

# Ver logs em tempo real
pm2 logs ouroboros-discord-bot

# Ver logs históricos
pm2 logs ouroboros-discord-bot --lines 1000

# Reiniciar
pm2 restart ouroboros-discord-bot

# Parar
pm2 stop ouroboros-discord-bot
```

### 3.3 Configurar Nginx como Reverse Proxy (Opcional)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 4️⃣ GitHub Actions CI/CD Automático

O workflow `.github/workflows/deploy.yml` faz automaticamente:

1. ✅ Lint do código
2. ✅ Testa o projeto
3. ✅ Build TypeScript
4. ✅ Constrói imagem Docker
5. ✅ Push para GitHub Container Registry

### 4.1 Gatilhos do Workflow

- ✅ Push para `main` - build de desenvolvimento
- ✅ Push para `production` - build e deploy de produção
- ✅ Pull Request - testes apenas (sem deploy)

### 4.2 Monitorar Builds

Vá para **Actions** no seu repositório GitHub para ver os logs dos builds.

---

## 5️⃣ Checklist de Produção

- [ ] `.env` configurado com valores reais
- [ ] `DISCORD_TOKEN` e `CLIENT_ID` corretos
- [ ] Canais de Discord corretos configurados
- [ ] `NODE_ENV=production` ativado
- [ ] Logging configurado adequadamente
- [ ] Testes passando (`npm test`)
- [ ] Linter passando (`npm run lint`)
- [ ] Imagem Docker testada localmente (`docker-compose up`)
- [ ] GitHub Secrets configurados
- [ ] Repositório em modo privado (se contiver tokens)
- [ ] Backup e recuperação de desastres planejados
- [ ] Monitoramento e alertas configurados

---

## 6️⃣ Troubleshooting

### Bot não inicia em Docker
```bash
# Verificar logs
docker-compose logs bot

# Rebuild sem cache
docker-compose up --build --no-cache
```

### Erro de permissões no GitHub Actions
- Vá para **Settings → Actions → General**
- Ative "Read and write permissions"

### PM2 não reinicia após boot
```bash
pm2 startup systemd
pm2 save
```

---

## 7️⃣ Próximos Passos

1. **Monitoramento**: Configure alertas (Discord, Slack, email)
2. **Logging**: Use serviços como Datadog, New Relic ou ELK
3. **Scaling**: Se crescer, considere multi-instâncias com load balancer
4. **Backup**: Implemente backup de dados de estado/banco de dados

---

**Última atualização**: 2026-05-16
