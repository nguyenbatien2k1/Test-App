FROM node:20

WORKDIR /app

COPY package.json yarn.lock ./
RUN yarn install

# copy code prisma
COPY prisma ./prisma

# generate client
RUN npx prisma generate

# copy phần còn lại
COPY . .

EXPOSE 3000
CMD ["yarn", "dev"]
