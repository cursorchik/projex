FROM nginx:latest

RUN apt-get update && apt-get install -y curl

COPY ./conf.d/ /etc/nginx/conf.d/

WORKDIR /var/www