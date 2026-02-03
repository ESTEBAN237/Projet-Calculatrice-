
##  Lancer les services externes localement

Avant de lancer vos conteneurs Kubernetes, vous pouvez tester localement Redis et RabbitMQ :

```bash
# Lancer Redis
docker run -p 6379:6379 --name myredis --rm redis

# Lancer RabbitMQ 
docker run -p 5672:5672 -p 15672:15672 --name rabbitmq --rm rabbitmq:3.12-management


#Construire les images pour chaque microservice :

# Backend
docker build -t backend ./Application/Backend

# Frontend
docker build -t frontend ./Application/frontend

# Worker
docker build -t worker ./Application/Calculator


près authentification avec gcloud auth configure-docker, ajouter un tag pour chaque image avant de pousser :


# Frontend
docker tag frontend:latest europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/frontend-2026:Esteban-Mezazem
docker push europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/frontend-2026:Esteban-Mezazem

# Backend
docker tag backend:latest europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/backend-2026:Esteban-Mezazem
docker push europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/backend-2026:Esteban-Mezazem

# Worker
docker tag worker:latest europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/worker-2026:Esteban-Mezazem
docker push europe-west1-docker.pkg.dev/polytech-dijon/polytech-dijon/worker-2026:Esteban-Mezazem


#deployer sur kubernetes 

kubectl apply -f frontend.yaml -n esteban
kubectl apply -f backend.yaml -n esteban
kubectl apply -f worker.yaml -n esteban


Forward des services pour tests locaux

# Frontend
kubectl port-forward -n esteban pod/<frontend-pod-name> 8080:80

# Backend
kubectl port-forward -n esteban pod/<backend-pod-name> 3000:3000

# RabbitMQ
kubectl port-forward -n esteban service/rabbitmq-service 5672:5672
kubectl port-forward -n esteban service/rabbitmq-service 15672:15672

# Redis
kubectl port-forward -n esteban service/redis-service 6379:6379

