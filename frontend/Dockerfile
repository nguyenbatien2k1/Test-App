FROM node:20

WORKDIR /app

# Kích hoạt corepack để dùng yarn
RUN corepack enable

COPY package.json yarn.lock ./
RUN yarn install

COPY . .

EXPOSE 5173
CMD ["yarn", "dev"]
