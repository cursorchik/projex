# ============================================
# Переменные
# ============================================
PROJECT_NAME = laravel_app
PHP_SERVICE = php-cli
NODE_SERVICE = node
LARAVEL_VERSION = 13.*
COMPOSE = docker compose
EXEC = $(COMPOSE) exec -T
EXEC_INTERACTIVE = $(COMPOSE) exec

# ============================================
# Основные команды
# ============================================

.PHONY: help
help: ## Показать эту справку
	@echo "📦 Доступные команды:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-20s\033[0m %s\n", $$1, $$2}'
	@echo ""

.PHONY: up
up: ## Запустить контейнеры
	@echo "🚀 Запуск контейнеров..."
	$(COMPOSE) up --build -d
	@echo "✅ Контейнеры запущены!"

.PHONY: down
down: ## Остановить контейнеры
	@echo "🛑 Остановка контейнеров..."
	$(COMPOSE) down
	@echo "✅ Контейнеры остановлены!"

.PHONY: restart
restart: down up ## Перезапустить контейнеры

.PHONY: logs
logs: ## Показать логи всех сервисов
	$(COMPOSE) logs -f

.PHONY: logs-php
logs-php: ## Показать логи PHP
	$(COMPOSE) logs -f $(PHP_SERVICE)

.PHONY: logs-node
logs-node: ## Показать логи Node.js
	$(COMPOSE) logs -f $(NODE_SERVICE)

.PHONY: shell
shell: ## Войти в PHP-контейнер
	$(EXEC_INTERACTIVE) $(PHP_SERVICE) bash

.PHONY: shell-node
shell-node: ## Войти в Node.js контейнер
	$(EXEC_INTERACTIVE) $(NODE_SERVICE) sh

.PHONY: artisan
artisan: ## Выполнить Artisan команду (используйте: make artisan cmd="cache:clear")
	$(EXEC) $(PHP_SERVICE) php artisan $(cmd)

# ============================================
# Установка проекта
# ============================================

.PHONY: install
install: ## Полная установка проекта (интерактивный режим)
	@echo "🔧 Запуск полной установки..."
	@$(MAKE) check-docker
	@$(MAKE) up
	@sleep 5
	@$(MAKE) create-project
	@$(MAKE) move-files
	@$(MAKE) permissions
	@$(MAKE) key-generate
	@$(MAKE) migrate
	@echo ""
	@echo "❓ Хотите установить Breeze с React?"
	@read -p "   (y/n): " answer; \
	if [ "$$answer" = "y" ] || [ "$$answer" = "Y" ]; then \
		$(MAKE) breeze-install; \
	fi
	@$(MAKE) status

.PHONY: install-full
install-full: ## Полная установка с Breeze React (без вопросов)
	@echo "🔧 Установка с Breeze React..."
	@$(MAKE) check-docker
	@$(MAKE) down
	@$(MAKE) up
	@sleep 5
	@$(MAKE) create-project
	@$(MAKE) move-files
	@$(MAKE) permissions
	@$(MAKE) key-generate
	@$(MAKE) migrate
	@$(MAKE) breeze-install
	@$(MAKE) status

.PHONY: install-min
install-min: ## Минимальная установка без Breeze (без вопросов)
	@echo "🔧 Минимальная установка..."
	@$(MAKE) check-docker
	@$(MAKE) down
	@$(MAKE) up
	@sleep 5
	@$(MAKE) create-project
	@$(MAKE) move-files
	@$(MAKE) permissions
	@$(MAKE) key-generate
	@$(MAKE) migrate
	@$(MAKE) status

.PHONY: fresh
fresh: ## Пересобрать всё с нуля (очистка + установка)
	@echo "🔄 Пересборка с нуля..."
	@$(MAKE) down
	@docker system prune -f
	@$(MAKE) install

# ============================================
# Шаги установки (внутренние)
# ============================================

.PHONY: check-docker
check-docker:
	@echo "🔍 Проверка Docker..."
	@docker info > /dev/null 2>&1 || (echo "❌ Docker не запущен!" && exit 1)
	@echo "✅ Docker готов"

