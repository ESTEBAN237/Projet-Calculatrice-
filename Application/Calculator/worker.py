import os
import pika
import redis
import json

# Récupération des hosts depuis Kubernetes
RABBITMQ_HOST = os.getenv("RABBITMQ_HOST", "localhost")
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")


# Connexion RabbitMQ
connection = pika.BlockingConnection(
    pika.ConnectionParameters(host=RABBITMQ_HOST)
)
channel = connection.channel()
channel.queue_declare(queue="calc_queue", durable=True)

# Connexion Redis
redis_client = redis.Redis(host=REDIS_HOST, port=6379, decode_responses=True)

print("Worker connecté à RabbitMQ et Redis")


# Fonction de calcul
def compute(a, b, operator):
    try:
        if operator == "+":
            return a + b
        elif operator == "-":
            return a - b
        elif operator == "*":
            return a * b
        elif operator == "/":
            return a / b if b != 0 else "Division par zéro"
        else:
            return "Opérateur invalide"
    except Exception as e:
        return f"Erreur : {e}"

# Callback RabbitMQ
def callback(ch, method, properties, body):
    try:
        task = json.loads(body)

        task_id = task["taskId"]  # ID du calcul
        a = task["a"]
        b = task["b"]
        operator = task["operator"]

        # Calcul
        result = compute(a, b, operator)

        # Stockage dans Redis (clé = taskId)
        redis_client.set(task_id, result, ex=120)  # expiration 2 minutes

        print(f"Calcul effectué : {a} {operator} {b} = {result}")

        # Accusé de réception
        ch.basic_ack(delivery_tag=method.delivery_tag)

    except Exception as e:
        print("Erreur dans le worker :", e)
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=False)

# Configuration QoS et lancement du consumer
channel.basic_qos(prefetch_count=1)
channel.basic_consume(queue="calc_queue", on_message_callback=callback)

print("Worker Python en attente de calculs...")
channel.start_consuming()
