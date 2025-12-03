# ---------------------------------------------------
# 1. ETAPA DE CONSTRUCCIÓN (BUILDER)
# ---------------------------------------------------
# Usamos 'slim-bookworm' (latest) para tener el compilador de 2025
FROM rust:slim-bookworm as builder

WORKDIR /usr/src/app

# Copiamos manifests
COPY Cargo.toml ./

# Dummy build para cachear dependencias
RUN mkdir src && echo "fn main() {}" > src/main.rs
RUN cargo build --release

# Copiamos código real
COPY src ./src

# Forzamos recompilación y limpieza de timestamps
RUN touch src/main.rs && cargo install --path .

# ---------------------------------------------------
# 2. ETAPA DE EJECUCIÓN (RUNNER)
# ---------------------------------------------------
FROM debian:bookworm-slim

# Dependencias del sistema (SSL)
RUN apt-get update && apt-get install -y libssl-dev ca-certificates && rm -rf /var/lib/apt/lists/*

# Copiamos el binario. 
# NOTA: Como en tu Cargo.toml pusiste name="rust-server", el binario se llama "rust-server"
COPY --from=builder /usr/local/cargo/bin/rust-server /usr/local/bin/rust-server

# Ejecutamos
CMD ["rust-server"]