# Shortcuts for the experimental web build. Requires Emscripten (emcmake on PATH).
#
#   make web          configure (once) and build
#   make web-serve    build and serve on http://localhost:$(PORT)/
#   make web-dist     copy the files to deploy into $(WEB_DIST)
#   make web-clean    remove the web build directory

WEB_BUILD_DIR := out/build/web
WEB_DIST      := out/dist/web
LAUNCHER_DIR  ?= out/web-launcher
LAUNCHER_REF  ?= main
PORT          ?= 8000
JOBS          ?= $(shell sysctl -n hw.ncpu 2>/dev/null || nproc 2>/dev/null || echo 4)

.PHONY: web web-configure web-build web-serve web-dist web-clean web-reconfigure

web: web-dist

web-configure: $(WEB_BUILD_DIR)/CMakeCache.txt

$(WEB_BUILD_DIR)/CMakeCache.txt:
	emcmake cmake --preset web

web-reconfigure:
	emcmake cmake --preset web

web-build: web-configure
	cmake --build --preset web -j $(JOBS)

# CI gets a clean checkout on every run. A local clone can be supplied
# with LAUNCHER_DIR to test changes across the two projects.
ifeq ($(LAUNCHER_DIR),out/web-launcher)
$(LAUNCHER_DIR)/package.json:
	git clone --depth 1 --branch $(LAUNCHER_REF) https://github.com/portarium/web-launcher.git $(LAUNCHER_DIR)

$(LAUNCHER_DIR)/package-lock.json: $(LAUNCHER_DIR)/package.json
	@test -f $@

web-launcher: $(LAUNCHER_DIR)/node_modules/.portarium-ready
$(LAUNCHER_DIR)/node_modules/.portarium-ready: $(LAUNCHER_DIR)/package.json $(LAUNCHER_DIR)/package-lock.json
	npm ci --prefix $(LAUNCHER_DIR) --no-audit --no-fund
	touch $@
else
web-launcher:
	@test -d $(LAUNCHER_DIR)/node_modules || (echo "Run npm ci in $(LAUNCHER_DIR)"; exit 1)
endif
.PHONY: web-launcher

web-serve: web-dist
	@echo "Open http://localhost:$(PORT)/"
	python3 web/serve.py $(PORT) $(WEB_DIST)

web-dist: web-build web-launcher
	@# GNU Make may select the SDK node directory instead of the executable.
	"$$(command -v node)" $(LAUNCHER_DIR)/tools/build-port.mjs $(WEB_BUILD_DIR) $(WEB_DIST)
	@echo "Deployable files are in $(WEB_DIST)"

web-clean:
	rm -rf $(WEB_BUILD_DIR) $(WEB_DIST)
