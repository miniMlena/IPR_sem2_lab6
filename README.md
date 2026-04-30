# Лабораторная работа №6: Kustomize и Helm, разделение приложения и инфраструктуры
Моисеенко Милена Алексеевна, группа М8О-101БВ-25

## Цель работы
Научиться разделять манифесты приложения и инфраструктуру (в первую очередь базу данных) так, как это делают в промышленной разработке. Научиться описывать приложение через Kustomize (база + overlays) и через Helm (chart + несколько values-файлов), а также
понимать роль StatefulSet, Headless Service и PVC на примере PostgreSQL в отдельном «репозитории инфраструктуры».

## Описание веб-приложения
В качестве примера для работы было взято веб-приложение со списком покупок: пользователь может ввести название продукта, добавить его в список. После покупки он может отметить пункт галочкой и он автоматически исчезнет из списка.
Веб-приложение состоит из 3 основных компонентов: backend и frontend на js и база данных на postgreSQL.

## Детали реализации
- В Kustomize реализовано 2 набора overlays: dev и prod, а в Helm реализовано 2 аналогичным набора values.

## Инструкция по запуску
Склонируйте к себе этот репозиторий, перейдите в директорию с ним. Есть 2 способа запуска: через Kustomize и через Helm. Dev и prod версии запускаются почти одинаково, поэтому опишу их параллельно.

Для начала рассмотрим запуск через **Kustomize**:

1) Создайте неймспейс:

```kubectl apply -f infrastructure/kustomization/overlays/dev/namespace.yaml``` - версия для dev

```kubectl apply -f infrastructure/kustomization/overlays/prod/namespace.yaml``` - версия для prod

2) Поднимите инфраструктуру:

```kubectl apply -k infrastructure/kustomization/overlays/dev``` - для dev

```kubectl apply -k infrastructure/kustomization/overlays/prod``` - для prod

Введите ```kubectl get all,pvc -n shopping-dev``` или ```kubectl get all,pvc -n shopping-prod```, чтобы убедиться, что поды бд запустились. Обратите внимание на разницу в колчестве ресурсов, которые были выданы подам в dev и prod версиях.

3) Поднимите само приложение:

```kubectl apply -k app/kustomization/overlays/dev``` - для dev

```kubectl apply -k app/kustomization/overlays/prod``` - для prod

4) Проверьте, что все запущено корректно:

Введите ```kubectl get pods -n shopping-dev``` или ```kubectl get pods -n shopping-prod```, чтобы убедиться, что все 3 пода запущены (backend-..., frontend-... и postgres-0). У бэка может не сразу появится статус ready, немного подождите и проверьте статус снова той же командой.

Для проверки healthcheck-эндпоинта у бэкенда, введите:

```kubectl port-forward -n shopping-dev svc/backend 3000:3000``` - для dev

```kubectl port-forward -n shopping-prod svc/backend 3000:3000``` - для prod

И в другом терминале введите ```curl http://localhost:3000/health```. Если видите что-то вроде StatusCode: 200 StatusDescription: OK Content: {"status":"healthy","database":"connected","timestamp":"..."}, то с бэком все хорошо.

5) Пробросьте порт для фронта и зайдите на сам сайт:

```kubectl port-forward -n shopping-dev svc/frontend 8080:80``` - для dev

```kubectl port-forward -n shopping-prod svc/frontend 8080:80``` - для prod

Перейдите на ```http://localhost:8080``` и составьте свой список покупок :)


Теперь рассмотрим запуск через **Helm**:

1) Во избежание конфликтов, если до этого вы уже запускали приложение через Kustomize, лучше удалите созданные неймспейсы:

```kubectl delete namespace shopping-dev```

```kubectl delete namespace shopping-prod```

2) Поднимите инфраструктуру:

```cd infrastructure```

```helm upgrade --install postgres-infra ./helm/postgres-infra  --namespace shopping-dev --create-namespace  -f ./helm/postgres-infra/values-dev.yaml --set database.password="cool_password"``` - для dev

```helm upgrade --install postgres-infra ./helm/postgres-infra  --namespace shopping-prod --create-namespace  -f ./helm/postgres-infra/values-prod.yaml --set database.password="cool_password"``` - для prod

Введите ```kubectl get pods -n shopping-dev``` или ```kubectl get pods -n shopping-prod```, чтобы проверить, что бд запущена.

3) Поднимите само приложение:

```cd ../app/helm/shopping-app```

```helm upgrade --install shopping-app . --namespace shopping-dev --create-namespace -f values-dev.yaml``` - для dev

```helm upgrade --install shopping-app .   --namespace shopping-prod -f values-prod.yaml --set backend.database.password="cool_password"``` - для prod

4) Проверьте корректность запуска:

Введите ```kubectl get pods -n shopping-dev``` или ```kubectl get pods -n shopping-prod```, чтобы убедиться, что все поды запущены.

Для проверки healthcheck-эндпоинта у бэкенда, введите:

```kubectl port-forward -n shopping-dev svc/backend 3000:3000``` - для dev

```kubectl port-forward -n shopping-prod svc/backend 3000:3000``` - для prod

И в другом терминале введите ```curl http://localhost:3000/health```. Если видите что-то вроде StatusCode: 200 StatusDescription: OK Content: {"status":"healthy","database":"connected","timestamp":"..."}, то с бэком все хорошо.

5) Зайдите на сам сайт:

```kubectl port-forward -n shopping-dev svc/frontend 8080:80``` - для dev

```kubectl port-forward -n shopping-prod svc/frontend 8080:80``` - для prod

Затем переходите на сайт: ```http://localhost:8080``` и составляйте свой список покупок :)

## Чему я научилась
- Разделять манифесты приложения и  инфраструктуру
- Использовать Kustomize и Helm для описания приложений
- Использовать StatefulSet и Headless Service