.PHONY: create-project
create-project:
	@echo "📦 Создание проекта Laravel $(LARAVEL_VERSION)..."
	@if [ -f "artisan" ]; then \
		echo "⚠️  Laravel уже установлен, пропускаем..."; \
	else \
		$(EXEC) $(PHP_SERVICE) composer create-project laravel/laravel example-app "$(LARAVEL_VERSION)"; \
	fi

.PHONY: move-files
move-files:
	@echo "📁 Перемещение файлов..."
	@if [ -d "example-app" ]; then \
		$(EXEC) $(PHP_SERVICE) sh -c "mv example-app/* ./ && mv example-app/.* ./ 2>/dev/null || true"; \
		$(EXEC) $(PHP_SERVICE) rm -rf example-app; \
	fi

.PHONY: permissions
permissions:
	@echo "🔐 Настройка прав доступа..."
	$(EXEC) $(PHP_SERVICE) chmod 777 -R storage/
	$(EXEC) $(PHP_SERVICE) chmod 777 -R bootstrap/cache/

.PHONY: key-generate
key-generate:
	@echo "🔑 Генерация ключа приложения..."
	@if ! $(EXEC) $(PHP_SERVICE) php artisan key:status 2>/dev/null | grep -q "OK"; then \
		$(EXEC) $(PHP_SERVICE) php artisan key:generate; \
	else \
		echo "✅ Ключ уже существует"; \
	fi

.PHONY: migrate
migrate:
	@echo "🗄️  Выполнение миграций..."
	@if [ -f "artisan" ]; then \
		$(EXEC) $(PHP_SERVICE) php artisan migrate --force || echo "⚠️  Ошибка миграций, но продолжаем..."; \
	fi

.PHONY: breeze-install
breeze-install:
	@echo "🌬️  Установка Laravel Breeze React + TypeScript..."
	$(EXEC) $(PHP_SERVICE) composer require laravel/breeze --no-interaction
	$(EXEC) $(PHP_SERVICE) php artisan breeze:install react --typescript --no-interaction
	@echo "📦 Установка npm зависимостей..."
	$(EXEC) $(NODE_SERVICE) npm install
	@echo "🏗️  Сборка фронтенда..."
	$(EXEC) $(NODE_SERVICE) npm run build || echo "⚠️  Ошибка сборки, попробуйте: make npm-dev"

# ============================================
# Работа с базой данных
# ============================================

.PHONY: migrate-fresh
migrate-fresh: ## Сброс и повторный запуск миграций
	$(EXEC) $(PHP_SERVICE) php artisan migrate:fresh --force

.PHONY: migrate-refresh
migrate-refresh: ## Сброс, миграции и сидеры
	$(EXEC) $(PHP_SERVICE) php artisan migrate:refresh --seed

.PHONY: db-shell
db-shell: ## Войти в базу данных
	$(EXEC_INTERACTIVE) mysql mysql -u web -pweb web

.PHONY: db-dump
db-dump: ## Создать дамп базы данных
	@mkdir -p dumps
	$(EXEC) mysql mysqldump -u web -pweb web > dumps/dump_$$(date +%Y%m%d_%H%M%S).sql
	@echo "✅ Дамп создан в dumps/"

# ============================================
# Работа с npm (через Node.js контейнер)
# ============================================

.PHONY: npm-install
npm-install: ## Установить npm зависимости
	@echo "📦 Установка npm зависимостей..."
	$(EXEC) $(NODE_SERVICE) npm install
	@echo "✅ npm зависимости установлены"

.PHONY: npm-dev
npm-dev: ## Запустить npm run dev (интерактивный режим)
	@echo "🏃 Запуск npm run dev..."
	@echo "⚠️  Для остановки нажмите Ctrl+C"
	$(EXEC_INTERACTIVE) $(NODE_SERVICE) npm run dev

.PHONY: npm-dev-detach
npm-dev-detach: ## Запустить npm run dev в фоновом режиме
	@echo "🏃 Запуск npm run dev в фоне..."
	$(COMPOSE) exec -d $(NODE_SERVICE) npm run dev
	@echo "✅ npm run dev запущен в фоне"

