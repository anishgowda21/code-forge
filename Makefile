WEB_DIR  := web
DIST_DIR := ./server/internal/web/dist
PKG      := bun            
MAIN     := ./server/cmd/server   

.PHONY: install build-web build run


install:
	cd $(WEB_DIR) && $(PKG) install


build-web: install
	cd $(WEB_DIR) && $(PKG) run build
	rm -rf $(DIST_DIR)/*
	cp -R $(WEB_DIR)/dist/. $(DIST_DIR)/


build: build-web
	go build -o bin/code-forge $(MAIN)


run: build-web
	go run $(MAIN)