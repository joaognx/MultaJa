# Frontend do MultaJá: compila o React e serve com nginx.
# O nginx também faz a ponte /api -> gateway:8080 (o mesmo papel do proxy do Vite em desenvolvimento).

# 1) Build: instala as dependências e gera os arquivos estáticos em /app/dist
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# 2) Execução: só o nginx com os arquivos prontos (imagem pequena, sem Node)
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
