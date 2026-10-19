# syntax=docker/dockerfile:1

# Build do frontend (Vite)
# Alpine 3.23 fixado: ver o comentário sobre Alpine 3.24 no compose.yaml.
FROM node:22-alpine3.23 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Vazio = a API é chamada no mesmo endereço do site (/api), via proxy do nginx.
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Arquivos estáticos + proxy /api -> serviço "api" do compose
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
