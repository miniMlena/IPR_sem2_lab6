# PostgreSQL инфраструктура для Shopping App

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

### Kustomize (dev)
```bash
kubectl apply -k kustomization/overlays/dev