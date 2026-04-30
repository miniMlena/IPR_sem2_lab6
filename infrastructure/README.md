## Контракт для приложения

Приложение подключается к БД по следующим параметрам:

| Параметр | Значение |
|----------|----------|
| Host | `postgres-0.postgres-headless.<namespace>.svc.cluster.local` |
| Port | `5432` |
| Database | `shopping_db` |
| User | `cool_user` |
| Password | в Secret `db-secret` / `postgres-secret` |

## Установка

### Kustomize

1) Создайте неймспейс:

```kubectl apply -f infrastructure/kustomization/overlays/dev/namespace.yaml``` - версия для dev

```kubectl apply -f infrastructure/kustomization/overlays/prod/namespace.yaml``` - версия для prod

2) Поднимите инфраструктуру:

```kubectl apply -k infrastructure/kustomization/overlays/dev``` - для dev

```kubectl apply -k infrastructure/kustomization/overlays/prod``` - для prod

3) Поднимите само приложение:

```kubectl apply -k app/kustomization/overlays/dev``` - для dev

```kubectl apply -k app/kustomization/overlays/prod``` - для prod

4) Пробросьте порт для фронта:

```kubectl port-forward -n shopping-dev svc/frontend 8080:80``` - для dev

```kubectl port-forward -n shopping-prod svc/frontend 8080:80``` - для prod

### Helm

1) Поднимите инфраструктуру:

```cd infrastructure```

```helm upgrade --install postgres-infra ./helm/postgres-infra  --namespace shopping-dev --create-namespace  -f ./helm/postgres-infra/values-dev.yaml --set database.password="cool_password"``` - для dev

```helm upgrade --install postgres-infra ./helm/postgres-infra  --namespace shopping-prod --create-namespace  -f ./helm/postgres-infra/values-prod.yaml --set database.password="cool_password"``` - для prod

Введите ```kubectl get pods -n shopping-dev``` или ```kubectl get pods -n shopping-prod```, чтобы проверить, что бд запущена.

2) Поднимите само приложение:

```cd ../app/helm/shopping-app```

```helm upgrade --install shopping-app . --namespace shopping-dev --create-namespace -f values-dev.yaml``` - для dev

```helm upgrade --install shopping-app .   --namespace shopping-prod -f values-prod.yaml --set backend.database.password="cool_password"``` - для prod

3) Пробросьте порт для фронта:

```kubectl port-forward -n shopping-dev svc/frontend 8080:80``` - для dev

```kubectl port-forward -n shopping-prod svc/frontend 8080:80``` - для prod