#!/usr/bin/env bash
# Самопроверка стенда «Каспийский каравай»: приложение, база, Prometheus, Grafana

APP=http://localhost:3000
PROM=http://localhost:9090
GRAFANA=http://localhost:3001
OK=0
FAIL=0

ok() {
  echo "[OK] $1"
  OK=$((OK + 1))
}

fail() {
  echo "[FAIL] $1"
  FAIL=$((FAIL + 1))
}

if curl -sf "$APP/" >/dev/null; then
  ok "приложение отвечает"
else
  fail "приложение не отвечает"
fi

if curl -sf "$APP/health" | grep -q '"db":"up"'; then
  ok "база подключена"
else
  fail "база недоступна"
fi

if curl -sf "$APP/metrics" | grep -q http_requests_total; then
  ok "метрики отдаются"
else
  fail "нет метрик"
fi

if curl -sf "$APP/api/cake-orders" >/dev/null; then
  ok "API /api/cake-orders работает"
else
  fail "API /api/cake-orders не работает"
fi

UP=$(curl -s "$PROM/api/v1/targets" | grep -o '"health":"up"' | grep -c up)
if [ "$UP" -eq 3 ]; then
  ok "Prometheus: целей UP = 3"
else
  fail "Prometheus: целей UP = $UP"
fi

if curl -sf "$GRAFANA/api/health" >/dev/null; then
  ok "Grafana отвечает"
else
  fail "Grafana не отвечает"
fi

ERR=$(docker compose logs app 2>/dev/null | grep -c '"level":"error"')
echo "Строк с ошибками в логах app: $ERR"
echo "Итого: OK=$OK, FAIL=$FAIL"
[ "$FAIL" -eq 0 ]