.PHONY: npm-build
npm-build: ## Собрать фронтенд для продакшена
	@echo "🏗️  Сборка фронтенда..."
	$(EXEC) $(NODE_SERVICE) npm run build
	@echo "✅ Фронтенд собран"

.PHONY: npm-watch
npm-watch: ## Запустить npm run watch
	@echo "👀 Запуск npm run watch..."
	$(EXEC_INTERACTIVE) $(NODE_SERVICE) npm run watch

.PHONY: npm-prod
npm-prod: ## Собрать фронтенд в production режиме
	@echo "🏗️  Сборка фронтенда (production)..."
	$(EXEC) $(NODE_SERVICE) npm run production
	@echo "✅ Фронтенд собран для production"

.PHONY: npm-list
npm-list: ## Показать установленные пакеты
	$(EXEC) $(NODE_SERVICE) npm list --depth=0

.PHONY: npm-outdated
npm-outdated: ## Проверить устаревшие пакеты
	$(EXEC) $(NODE_SERVICE) npm outdated

.PHONY: npm-update
npm-update: ## Обновить npm зависимости
	@echo "🔄 Обновление npm зависимостей..."
	$(EXEC) $(NODE_SERVICE) npm update
	@echo "✅ npm зависимости обновлены"

# ============================================
# Команды для работы с Vite
# ============================================

.PHONY: vite-dev
vite-dev: ## Запустить Vite в режиме разработки
	@echo "⚡ Запуск Vite..."
	$(EXEC_INTERACTIVE) $(NODE_SERVICE) npx vite

.PHONY: vite-build
vite-build: ## Собрать через Vite
	@echo "⚡ Сборка через Vite..."
	$(EXEC) $(NODE_SERVICE) npx vite build

# ============================================
# Тестирование
# ============================================

.PHONY: test
test: ## Запустить PHPUnit тесты
	$(EXEC) $(PHP_SERVICE) php artisan test

.PHONY: pest
pest: ## Запустить Pest тесты
	$(EXEC) $(PHP_SERVICE) ./vendor/bin/pest

.PHONY: test-coverage
test-coverage: ## Запустить тесты с покрытием
	$(EXEC) $(PHP_SERVICE) php artisan test --coverage

# ============================================
# Очистка и утилиты
# ============================================

.PHONY: clean
clean: ## Очистить всё (контейнеры, тома, кеш)
	@echo "🧹 Очистка..."
	$(COMPOSE) down -v --remove-orphans
	@echo "🗑️  Удаление неиспользуемых образов..."
	docker system prune -f
	@echo "✅ Очистка завершена"

.PHONY: cache-clear
cache-clear: ## Очистить кеш Laravel
	$(EXEC) $(PHP_SERVICE) php artisan cache:clear
	$(EXEC) $(PHP_SERVICE) php artisan config:clear
	$(EXEC) $(PHP_SERVICE) php artisan view:clear
	$(EXEC) $(PHP_SERVICE) php artisan route:clear
	@echo "✅ Кеш очищен"

.PHONY: status
status: ## Показать статус приложения
	@echo ""
	@echo "=========================================="
	@echo "✅ Приложение готово!"
	@echo "=========================================="
	@echo ""
	@echo "  🌐 URL:          http://localhost:8080"
	@echo "  📁 Путь:         $(PWD)"
	@echo ""
	@echo "  Команды:"
	@echo "    Старт:        make up"
	@echo "    Стоп:         make down"
	@echo "    Логи:         make logs"
	@echo "    Shell PHP:    make shell"
	@echo "    Shell Node:   make shell-node"
	@echo "    Artisan:      make artisan cmd=\"command\""
	@echo "    npm install:  make npm-install"
	@echo "    npm dev:      make npm-dev"
	@echo ""
	@$(COMPOSE) ps
	@echo "=========================================="

.PHONY: composer
composer: ## Выполнить composer команду (используйте: make composer cmd="require laravel/breeze")
	$(EXEC) $(PHP_SERVICE) composer $(cmd)

# ============================================
# Дефолтная цель
# ============================================

.DEFAULT_GOAL := help
