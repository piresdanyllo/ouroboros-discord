# 🚀 Quick Start - Deploy em Produção

## Opção 1️⃣: Docker (Recomendado para Cloud)

### Local Testing
```bash
# Build
npm run docker:build

# Testar com docker-compose
npm run docker:up

# Ver logs
npm run docker:logs

# Parar
npm run docker:down
```

### Deploy para AWS
```bash
# Criar ECR repository
aws ecr create-repository --repository-name ouroboros-discord-bot --region us-east-1

# Build e push
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com

docker build -t ouroboros-discord-bot:latest .
docker tag ouroboros-discord-bot:latest YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/ouroboros-discord-bot:latest
docker push YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/ouroboros-discord-bot:latest

# Deploy em ECS, App Runner, ou EC2 com image do ECR
```

### Deploy para Azure
```bash
# Criar Container Registry
az acr create --resource-group myGroup --name ouroboros --sku Basic

# Build e push
az acr build --registry ouroboros --image ouroboros-discord-bot:latest .

# Deploy em Container Instances
az container create \
  --resource-group myGroup \
  --name ouroboros-bot \
  --image ouroboros.azurecr.io/ouroboros-discord-bot:latest \
  --environment-variables DISCORD_TOKEN=seu_token NODE_ENV=production \
  --restart-policy Always
```

### Deploy para Google Cloud
```bash
# Build
gcloud builds submit --tag gcr.io/PROJECT-ID/ouroboros-discord-bot

# Deploy em Cloud Run
gcloud run deploy ouroboros-bot \
  --image gcr.io/PROJECT-ID/ouroboros-discord-bot \
  --set-env-vars DISCORD_TOKEN=seu_token,NODE_ENV=production \
  --memory 512Mi
```

---

## Opção 2️⃣: Node.js + PM2

### Setup no VPS
```bash
# SSH no servidor
ssh user@seu-servidor.com

# Clonar projeto
git clone https://github.com/seu-user/ouroboros-discord-bot.git
cd ouroboros-discord-bot

# Build
npm install
npm run build

# Iniciar com PM2
npm run pm2:start

# Salvar para auto-restart
pm2 save
pm2 startup systemd -u $(whoami) --hp /home/$(whoami)

# Monitorar
npm run pm2:logs
```

---

## Checklist Rápido ✅

- [ ] `.env` configurado com valores reais
- [ ] `NODE_ENV=production`
- [ ] `npm run lint` sem erros
- [ ] `npm test` passando
- [ ] `npm run build` sem erros
- [ ] GitHub Secrets configurados (se usar Actions)
- [ ] Repositório em **privado** (proteger token)
- [ ] Discord channel IDs corretos

---

## GitHub Actions (CI/CD)

Configurado em `.github/workflows/deploy.yml`

Push para `main` → Build de teste
Push para `production` → Build + Push Docker

Configure os secrets em **Settings → Secrets and variables → Actions**

---

## Monitoramento

### PM2 + Logs
```bash
npm run pm2:logs

# Limpar logs antigos
pm2 flush
```

### Docker Logs
```bash
npm run docker:logs
```

### Alertas (Opcional)
Configure webhooks do Discord para notificar sobre:
- Bot offline
- Erros críticos
- Deployments

---

Para mais detalhes, veja [DEPLOYMENT.md](./DEPLOYMENT.md)
