use lapin::{
    options::{BasicAckOptions, BasicConsumeOptions, BasicPublishOptions, QueueDeclareOptions},
    types::FieldTable,
    Connection, ConnectionProperties, BasicProperties,
};
use futures_lite::stream::StreamExt;
use serde::{Deserialize, Serialize};
use std::env;
use rand::Rng;

#[derive(Debug, Serialize, Deserialize)]
struct Trade {
    id: String,
    userId: i32,
    symbol: String,
    side: String,
    quantity: f64,
    status: i32,
    timestamp: String,
}

const TASKS: usize = 5;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let addr = env::var("AMQP_ADDR")
        .unwrap_or_else(|_| "amqp://guest:guest@rabbitmq-trade-app:5672".into());

    println!("Connecting to: {}", addr);

    let conn = Connection::connect(&addr, ConnectionProperties::default()).await?;
    let channel = conn.create_channel().await?;
    println!("Connected to RabbitMQ");

    channel
        .queue_declare(
            "trades",
            QueueDeclareOptions {
                durable: true,
                ..Default::default()
            },
            FieldTable::default(),
        )
        .await?;
    
    channel
    .queue_declare(
        "trades_results",
        QueueDeclareOptions {
            durable: true,
            ..Default::default()
        },
        FieldTable::default(),
    )
    .await?;

    println!("Spawning {} tasks...", TASKS);

    for task_id in 0..TASKS {
        let channel = conn.create_channel().await?;

        tokio::spawn(async move {
            let mut consumer = channel
                .basic_consume(
                    "trades",
                    &format!("rust_task_{}", task_id),
                    BasicConsumeOptions::default(),
                    FieldTable::default(),
                )
                .await
                .unwrap();

            println!("Task {} started", task_id);

            while let Some(delivery) = consumer.next().await {
                match delivery {
                    Ok(d) => {
                        let data_str = String::from_utf8_lossy(&d.data);

                        match serde_json::from_str::<Trade>(&data_str) {
                            Ok(trade) => {
                                println!(
                                    "[Task {}] Processing {} {} of {} by user {} (id: {})",
                                    task_id,
                                    trade.side,
                                    trade.quantity,
                                    trade.symbol,
                                    trade.userId,
                                    trade.id
                                );

                                let ms = rand::thread_rng().gen_range(1000..10000);
                                tokio::time::sleep(tokio::time::Duration::from_millis(ms)).await;

                                let result = Trade {
                                    id: trade.id,
                                    userId: trade.userId,
                                    symbol: trade.symbol,
                                    side: trade.side,
                                    quantity: trade.quantity,
                                    status: 1,
                                    timestamp: trade.timestamp,
                                };

                                let payload = serde_json::to_vec(&result).expect("Failed to serialize");

                                channel
                                    .basic_publish(
                                        "", 
                                        "trades_results", 
                                        BasicPublishOptions::default(),
                                        &payload,
                                        BasicProperties::default(),
                                    )
                                    .await
                                    .expect("Failed to publish result");

                                println!("[Task {}] Published result to trades_results", task_id);

                                d.ack(BasicAckOptions::default())
                                    .await
                                    .expect("ACK failed");
                            }
                            Err(e) => {
                                println!("Invalid JSON: {}", e);
                            }
                        }
                    }
                    Err(e) => println!("Consumer error: {}", e),
                }
            }
        });
    }

    loop {
        tokio::time::sleep(tokio::time::Duration::from_secs(60)).await;
    }
}
